import { create } from 'zustand';
import { useHabitStore } from '@/store/habitStore';
import type { WhoopSyncPayload } from '@/app/api/whoop/sync/route';
import type { StravaSyncPayload } from '@/app/api/strava/sync/route';

export type WearableProvider = 'whoop' | 'strava';

export interface ProviderState {
  connected: boolean;
  demoMode: boolean;
  userName: string | null;
  loading: boolean;
  syncing: boolean;
  lastSynced: string | null;
  lastSummary: string | null;
  recoveryScore?: number | null;
  sleepHours?: number | null;
  error: string | null;
}

interface WearablesStore {
  providers: Record<WearableProvider, ProviderState>;
  checkStatus: (provider: WearableProvider) => Promise<void>;
  connect: (provider: WearableProvider) => void;
  disconnect: (provider: WearableProvider) => Promise<void>;
  syncProvider: (provider: WearableProvider, userId: string) => Promise<void>;
}

const initialProviderState: ProviderState = {
  connected: false,
  demoMode: false,
  userName: null,
  loading: false,
  syncing: false,
  lastSynced: null,
  lastSummary: null,
  recoveryScore: null,
  sleepHours: null,
  error: null,
};

const SYNCED_IDS_KEY = 'dailyflow_wearables_synced_ids';

function getSyncedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(SYNCED_IDS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSyncedIds(ids: Set<string>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify(Array.from(ids).slice(-300)));
}

export const useWearablesStore = create<WearablesStore>((set, get) => ({
  providers: {
    whoop: { ...initialProviderState },
    strava: { ...initialProviderState },
  },

  checkStatus: async (provider) => {
    set((s) => ({
      providers: {
        ...s.providers,
        [provider]: { ...s.providers[provider], loading: true, error: null },
      },
    }));

    try {
      const res = await fetch(`/api/${provider}/status`);
      if (!res.ok) throw new Error('Status check failed');
      const data = await res.json();
      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: {
            ...s.providers[provider],
            connected: Boolean(data.connected),
            demoMode: Boolean(data.demoMode),
            userName: data.userName || null,
            loading: false,
          },
        },
      }));
    } catch {
      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: { ...s.providers[provider], loading: false },
        },
      }));
    }
  },

  connect: (provider) => {
    window.location.href = `/api/${provider}/auth`;
  },

  disconnect: async (provider) => {
    set((s) => ({
      providers: {
        ...s.providers,
        [provider]: { ...s.providers[provider], loading: true, error: null },
      },
    }));

    try {
      await fetch(`/api/${provider}/disconnect`, { method: 'POST' });
      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: { ...initialProviderState, demoMode: s.providers[provider].demoMode },
        },
      }));
    } catch {
      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: { ...s.providers[provider], loading: false, error: 'Failed to disconnect' },
        },
      }));
    }
  },

  syncProvider: async (provider, userId) => {
    const current = get().providers[provider];
    if (!current.connected) return;

    set((s) => ({
      providers: {
        ...s.providers,
        [provider]: { ...s.providers[provider], syncing: true, error: null },
      },
    }));

    try {
      const res = await fetch(`/api/${provider}/sync`);
      if (res.status === 401) {
        set((s) => ({
          providers: {
            ...s.providers,
            [provider]: {
              ...s.providers[provider],
              connected: false,
              syncing: false,
              error: 'Session expired. Please reconnect.',
            },
          },
        }));
        return;
      }
      if (!res.ok) throw new Error('Sync failed');

      const syncedIds = getSyncedIds();
      const habitStore = useHabitStore.getState();
      if (!habitStore.habits['running']) await habitStore.fetchHabitData(userId, 'running', 1.0);
      if (!habitStore.habits['meditation']) await habitStore.fetchHabitData(userId, 'meditation', 15);

      let runCount = 0;
      let medCount = 0;
      let workoutCount = 0;
      let recoveryScore: number | null | undefined = current.recoveryScore;
      let sleepHours: number | null | undefined = current.sleepHours;

      if (provider === 'whoop') {
        const data: WhoopSyncPayload = await res.json();
        recoveryScore = data.recoveryScore;
        sleepHours = data.sleepHours;

        for (const item of data.running) {
          if (item.distanceKm > 0 && !syncedIds.has(item.id)) {
            await useHabitStore.getState().addHabitLog(userId, 'running', item.distanceKm, 'km', item.name);
            syncedIds.add(item.id);
            runCount++;
          }
        }
        for (const item of data.meditation) {
          if (item.minutes > 0 && !syncedIds.has(item.id)) {
            await useHabitStore.getState().addHabitLog(userId, 'meditation', item.minutes, 'min', item.name);
            syncedIds.add(item.id);
            medCount++;
          }
        }
        workoutCount = data.workouts.length;
      } else {
        const data: StravaSyncPayload = await res.json();
        for (const item of data.running) {
          if (item.distanceKm > 0 && !syncedIds.has(item.id)) {
            await useHabitStore.getState().addHabitLog(userId, 'running', item.distanceKm, 'km', item.name);
            syncedIds.add(item.id);
            runCount++;
          }
        }
        for (const item of data.meditation) {
          if (item.minutes > 0 && !syncedIds.has(item.id)) {
            await useHabitStore.getState().addHabitLog(userId, 'meditation', item.minutes, 'min', item.name);
            syncedIds.add(item.id);
            medCount++;
          }
        }
        workoutCount = data.workouts.length;
      }

      saveSyncedIds(syncedIds);
      const timeLabel = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const summary = `${runCount} runs, ${medCount} meditation, ${workoutCount} workouts`;

      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: {
            ...s.providers[provider],
            syncing: false,
            lastSynced: timeLabel,
            lastSummary: summary,
            recoveryScore,
            sleepHours,
          },
        },
      }));
    } catch {
      set((s) => ({
        providers: {
          ...s.providers,
          [provider]: {
            ...s.providers[provider],
            syncing: false,
            error: 'Could not sync right now. Try again.',
          },
        },
      }));
    }
  },
}));
