'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Flame, Zap, Check, BicepsFlexed, Activity, Timer } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkoutStore, Exercise as StoreExercise } from '@/store/workoutStore';
import { useFitbitStore } from '@/store/fitbitStore';
import { FitbitSyncBar } from '@/components/fitbit/FitbitSyncBar';

interface Exercise {
  id: string;
  name: string;
  setsLabel: string;
  repsLabel: string;
  icon: typeof BicepsFlexed;
  completed: boolean;
}

export default function WorkoutDetailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    fetchWeeklyWorkout,
    weeklyWorkout,
    toggleExercise: toggleStoreExercise,
    getCurrentDayWorkout,
  } = useWorkoutStore();

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const { pushLog, syncedWorkouts } = useFitbitStore();

  useEffect(() => {
    if (user) {
      fetchWeeklyWorkout(user.uid);
    }
  }, [user, fetchWeeklyWorkout]);

  useEffect(() => {
    const dayWorkout = getCurrentDayWorkout();
    if (dayWorkout && weeklyWorkout) {
      const mappedExercises = dayWorkout.exercises.map((ex: StoreExercise) => {
        let icon = BicepsFlexed;
        const lowerName = ex.name.toLowerCase();
        if (lowerName.includes('push up') || lowerName.includes('push-up')) {
          icon = Activity;
        } else if (lowerName.includes('sq') || lowerName.includes('leg') || lowerName.includes('lunge')) {
          icon = Activity;
        } else if (lowerName.includes('plank') || lowerName.includes('run') || lowerName.includes('cardio')) {
          icon = Timer;
        }

        return {
          id: ex.id,
          name: ex.name,
          setsLabel: `${ex.sets} sets`,
          repsLabel: `${ex.reps}`,
          icon,
          completed: weeklyWorkout.completedExercises.includes(ex.id),
        };
      });
      setExercises(mappedExercises);
    }
  }, [weeklyWorkout, getCurrentDayWorkout]);

  const toggleExercise = async (id: string) => {
    const nextExercises = exercises.map((ex) =>
      ex.id === id ? { ...ex, completed: !ex.completed } : ex
    );
    setExercises(nextExercises);
    await toggleStoreExercise(id);

    const nowAllDone =
      nextExercises.length > 0 && nextExercises.every((ex) => ex.completed);
    if (nowAllDone && !isAllCompleted) {
      void pushLog({ type: 'workout', name: dayTitle, durationMin: nextExercises.length * 10 });
    }
  };

  const completedCount = exercises.filter((ex) => ex.completed).length;
  const totalCount = exercises.length;
  const isAllCompleted = totalCount > 0 && completedCount === totalCount;

  const currentDay = getCurrentDayWorkout()?.day || 'Monday';

  const dayTitles: Record<string, string> = {
    Monday: 'Pull (Back & Biceps)',
    Tuesday: 'Push (Chest, Shoulder, Triceps)',
    Wednesday: 'Legs',
    Thursday: 'Core',
    Friday: 'Upper Mix',
    Saturday: 'Conditioning + Abs',
    Sunday: 'Rest & Stretching',
  };

  const dayTitle = dayTitles[currentDay] || currentDay;

  return (
    <div className="py-2 sm:py-4">
      {/* Header */}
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

          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              isAllCompleted ? 'bg-accent text-accent-ink' : 'bg-paper-3 text-ink-2'
            }`}
          >
            <Flame size={14} aria-hidden="true" />
            <span>{isAllCompleted ? 'Streak kept' : 'Keep streak'}</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-muted mb-1">
            {currentDay}
          </p>
          <h1 className="text-2xl font-semibold leading-tight text-ink">
            {dayTitle}
          </h1>
          <p className="text-xs mt-1 text-muted">
            {isAllCompleted ? 'Session completed' : 'Session active'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <FitbitSyncBar compact />

        {syncedWorkouts.length > 0 && (
          <section className="rounded-card p-4 border border-rule bg-paper-2">
            <h2 className="text-sm font-semibold text-ink mb-2.5">Synced from Fitbit</h2>
            <div className="divide-y divide-rule">
              {syncedWorkouts.map((wk) => (
                <div key={wk.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-ink font-medium">{wk.name}</span>
                  <span className="text-xs text-muted num">
                    {wk.durationMin} min{wk.calories ? `, ${wk.calories} kcal` : ''}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {isAllCompleted && (
          <div className="rounded-card p-4 border border-accent bg-accent-wash flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-accent text-accent-ink flex items-center justify-center flex-shrink-0">
              <Check size={20} strokeWidth={2.5} aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-ink">
                Goal reached
              </h3>
              <p className="text-sm text-ink-2">
                You’ve completed everything for today.
              </p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-card p-4 border border-rule bg-paper-2">
            <div className="flex items-center gap-1.5 mb-2 text-muted">
              <Zap size={14} aria-hidden="true" />
              <span className="text-xs font-medium">Exercises</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold text-ink num">
                {totalCount}
              </span>
              <span className="text-xs text-muted">movements</span>
            </div>
          </div>

          <div className="rounded-card p-4 border border-rule bg-paper-2">
            <div className="flex items-center gap-1.5 mb-2 text-muted">
              <Flame size={14} aria-hidden="true" />
              <span className="text-xs font-medium">Sets</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold text-ink num">
                {exercises.length * 3}
              </span>
              <span className="text-xs text-muted">est. total</span>
            </div>
          </div>
        </div>

        {/* Today’s Routine */}
        <section className="rounded-card p-5 border border-rule bg-paper-2">
          <h2 className="text-base font-semibold mb-4 text-ink">
            Today’s routine
          </h2>

          <div className="space-y-2.5">
            {exercises.length > 0 ? (
              exercises.map((exercise) => (
                <button
                  type="button"
                  key={exercise.id}
                  onClick={() => toggleExercise(exercise.id)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-input border transition-colors cursor-pointer ${
                    exercise.completed
                      ? 'bg-paper border-rule opacity-70'
                      : 'bg-paper-2 border-rule hover:border-rule-2'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink">
                    <exercise.icon size={18} aria-hidden="true" />
                  </div>

                  <div className="flex-1 text-left min-w-0">
                    <p
                      className={`text-sm font-medium mb-0.5 ${
                        exercise.completed ? 'line-through text-muted' : 'text-ink'
                      }`}
                    >
                      {exercise.name}
                    </p>
                    <p className="text-xs text-muted num">
                      {exercise.setsLabel}, {exercise.repsLabel}
                    </p>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 border transition-colors ${
                      exercise.completed
                        ? 'bg-accent border-accent text-accent-ink'
                        : 'border-rule-2 bg-transparent'
                    }`}
                  >
                    {exercise.completed && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-muted">
                Loading workout…
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
