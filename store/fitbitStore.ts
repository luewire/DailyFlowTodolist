import { create } from 'zustand';
import { useWaterStore } from '@/store/waterStore';
import { useHabitStore } from '@/store/habitStore';
import { useWorkoutStore } from '@/store/workoutStore';
import type { FitbitSyncPayload } from '@/app/api/fitbit/sync/route';

interface FitbitSummary {
  waterCount: number;
  runningCount: number;
  meditationCount: number;
  workoutCount: number;
}

interface FitbitStore {
  connected: boolean;
  demoMode: boolean;
  userName: string | null;
  loading: boolean;
  syncing: boolean;
  lastSynced: string | null;
  lastSummary: FitbitSummary | null;
  syncedWorkouts: FitbitSyncPayload['workouts'];
  error: string | null;

  checkStatus: () => Promise<void>;
  connect: (returnTo?: string) => void;
  disconnect: () => Promise<void>;
  syncAll: (userId: string) => Promise<void>;
  pushLog: (
    payload:
      | { type: 'water'; amountMl: number }
      | { type: 'running'; distanceKm: number; name?: string; durationMin?: number }
      | { type: 'meditation'; minutes: number; name?: string }
      | { type: 'workout'; name: string; durationMin?: number }
  ) => Promise<void>;
}

const SYNCED_IDS_KEY = 'dailyflow_fitbit_synced_ids';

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
  localStorage.setItem(SYNCED_IDS_KEY, JSON.stringify(Array.from(ids).slice(-200)));
}

export const useFitbitStore = create<FitbitStore>((set, get) => ({
  connected: false,
  demoMode: false,
  userName: null,
  loading: false,
  syncing: false,
  lastSynced: null,
  lastSummary: null,
  syncedWorkouts: [],
  error: null,

  checkStatus: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch('/api/fitbit/status');
      if (!res.ok) throw new Error('Failed to check Fitbit status');
      const data = await res.json();
      set({
        connected: Boolean(data.connected),
        demoMode: Boolean(data.demoMode),
        userName: data.userName || null,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  connect: (returnTo?: string) => {
    const target = returnTo || (typeof window !== 'undefined' ? window.location.pathname : '/dashboard/settings');
    window.location.href = `/api/fitbit/auth?returnTo=${encodeURIComponent(target)}`;
  },

  disconnect: async () => {
    set({ loading: true, error: null });
    try {
      await fetch('/api/fitbit/disconnect', { method: 'POST' });
      set({
        connected: false,
        userName: null,
        lastSynced: null,
        lastSummary: null,
        syncedWorkouts: [],
        loading: false,
      });
    } catch {
      set({ error: 'Failed to disconnect Fitbit', loading: false });
    }
  },

  syncAll: async (userId: string) => {
    if (!get().connected) return;
    set({ syncing: true, error: null });

    try {
      const res = await fetch('/api/fitbit/sync');
      if (res.status === 401) {
        set({ connected: false, syncing: false, error: 'Fitbit session expired. Reconnect to sync.' });
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to sync from Fitbit');
      }

      const data: FitbitSyncPayload = await res.json();
      const syncedIds = getSyncedIds();

      // Ensure stores are loaded before merging
      const waterStore = useWaterStore.getState();
      const habitStore = useHabitStore.getState();
      const workoutStore = useWorkoutStore.getState();

      if (!waterStore.weeklyWater) await waterStore.fetchWeeklyWater(userId);
      if (!habitStore.habits['running']) await habitStore.fetchHabitData(userId, 'running', 1.0);
      if (!habitStore.habits['meditation']) await habitStore.fetchHabitData(userId, 'meditation', 15);
      if (!workoutStore.weeklyWorkout) await workoutStore.fetchWeeklyWorkout(userId);

      let waterCount = 0;
      for (const item of data.water) {
        if (item.amount > 0 && !syncedIds.has(item.id)) {
          await useWaterStore.getState().addWater(userId, item.amount);
          syncedIds.add(item.id);
          waterCount++;
        }
      }

      let runningCount = 0;
      for (const item of data.running) {
        if (item.distanceKm > 0 && !syncedIds.has(item.id)) {
          await useHabitStore
            .getState()
            .addHabitLog(userId, 'running', item.distanceKm, 'km', item.name);
          syncedIds.add(item.id);
          runningCount++;
        }
      }

      let meditationCount = 0;
      for (const item of data.meditation) {
        if (item.minutes > 0 && !syncedIds.has(item.id)) {
          await useHabitStore
            .getState()
            .addHabitLog(userId, 'meditation', item.minutes, 'min', item.name);
          syncedIds.add(item.id);
          meditationCount++;
        }
      }

      saveSyncedIds(syncedIds);

      set({
        syncing: false,
        lastSynced: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        lastSummary: {
          waterCount,
          runningCount,
          meditationCount,
          workoutCount: data.workouts.length,
        },
        syncedWorkouts: data.workouts,
      });
    } catch (err) {
      console.error('Fitbit sync failed:', err);
      set({ syncing: false, error: 'Could not sync with Fitbit. Try again.' });
    }
  },

  pushLog: async (payload) => {
    if (!get().connected) return;
    try {
      await fetch('/api/fitbit/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error('Fitbit push failed:', err);
    }
  },
}));
