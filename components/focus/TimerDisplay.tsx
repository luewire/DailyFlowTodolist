'use client';

import { ChevronUp, ChevronDown, Clock } from 'lucide-react';

interface TimerDisplayProps {
  minutes: number;
  seconds: number;
  mode: 'focus' | 'break' | 'idle';
  isRunning: boolean;
  duration: number;
  remaining: number;
  totalDuration: number;
  onAdjustMinutes?: (delta: number) => void;
  onAdjustSeconds?: (delta: number) => void;
}

export function TimerDisplay({
  minutes,
  seconds,
  mode,
  isRunning,
  duration,
  onAdjustMinutes,
  onAdjustSeconds,
}: TimerDisplayProps) {
  const modeText = {
    focus: 'Focus Time',
    break: 'Break Time',
    idle: 'Ready to Start',
  };

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-lg font-semibold mb-6 text-ink">
        {modeText[mode]}
      </h3>

      <div className="flex items-center justify-center gap-2">
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => !isRunning && onAdjustMinutes?.(1)}
            disabled={isRunning}
            className="p-2 rounded-lg transition-colors text-ink-2 hover:bg-paper-3 hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Increase minutes"
          >
            <ChevronUp size={22} aria-hidden="true" />
          </button>

          <div className="h-28 w-24 flex items-center justify-center rounded-card border border-rule bg-paper-2">
            <span className="text-5xl font-semibold text-ink tabular-nums font-outlier">
              {String(minutes).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => !isRunning && onAdjustMinutes?.(-1)}
            disabled={isRunning || minutes <= 0}
            className="p-2 rounded-lg transition-colors text-ink-2 hover:bg-paper-3 hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Decrease minutes"
          >
            <ChevronDown size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="text-4xl font-semibold text-muted mb-1" aria-hidden="true">
          :
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => !isRunning && onAdjustSeconds?.(1)}
            disabled={isRunning}
            className="p-2 rounded-lg transition-colors text-ink-2 hover:bg-paper-3 hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Increase seconds"
          >
            <ChevronUp size={22} aria-hidden="true" />
          </button>

          <div className="h-28 w-24 flex items-center justify-center rounded-card border border-rule bg-paper-2">
            <span className="text-5xl font-semibold text-ink tabular-nums font-outlier">
              {String(seconds).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => !isRunning && onAdjustSeconds?.(-1)}
            disabled={isRunning || seconds <= 0}
            className="p-2 rounded-lg transition-colors text-ink-2 hover:bg-paper-3 hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Decrease seconds"
          >
            <ChevronDown size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-paper-3 text-ink-2">
          <Clock size={14} aria-hidden="true" />
          <span className="text-xs font-medium num">
            {duration} {duration === 1 ? 'minute' : 'minutes'}
          </span>
        </div>
      </div>
    </div>
  );
}
