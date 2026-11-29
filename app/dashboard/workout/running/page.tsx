'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, MoreHorizontal, PersonStanding, Trash2, Edit2, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useHabitStore } from '@/store/habitStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { calculateStreak } from '@/lib/utils/streak';
import { useFitbitStore } from '@/store/fitbitStore';
import { FitbitSyncBar } from '@/components/fitbit/FitbitSyncBar';

const HABIT_ID = 'running';
const WEEKLY_GOAL = 5.0;

export default function RunningDetailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { habits, fetchHabitData, addHabitLog, deleteHabitLog, getWeeklyTotal } = useHabitStore();
  const { pushLog } = useFitbitStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [distance, setDistance] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (user) {
      fetchHabitData(user.uid, HABIT_ID, 1.0);
    }
  }, [user, fetchHabitData]);

  const habitData = habits[HABIT_ID];
  const weeklyTotal = getWeeklyTotal(HABIT_ID);
  const percentage = Math.min(100, Math.round((weeklyTotal / WEEKLY_GOAL) * 100));

  const allLogs =
    habitData?.days
      .flatMap((day) =>
        day.logs.map((log) => ({
          ...log,
          dayAbbr: day.day.substring(0, 3),
          dayName: day.day,
        }))
      )
      .sort((a, b) => b.timestamp - a.timestamp) || [];

  const streak = habitData ? calculateStreak(habitData.days) : 0;

  const handleAddLog = async () => {
    if (user && distance) {
      const amount = parseFloat(distance);
      if (!isNaN(amount)) {
        const sessionName = description || 'Jogging';
        await addHabitLog(user.uid, HABIT_ID, amount, 'km', sessionName);
        void pushLog({ type: 'running', distanceKm: amount, name: sessionName });
        setDistance('');
        setDescription('');
        setShowAddModal(false);
      }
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

        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold mb-1 text-ink">Running</h1>
          <p className="text-sm text-muted num">
            {streak} day streak, weekly activity
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <FitbitSyncBar compact />

        {/* Goal Card */}
        <section className="rounded-card p-5 border border-rule bg-paper-2">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-paper-3 text-ink">
                <PersonStanding size={18} aria-hidden="true" />
              </div>
              <span className="text-base font-semibold text-ink">Weekly goal</span>
            </div>
            <span className="text-lg font-semibold text-ink num">{percentage}%</span>
          </div>

          <div className="flex items-end justify-between mb-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-semibold text-ink num">
                {weeklyTotal.toFixed(1)}
              </span>
              <span className="text-sm text-muted">km</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-semibold text-ink num">
                {WEEKLY_GOAL.toFixed(1)}
              </span>
              <span className="text-xs ml-1 text-muted">km target</span>
            </div>
          </div>

          <div className="h-2 rounded-full overflow-hidden bg-paper-3">
            <div
              className="h-full rounded-full bg-accent transition-transform duration-300 origin-left"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </section>

        {/* Logs Section */}
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-semibold text-ink">Running logs</h2>
            <span className="text-xs text-muted">This week</span>
          </div>

          <div className="space-y-2.5">
            {allLogs.length > 0 ? (
              allLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3.5 p-4 rounded-card border border-rule bg-paper-2"
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold bg-paper-3 text-ink-2">
                    {log.dayAbbr}
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-base font-semibold text-ink num block">
                      {log.amount.toFixed(1)} km
                    </span>
                    <p className="text-xs text-muted">
                      {log.name}, {log.time}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${log.name}`}
                      className="p-2 rounded-lg text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer"
                    >
                      <Edit2 size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLog(log.id)}
                      aria-label={`Delete ${log.name}`}
                      className="p-2 rounded-lg text-muted hover:text-error hover:bg-error-wash transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 rounded-card border border-dashed border-rule-2 bg-paper-2">
                <p className="text-sm text-muted">No runs logged this week.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setShowAddModal(true)}
        aria-label="Log a run"
        className="fixed bottom-24 right-5 sm:right-8 w-13 h-13 rounded-full bg-accent text-accent-ink hover:bg-accent-2 flex items-center justify-center transition-colors transition-transform active:scale-95 z-40 cursor-pointer"
        style={{ boxShadow: 'var(--shadow-raised)' }}
      >
        <Plus size={22} strokeWidth={2.5} aria-hidden="true" />
      </button>

      {/* Add Log Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Log run"
        >
          <div
            className="absolute inset-0"
            style={{ background: 'var(--color-overlay)' }}
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative w-full max-w-sm rounded-card p-6 border border-rule bg-paper-2 animate-scale-up">
            <h3 className="text-lg font-semibold mb-5 text-ink">Log run</h3>

            <div className="space-y-4 mb-6">
              <Input
                label="Distance (km)"
                type="number"
                step="0.1"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                placeholder="0.0"
                autoFocus
              />
              <Input
                label="Session name"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Morning Run"
              />
            </div>

            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowAddModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleAddLog}
                className="flex-1"
              >
                Log run
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
