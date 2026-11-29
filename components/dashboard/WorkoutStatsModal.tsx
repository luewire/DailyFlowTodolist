'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutStore } from '@/store/workoutStore';
import { Modal } from '@/components/ui/Modal';
import { CircularProgress } from './CircularProgress';
import { DailyActivityChart } from './DailyActivityChart';
import { BicepsFlexed, Calendar, TrendingUp, BarChart3 } from 'lucide-react';

interface WorkoutStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WorkoutStatsModal({ isOpen, onClose }: WorkoutStatsModalProps) {
  const { user } = useAuth();
  const { fetchMonthlyWorkouts, getMonthlyProgress, getWeeklyProgress, getDailyProgress } = useWorkoutStore();

  useEffect(() => {
    if (isOpen && user) {
      fetchMonthlyWorkouts(user.uid);
    }
  }, [isOpen, user, fetchMonthlyWorkouts]);

  const monthlyProgress = getMonthlyProgress();
  const weeklyProgress = getWeeklyProgress();
  const dailyProgress = getDailyProgress();

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Workout Statistics">
      <div className="space-y-6">
        <div className="bg-paper rounded-card border border-rule p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <Calendar className="text-ink-2" size={20} aria-hidden="true" />
            <h3 className="text-base font-semibold text-ink">{currentMonth} Overview</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-semibold text-ink num">{monthlyProgress.completed}</div>
              <div className="text-xs text-muted">Exercises completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-ink num">{monthlyProgress.total}</div>
              <div className="text-xs text-muted">Total exercises</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-semibold text-ink num">{monthlyProgress.percentage}%</div>
              <div className="text-xs text-muted">Completion rate</div>
            </div>
          </div>

          <div className="flex justify-center">
            <CircularProgress percentage={monthlyProgress.percentage} size={120} />
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <BarChart3 className="text-ink-2" size={20} aria-hidden="true" />
            <h3 className="text-base font-semibold text-ink">Daily Workout Activity</h3>
          </div>
          <DailyActivityChart data={dailyProgress} />
        </div>

        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <TrendingUp className="text-ink-2" size={20} aria-hidden="true" />
            <h3 className="text-base font-semibold text-ink">Weekly Progress</h3>
          </div>

          <div className="space-y-2.5">
            {monthlyProgress.weeks.map((week) => (
              <div key={week.weekId} className="bg-paper-2 border border-rule rounded-input p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-ink">{week.weekId}</span>
                  <span className="text-xs text-muted num">
                    {week.completed} / {week.total} ({week.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-paper-3 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-accent h-1.5 rounded-full transition-transform duration-300 origin-left"
                    style={{ width: `${week.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-paper border border-rule rounded-input p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <BicepsFlexed className="text-ink-2" size={18} aria-hidden="true" />
            <h4 className="text-sm font-semibold text-ink">Current Week Progress</h4>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-2 num">
              {weeklyProgress.completed} of {weeklyProgress.total} exercises completed
            </span>
            <span className="text-base font-semibold text-ink num">{weeklyProgress.percentage}%</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
