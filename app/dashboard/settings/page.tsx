'use client';

import { useEffect } from 'react';
import {
  Watch,
  Activity,
  Compass,
  RefreshCw,
  Check,
  Droplet,
  PersonStanding,
  BicepsFlexed,
  Flower2,
  Moon,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFitbitStore } from '@/store/fitbitStore';
import { useWearablesStore } from '@/store/wearablesStore';
import { Button } from '@/components/ui/Button';

const FITBIT_ITEMS = [
  { label: 'Water intake', detail: '2-way sync (ml)', icon: Droplet },
  { label: 'Running', detail: '2-way sync (km)', icon: PersonStanding },
  { label: 'Workout', detail: 'Activity & sessions', icon: BicepsFlexed },
  { label: 'Meditation', detail: '2-way sync (minutes)', icon: Flower2 },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const fitbit = useFitbitStore();
  const {
    providers,
    checkStatus: checkWearableStatus,
    connect: connectWearable,
    disconnect: disconnectWearable,
    syncProvider,
  } = useWearablesStore();

  const whoop = providers.whoop;
  const strava = providers.strava;

  useEffect(() => {
    fitbit.checkStatus();
    checkWearableStatus('whoop');
    checkWearableStatus('strava');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFitbitSync = async () => {
    if (user) await fitbit.syncAll(user.uid);
  };

  const handleWearableSync = async (provider: 'whoop' | 'strava') => {
    if (user) await syncProvider(provider, user.uid);
  };

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-ink mb-1">
          Settings
        </h1>
        <p className="text-sm text-muted">
          Connect your wearables to sync habits, workouts, and recovery
        </p>
      </div>

      <div className="space-y-4">
        {/* Fitbit Card */}
        <section className="rounded-card border border-rule bg-paper-2 p-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-paper-3 text-ink flex items-center justify-center flex-shrink-0">
                <Watch size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">Fitbit</h2>
                <p className="text-xs text-muted mt-0.5">
                  {fitbit.connected
                    ? `Connected${fitbit.userName ? ` as ${fitbit.userName}` : ''}`
                    : 'Direct OAuth 2.0 connection'}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                fitbit.connected ? 'bg-accent text-accent-ink' : 'bg-paper-3 text-muted'
              }`}
            >
              {fitbit.connected && <Check size={12} aria-hidden="true" />}
              {fitbit.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-4 border-b border-rule">
            {FITBIT_ITEMS.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 p-3 rounded-input bg-paper border border-rule"
              >
                <item.icon size={16} className="text-ink-2 flex-shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{item.label}</p>
                  <p className="text-xs text-muted">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {fitbit.error && (
            <div
              role="alert"
              className="mt-4 px-3.5 py-2.5 rounded-input border border-error bg-error-wash text-error text-xs"
            >
              {fitbit.error}
            </div>
          )}

          {fitbit.lastSummary && (
            <div className="mt-4 px-3.5 py-2.5 rounded-input border border-rule bg-paper text-xs text-ink-2 num">
              Synced at {fitbit.lastSynced}: {fitbit.lastSummary.waterCount} water,{' '}
              {fitbit.lastSummary.runningCount} runs, {fitbit.lastSummary.meditationCount} meditation,{' '}
              {fitbit.lastSummary.workoutCount} workouts.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-5">
            {fitbit.connected ? (
              <>
                <Button
                  type="button"
                  onClick={handleFitbitSync}
                  disabled={fitbit.syncing || fitbit.loading}
                >
                  <RefreshCw
                    size={15}
                    className={fitbit.syncing ? 'animate-spin' : ''}
                    aria-hidden="true"
                  />
                  {fitbit.syncing ? 'Syncing…' : 'Sync now'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={fitbit.disconnect}
                  disabled={fitbit.loading || fitbit.syncing}
                >
                  Disconnect
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={() => fitbit.connect('/dashboard/settings')}
                disabled={fitbit.loading}
              >
                Connect Fitbit
              </Button>
            )}
          </div>

          {fitbit.demoMode && (
            <p className="mt-3.5 text-xs text-muted">
              Demo mode active. Set FITBIT_CLIENT_ID and FITBIT_CLIENT_SECRET in .env.local to connect your real Fitbit account.
            </p>
          )}
        </section>

        {/* WHOOP Card */}
        <section className="rounded-card border border-rule bg-paper-2 p-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-paper-3 text-ink flex items-center justify-center flex-shrink-0">
                <Activity size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">WHOOP</h2>
                <p className="text-xs text-muted mt-0.5">
                  {whoop.connected
                    ? `Connected${whoop.userName ? ` as ${whoop.userName}` : ''}`
                    : 'Sync recovery, sleep, runs, and workouts'}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                whoop.connected ? 'bg-accent text-accent-ink' : 'bg-paper-3 text-muted'
              }`}
            >
              {whoop.connected && <Check size={12} aria-hidden="true" />}
              {whoop.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {(whoop.recoveryScore !== null && whoop.recoveryScore !== undefined) ||
          (whoop.sleepHours !== null && whoop.sleepHours !== undefined) ? (
            <div className="grid grid-cols-2 gap-2.5 py-4 border-b border-rule">
              <div className="flex items-center gap-3 p-3 rounded-input bg-paper border border-rule">
                <HeartPulse size={16} className="text-ink-2 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted">Recovery</p>
                  <p className="text-base font-semibold text-ink num">
                    {whoop.recoveryScore ?? '-'}%
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-input bg-paper border border-rule">
                <Moon size={16} className="text-ink-2 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted">Sleep</p>
                  <p className="text-base font-semibold text-ink num">
                    {whoop.sleepHours ?? '-'} hrs
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {whoop.error && (
            <div
              role="alert"
              className="mt-4 px-3.5 py-2.5 rounded-input border border-error bg-error-wash text-error text-xs"
            >
              {whoop.error}
            </div>
          )}

          {whoop.lastSummary && (
            <div className="mt-4 px-3.5 py-2.5 rounded-input border border-rule bg-paper text-xs text-ink-2 num">
              Synced at {whoop.lastSynced}: {whoop.lastSummary}.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            {whoop.connected ? (
              <>
                <Button
                  type="button"
                  onClick={() => handleWearableSync('whoop')}
                  disabled={whoop.syncing || whoop.loading}
                >
                  <RefreshCw
                    size={15}
                    className={whoop.syncing ? 'animate-spin' : ''}
                    aria-hidden="true"
                  />
                  {whoop.syncing ? 'Syncing…' : 'Sync now'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => disconnectWearable('whoop')}
                  disabled={whoop.loading || whoop.syncing}
                >
                  Disconnect
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => connectWearable('whoop')}
                disabled={whoop.loading}
              >
                Connect WHOOP
              </Button>
            )}
          </div>

          {whoop.demoMode && (
            <p className="mt-3.5 text-xs text-muted">
              Demo mode active. Set WHOOP_CLIENT_ID and WHOOP_CLIENT_SECRET to connect a real WHOOP account.
            </p>
          )}
        </section>

        {/* Strava (Garmin / Apple Watch / Coros Bridge) Card */}
        <section className="rounded-card border border-rule bg-paper-2 p-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-rule">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-paper-3 text-ink flex items-center justify-center flex-shrink-0">
                <Compass size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">Strava (Garmin &amp; Multi-Watch Bridge)</h2>
                <p className="text-xs text-muted mt-0.5">
                  {strava.connected
                    ? `Connected${strava.userName ? ` as ${strava.userName}` : ''}`
                    : 'Sync Garmin, Apple Watch, or Coros runs & workouts via Strava'}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                strava.connected ? 'bg-accent text-accent-ink' : 'bg-paper-3 text-muted'
              }`}
            >
              {strava.connected && <Check size={12} aria-hidden="true" />}
              {strava.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {strava.error && (
            <div
              role="alert"
              className="mt-4 px-3.5 py-2.5 rounded-input border border-error bg-error-wash text-error text-xs"
            >
              {strava.error}
            </div>
          )}

          {strava.lastSummary && (
            <div className="mt-4 px-3.5 py-2.5 rounded-input border border-rule bg-paper text-xs text-ink-2 num">
              Synced at {strava.lastSynced}: {strava.lastSummary}.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            {strava.connected ? (
              <>
                <Button
                  type="button"
                  onClick={() => handleWearableSync('strava')}
                  disabled={strava.syncing || strava.loading}
                >
                  <RefreshCw
                    size={15}
                    className={strava.syncing ? 'animate-spin' : ''}
                    aria-hidden="true"
                  />
                  {strava.syncing ? 'Syncing…' : 'Sync now'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => disconnectWearable('strava')}
                  disabled={strava.loading || strava.syncing}
                >
                  Disconnect
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => connectWearable('strava')}
                disabled={strava.loading}
              >
                Connect Strava
              </Button>
            )}
          </div>

          {strava.demoMode && (
            <p className="mt-3.5 text-xs text-muted">
              Demo mode active. Set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET to pull real Garmin / Strava activities.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
