'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutStore } from '@/store/workoutStore';
import { DailyActivityChart } from './DailyActivityChart';
import { Dumbbell } from 'lucide-react';

export function MonthlyWorkoutProgress() {
  const { user } = useAuth();
  const router = useRouter();
  const { weeklyWorkout, fetchWeeklyWorkout, getWeeklyProgress, getDailyProgress, error } = useWorkoutStore();

  useEffect(() => {
    if (user) {
      fetchWeeklyWorkout(user.uid);
    }
  }, [user, fetchWeeklyWorkout]);

  if (error) {
    return (
      <div className="bg-paper-2 rounded-card border border-rule p-5 h-full flex flex-col items-center justify-center text-center">
        <p className="text-error text-sm font-medium">Error loading progress</p>
        <p className="text-muted text-xs mt-1">{error}</p>
        <button
          type="button"
          onClick={() => user && fetchWeeklyWorkout(user.uid)}
          className="mt-3 text-xs text-ink underline cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  const progress = getWeeklyProgress();
  const dailyData = getDailyProgress();

  if (!weeklyWorkout) {
    return (
      <div className="bg-paper-2 rounded-card border border-rule p-5 h-full">
        <div className="h-5 w-44 bg-paper-3 rounded animate-pulse mb-4" />
        <div className="flex items-center justify-center h-40">
          <div className="w-full h-28 bg-paper-3 animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full text-left bg-paper-2 rounded-card border border-rule hover:border-rule-2 p-4 sm:p-5 h-full flex flex-col cursor-pointer transition-colors"
      onClick={() => router.push('/dashboard/stats')}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="text-ink-2 flex-shrink-0" size={16} aria-hidden="true" />
          <h3 className="text-sm sm:text-base font-semibold text-ink truncate">Weekly Workout Progress</h3>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center w-full">
        <DailyActivityChart data={dailyData} />
      </div>

      <div className="mt-4 w-full">
        <p className="text-xs sm:text-sm text-ink-2 font-medium num">
          {progress.completed} of {progress.total} exercises completed
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-muted num">
            Week {weeklyWorkout.weekId}
          </p>
          <span className="text-xs text-ink font-medium whitespace-nowrap">
            View monthly stats
          </span>
        </div>
      </div>
    </div>
  );
}
