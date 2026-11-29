'use client';

import { useEffect } from 'react';
import { RefreshCw, Watch } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFitbitStore } from '@/store/fitbitStore';
import { Button } from '@/components/ui/Button';

interface FitbitSyncBarProps {
  compact?: boolean;
}

export function FitbitSyncBar({ compact = false }: FitbitSyncBarProps) {
  const { user } = useAuth();
  const {
    connected,
    demoMode,
    userName,
    syncing,
    lastSynced,
    error,
    checkStatus,
    connect,
    syncAll,
  } = useFitbitStore();

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const handleSync = async () => {
    if (user) {
      await syncAll(user.uid);
    }
  };

  return (
    <div className="rounded-card border border-rule bg-paper-2 px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-paper-3 text-ink flex items-center justify-center flex-shrink-0">
          <Watch size={17} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink truncate">
            {connected ? `Fitbit${userName ? ` (${userName})` : ''}` : 'Connect Fitbit'}
          </p>
          <p className="text-xs text-muted truncate">
            {error
              ? error
              : connected
                ? lastSynced
                  ? `Synced at ${lastSynced}`
                  : demoMode
                    ? 'Connected in local demo mode'
                    : 'Auto-syncing water, runs, workouts'
                : compact
                  ? 'Sync water, runs, meditation & workouts'
                  : 'Sync water, running, meditation, and workouts automatically'}
          </p>
        </div>
      </div>

      {connected ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleSync}
          disabled={syncing}
        >
          <RefreshCw
            size={14}
            className={syncing ? 'animate-spin' : ''}
            aria-hidden="true"
          />
          {syncing ? 'Syncing…' : 'Sync'}
        </Button>
      ) : (
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => connect()}
        >
          Connect
        </Button>
      )}
    </div>
  );
}
