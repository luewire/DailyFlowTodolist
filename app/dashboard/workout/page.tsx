'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Droplet, Flame, BicepsFlexed, PersonStanding, Flower2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useHabitStore } from '@/store/habitStore';
import { useWaterStore } from '@/store/waterStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { calculateStreak } from '@/lib/utils/streak';
import { FitbitSyncBar } from '@/components/fitbit/FitbitSyncBar';

export default function WorkoutPage() {
  const router = useRouter();
  const { user } = useAuth();

  const { habits, fetchHabitData, getDailyProgress: getHabitProgress, getWeeklyTotal } = useHabitStore();
  const { weeklyWater, fetchWeeklyWater, getDailyProgress: getWaterProgress } = useWaterStore();
  const { weeklyWorkout, fetchWeeklyWorkout, getWeeklyProgress: getWorkoutProgress, getDailyProgress: getWorkoutDaily } = useWorkoutStore();

  useEffect(() => {
    if (user) {
      fetchHabitData(user.uid, 'meditation', 15);
      fetchHabitData(user.uid, 'running', 5);
      fetchWeeklyWater(user.uid);
      fetchWeeklyWorkout(user.uid);
    }
  }, [user, fetchHabitData, fetchWeeklyWater, fetchWeeklyWorkout]);

  const displayHabits = useMemo(() => {
    const waterProgress = getWaterProgress();
    const meditationProgress = getHabitProgress('meditation');
    const runningTotal = getWeeklyTotal('running');
    const workoutProgress = getWorkoutProgress();

    const waterStreak = weeklyWater ? calculateStreak(weeklyWater.days) : 0;
    const meditationStreak = habits['meditation'] ? calculateStreak(habits['meditation'].days) : 0;
    const runningStreak = habits['running'] ? calculateStreak(habits['running'].days) : 0;

    const workoutDaily = getWorkoutDaily();
    const workoutStreak = calculateStreak(
      workoutDaily.map((d) => ({
        day: d.day,
        total: d.completed,
        goal: 1,
      }))
    );

    const workoutDaysCompleted = workoutDaily.filter((d) => d.percentage >= 100).length;

    return [
      {
        id: 'water',
        name: 'Drink Water',
        description: 'Daily goal: 2.5 liters',
        icon: <Droplet size={20} aria-hidden="true" />,
        streak: waterStreak,
        progress: waterProgress.percentage,
        progressLabel: 'Progress',
        progressValue: `${waterProgress.percentage}%`,
      },
      {
        id: 'meditation',
        name: 'Meditation',
        description: 'Daily goal: 15 minutes',
        icon: <Flower2 size={20} aria-hidden="true" />,
        streak: meditationStreak,
        progress: meditationProgress.percentage,
        progressLabel: 'Progress',
        progressValue: `${meditationProgress.percentage}%`,
      },
      {
        id: 'workout',
        name: 'Workout',
        description: '6 days a week',
        icon: <BicepsFlexed size={20} aria-hidden="true" />,
        streak: workoutStreak,
        progress: workoutProgress.percentage,
        progressLabel: 'Weekly goal',
        progressValue: `${workoutDaysCompleted} of 4`,
      },
      {
        id: 'running',
        name: 'Running',
        description: 'Weekly goal: 5 km',
        icon: <PersonStanding size={20} aria-hidden="true" />,
        streak: runningStreak,
        progress: Math.min(100, Math.round((runningTotal / 5) * 100)),
        progressLabel: 'Progress',
        progressValue: `${runningTotal} of 5 km`,
      },
    ];
  }, [habits, weeklyWater, weeklyWorkout, getWaterProgress, getHabitProgress, getWorkoutProgress, getWorkoutDaily, getWeeklyTotal]);

  const activeCount = displayHabits.filter((h) => h.streak > 0).length;

  const handleHabitClick = (habitId: string) => {
    if (habitId === 'workout') {
      router.push('/dashboard/workout/detail');
    } else if (habitId === 'water') {
      router.push('/dashboard/workout/water');
    } else if (habitId === 'meditation') {
      router.push('/dashboard/workout/meditation');
    } else if (habitId === 'running') {
      router.push('/dashboard/workout/running');
    }
  };

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold mb-1 text-ink">
          Your Habits
        </h1>
        <p className="text-sm text-muted num">
          Focusing on {activeCount} active routines
        </p>
      </div>

      <div className="mb-5">
        <FitbitSyncBar />
      </div>

      <div className="space-y-3">
        {displayHabits.map((habit) => (
          <button
            type="button"
            key={habit.id}
            onClick={() => handleHabitClick(habit.id)}
            className="w-full text-left rounded-card p-4 sm:p-5 border border-rule bg-paper-2 hover:border-rule-2 hover:bg-paper transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-3.5 mb-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink">
                {habit.icon}
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <h3 className="text-base font-semibold mb-0.5 truncate text-ink">
                  {habit.name}
                </h3>
                <p className="text-xs sm:text-sm truncate text-muted">
                  {habit.description}
                </p>
              </div>

              <div className="flex flex-col items-end flex-shrink-0">
                <div className="flex items-center gap-1">
                  <Flame size={15} className="text-ink-2" aria-hidden="true" />
                  <span className="text-lg font-semibold text-ink num">
                    {habit.streak}
                  </span>
                </div>
                <span className="text-xs text-muted">
                  Streak
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-muted">
                  {habit.progressLabel}
                </span>
                <span className="text-xs font-semibold text-ink num">
                  {habit.progressValue}
                </span>
              </div>

              <div className="h-1.5 rounded-full overflow-hidden bg-paper-3">
                <div
                  className="h-full rounded-full bg-accent transition-transform duration-300 origin-left"
                  style={{ width: `${habit.progress}%` }}
                />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
