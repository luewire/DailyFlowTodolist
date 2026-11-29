'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, MoreHorizontal, Flame, Clock, Trash2, Monitor, Target } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useHabitStore } from '@/store/habitStore';

const HABIT_ID = 'work';
const DEFAULT_GOAL = 240;

export default function FocusDetailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { habits, fetchHabitData, addHabitLog, deleteHabitLog } = useHabitStore();

  useEffect(() => {
    if (user) {
      fetchHabitData(user.uid, HABIT_ID, DEFAULT_GOAL);
    }
  }, [user, fetchHabitData]);

  const habitData = habits[HABIT_ID];
  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as any;
  const currentDayData = habitData?.days.find((d) => d.day === currentDayName);

  const currentTotalMin = currentDayData?.total || 0;
  const goalMin = currentDayData?.goal || DEFAULT_GOAL;
  const percentage = Math.min(100, Math.round((currentTotalMin / goalMin) * 100));

  const formatTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const history = currentDayData
    ? [...currentDayData.logs].sort((a, b) => b.timestamp - a.timestamp)
    : [];

  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const completionData = daysOrder.map((day) => {
    const dayData = habitData?.days.find((d) => d.day === day);
    return dayData ? dayData.total >= dayData.goal : false;
  });

  const handleAddHabit = async (amount: number, name: string) => {
    if (user) {
      await addHabitLog(user.uid, HABIT_ID, amount, 'min', name);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (user) {
      await deleteHabitLog(user.uid, HABIT_ID, logId);
    }
  };

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="w-9 h-9 rounded-full border border-rule bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink transition-colors flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="More options"
            className="w-9 h-9 rounded-full border border-rule bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink transition-colors flex items-center justify-center cursor-pointer"
          >
            <MoreHorizontal size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-paper-3 text-ink">
            <Monitor size={20} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Work Focus</h1>
            <p className="text-sm text-muted num">Daily goal: {goalMin / 60} hours</p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex items-center justify-center py-4">
          <div className="relative w-56 h-56">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 256 256"
              aria-hidden="true"
            >
              <circle
                cx="128"
                cy="128"
                r="108"
                fill="none"
                strokeWidth="12"
                style={{ stroke: 'var(--color-paper-3)' }}
              />
              <circle
                cx="128"
                cy="128"
                r="108"
                fill="none"
                strokeWidth="12"
                strokeLinecap="round"
                style={{
                  stroke: 'var(--color-accent)',
                  strokeDasharray: `${2 * Math.PI * 108}`,
                  strokeDashoffset: `${2 * Math.PI * 108 * (1 - percentage / 100)}`,
                  transition: 'stroke-dashoffset 0.4s ease',
                }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-semibold text-ink num">
                {formatTime(currentTotalMin)}
              </span>
              <span className="text-xs mt-1 text-muted">focused today</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { mins: 30, label: '+30m', name: 'Sprint Session' },
            { mins: 60, label: '+1h', name: 'Deep Work' },
            { mins: 120, label: '+2h', name: 'Focused Block' },
          ].map((preset) => (
            <button
              type="button"
              key={preset.mins}
              onClick={() => handleAddHabit(preset.mins, preset.name)}
              className="rounded-card p-4 border border-rule bg-paper-2 hover:bg-paper-3 hover:border-rule-2 transition-colors cursor-pointer flex flex-col items-center"
            >
              <Clock size={20} className="mb-1.5 text-ink-2" aria-hidden="true" />
              <span className="text-sm font-semibold text-ink num">{preset.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-card p-4 border border-rule bg-paper-2">
            <div className="flex items-center gap-1.5 mb-2 text-muted">
              <Flame size={14} aria-hidden="true" />
              <span className="text-xs font-medium">Streak</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold text-ink num">0</span>
              <span className="text-xs text-muted">days</span>
            </div>
          </div>

          <div className="rounded-card p-4 border border-rule bg-paper-2">
            <div className="flex items-center gap-1.5 mb-2 text-muted">
              <Target size={14} aria-hidden="true" />
              <span className="text-xs font-medium">Score</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold text-ink num">{percentage}%</span>
            </div>
          </div>
        </div>

        <div className="rounded-card p-4 border border-rule bg-paper-2">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-ink">Weekly progress</span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, idx) => (
              <div
                key={idx}
                className={`h-10 rounded-lg flex items-center justify-center text-xs font-semibold ${
                  completionData[idx]
                    ? 'bg-accent text-accent-ink'
                    : 'bg-paper-3 text-muted'
                }`}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-base font-semibold mb-3 text-ink">
            Focus sessions
          </h2>

          <div className="space-y-2.5">
            {history.length > 0 ? (
              history.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 p-3.5 rounded-card border border-rule bg-paper-2"
                >
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink">
                    <Monitor size={17} aria-hidden="true" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink">{log.name}</p>
                    <p className="text-xs text-muted num">{log.time}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink num">
                      {formatTime(log.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteLog(log.id)}
                      aria-label={`Delete ${log.name} log`}
                      className="p-1.5 rounded-lg text-muted hover:text-error hover:bg-error-wash transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-sm text-muted rounded-card border border-dashed border-rule-2 bg-paper-2">
                No focus sessions logged yet today.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
