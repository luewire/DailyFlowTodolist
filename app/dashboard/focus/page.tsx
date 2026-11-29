'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useHabitStore } from '@/store/habitStore';
import { useWaterStore } from '@/store/waterStore';
import { useWorkoutStore, type Exercise } from '@/store/workoutStore';
import { useTaskStore } from '@/store/taskStore';
import { calculateStreak } from '@/lib/utils/streak';
import {
  Flame,
  Play,
  Pause,
  Check,
  Flower2,
  BicepsFlexed,
  Droplet,
  Clock,
  PersonStanding,
  List,
  Minus,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function FocusPage() {
  const { user } = useAuth();

  const { habits, fetchHabitData, addHabitLog, getDailyProgress: getHabitProgress, getWeeklyTotal } = useHabitStore();
  const { weeklyWater, fetchWeeklyWater, addWater, getDailyProgress: getWaterProgress } = useWaterStore();
  const { weeklyWorkout, fetchWeeklyWorkout, toggleExercise, getWeeklyProgress: getWorkoutProgress, getDailyProgress: getWorkoutDaily } = useWorkoutStore();
  const { tasks, fetchTasks, toggleComplete } = useTaskStore();

  const [initialMinutes, setInitialMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);
  const [selectedHabit, setSelectedHabit] = useState<string | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<{ id: string; name: string } | null>(null);
  const [selectedTask, setSelectedTask] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchHabitData(user.uid, 'meditation', 15);
      fetchHabitData(user.uid, 'running', 5);
      fetchWeeklyWater(user.uid);
      fetchWeeklyWorkout(user.uid);
      fetchTasks(user.uid);
    }
  }, [user, fetchHabitData, fetchWeeklyWater, fetchWeeklyWorkout, fetchTasks]);

  const displayHabits = useMemo(() => {
    const waterProgress = getWaterProgress();
    const meditationProgress = getHabitProgress('meditation');
    const runningTotal = getWeeklyTotal('running');
    const workoutProgress = getWorkoutProgress();

    const waterStreak = weeklyWater ? calculateStreak(weeklyWater.days) : 0;
    const meditationStreak = habits['meditation'] ? calculateStreak(habits['meditation'].days) : 0;
    const runningStreak = habits['running'] ? calculateStreak(habits['running'].days) : 0;

    const workoutDailyData = getWorkoutDaily();
    const workoutStreakValue = calculateStreak(
      workoutDailyData.map((d) => ({
        day: d.day,
        total: d.completed,
        goal: 1,
      }))
    );

    return [
      {
        id: 'meditation',
        name: 'Meditation',
        icon: Flower2,
        streak: meditationStreak,
        progress: meditationProgress.percentage,
      },
      {
        id: 'workout',
        name: 'Workout',
        icon: BicepsFlexed,
        streak: workoutStreakValue,
        progress: workoutProgress.percentage,
        exercises: workoutDailyData[(new Date().getDay() + 6) % 7]?.exercises || [],
      },
      {
        id: 'running',
        name: 'Running',
        icon: PersonStanding,
        streak: runningStreak,
        progress: Math.min(100, Math.round((runningTotal / 5) * 100)),
      },
      {
        id: 'water',
        name: 'Drink Water',
        icon: Droplet,
        streak: waterStreak,
        progress: waterProgress.percentage,
      },
      {
        id: 'tasks',
        name: 'Daily Tasks',
        icon: List,
        streak: 0,
        progress:
          tasks.length > 0
            ? Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100)
            : 0,
        items: tasks.filter((t) => !t.completed),
      },
    ];
  }, [habits, weeklyWater, weeklyWorkout, tasks, getWaterProgress, getHabitProgress, getWorkoutProgress, getWorkoutDaily, getWeeklyTotal]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setShowCompletion(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const adjustMinutes = (delta: number) => {
    if (!isRunning) {
      const newMinutes = Math.max(1, Math.min(60, initialMinutes + delta));
      setInitialMinutes(newMinutes);
      setTimeLeft(newMinutes * 60);
    }
  };

  const toggleHabitExpand = (habitId: string) => {
    setExpandedHabit(expandedHabit === habitId ? null : habitId);
  };

  const selectHabit = (habitId: string, item?: { id: string; name?: string; title?: string }) => {
    setSelectedHabit(habitId);
    if (habitId === 'workout') {
      setSelectedExercise(item ? { id: item.id, name: item.name || '' } : null);
      setSelectedTask(null);
    } else if (habitId === 'tasks') {
      setSelectedTask(item ? { id: item.id, title: item.title || '' } : null);
      setSelectedExercise(null);
    } else {
      setSelectedExercise(null);
      setSelectedTask(null);
    }
  };

  const startTimer = () => {
    if (selectedHabit && !isRunning) {
      setIsRunning(true);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const handleDone = async () => {
    if (user && selectedHabit) {
      if (selectedHabit === 'meditation' || selectedHabit === 'running') {
        const isRun = selectedHabit === 'running';
        const amount = isRun ? 1.0 : initialMinutes;
        const unit = isRun ? 'km' : 'min';
        const selectedName = isRun ? 'Running' : 'Meditation';
        await addHabitLog(user.uid, selectedHabit, amount, unit, `${selectedName} Session`);
      } else if (selectedHabit === 'water') {
        await addWater(user.uid, 250);
      } else if (selectedHabit === 'workout' && selectedExercise) {
        await toggleExercise(selectedExercise.id);
      } else if (selectedHabit === 'tasks' && selectedTask) {
        await toggleComplete(selectedTask.id);
      }
    }

    setShowCompletion(false);
    setInitialMinutes(25);
    setTimeLeft(25 * 60);
    setSelectedHabit(null);
    setSelectedExercise(null);
    setSelectedTask(null);
  };

  const displayMinutes = Math.floor(timeLeft / 60);
  const displaySeconds = timeLeft % 60;

  if (showCompletion) {
    const selectedHabitData = displayHabits.find((h) => h.id === selectedHabit);
    const completedName = selectedTask?.title || selectedExercise?.name || selectedHabitData?.name || 'Session';

    return (
      <div className="py-4 animate-scale-up">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
            Session Complete
          </h1>
        </div>

        <div className="flex flex-col items-center pt-4">
          <div className="w-20 h-20 rounded-full bg-accent text-accent-ink flex items-center justify-center mb-6">
            <Check size={34} strokeWidth={2.5} aria-hidden="true" />
          </div>

          <h2 className="text-2xl font-semibold mb-2 text-center text-ink">
            {completedName} completed
          </h2>
          <p className="text-center text-sm mb-8 max-w-sm text-muted">
            You’ve finished your {selectedHabit === 'workout' || selectedHabit === 'tasks' ? 'session' : 'focus'} block.
          </p>

          <div className="w-full rounded-card p-5 mb-8 border border-rule bg-paper-2 divide-y divide-rule">
            <div className="flex items-center gap-3.5 pb-4">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-paper-3 text-ink">
                <Clock size={18} aria-hidden="true" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted">Time focused</p>
              </div>
              <span className="text-lg font-semibold text-ink num">
                {initialMinutes}:00
              </span>
            </div>

            <div className="flex items-center gap-3.5 pt-4">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-paper-3 text-ink">
                {selectedHabitData && <selectedHabitData.icon size={18} aria-hidden="true" />}
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted">
                  {selectedHabit === 'tasks' ? 'Task' : 'Habit'}
                </p>
              </div>
              <span className="text-base font-semibold text-ink">
                {completedName}
              </span>
            </div>
          </div>

          <Button onClick={handleDone} size="lg" className="w-full">
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-4 text-center">
        <h1 className="text-2xl sm:text-3xl font-semibold text-ink">
          Focus Timer
        </h1>
      </div>

      {/* Timer Dial */}
      <div className="flex items-center justify-center py-6 mb-6">
        <button
          type="button"
          onClick={() => adjustMinutes(-5)}
          aria-label="Decrease timer by 5 minutes"
          disabled={isRunning}
          className="w-11 h-11 flex items-center justify-center rounded-full border border-rule bg-paper-2 text-ink hover:bg-paper-3 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Minus size={18} aria-hidden="true" />
        </button>

        <div className="mx-5 sm:mx-8 relative w-56 h-56 sm:w-64 sm:h-64">
          <svg
            className="w-full h-full transform -rotate-90"
            viewBox="0 0 288 288"
            aria-hidden="true"
          >
            <circle
              cx="144"
              cy="144"
              r="130"
              fill="none"
              strokeWidth="5"
              style={{ stroke: 'var(--color-paper-3)' }}
            />
            <circle
              cx="144"
              cy="144"
              r="130"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              style={{
                stroke: 'var(--color-accent)',
                strokeDasharray: `${2 * Math.PI * 130}`,
                strokeDashoffset: `${2 * Math.PI * 130 * (timeLeft / (initialMinutes * 60))}`,
                transition: isRunning ? 'none' : 'stroke-dashoffset 0.3s ease',
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl sm:text-6xl font-semibold tabular-nums text-ink font-outlier">
              {String(displayMinutes).padStart(2, '0')}:{String(displaySeconds).padStart(2, '0')}
            </span>
            <p className="text-xs mt-2 text-muted">
              Focus time
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => adjustMinutes(5)}
          aria-label="Increase timer by 5 minutes"
          disabled={isRunning}
          className="w-11 h-11 flex items-center justify-center rounded-full border border-rule bg-paper-2 text-ink hover:bg-paper-3 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Focus Target Selection */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-base font-semibold text-ink">
            Select focus
          </h2>
          <span className="text-xs text-muted">
            {selectedHabit ? 'Ready to start' : 'Pick one to begin'}
          </span>
        </div>

        <div className="space-y-2.5">
          {displayHabits.map((habit) => {
            const isSelected = selectedHabit === habit.id && !selectedExercise && !selectedTask;

            return (
              <div key={habit.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      (habit.exercises && habit.exercises.length > 0) ||
                      (habit.items && habit.items.length > 0)
                    ) {
                      toggleHabitExpand(habit.id);
                    } else {
                      selectHabit(habit.id);
                    }
                  }}
                  className={`w-full rounded-card p-4 border transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-accent-wash border-accent'
                      : 'bg-paper-2 border-rule hover:border-rule-2'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink">
                      <habit.icon size={20} aria-hidden="true" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm sm:text-base font-semibold mb-0.5 text-ink">
                        {habit.name}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {habit.id !== 'tasks' ? (
                          <>
                            <Flame size={13} className="text-muted" aria-hidden="true" />
                            <span className="text-xs text-muted num">
                              {habit.streak > 0 ? `${habit.streak} day streak` : 'No streak yet'}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-muted num">
                            {habit.items?.length || 0} tasks remaining
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="text-xs font-semibold text-ink num">
                        {habit.progress}%
                      </span>
                      <div className="w-14 h-1.5 rounded-full bg-paper-3 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${habit.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>

                {expandedHabit === habit.id && (
                  <div className="mt-2 ml-4 space-y-2 animate-expand animate-stagger">
                    {habit.exercises?.map((exercise: Exercise) => {
                      const isExerciseCompleted = weeklyWorkout?.completedExercises.includes(exercise.id);
                      const isPicked = selectedExercise?.id === exercise.id;
                      return (
                        <button
                          type="button"
                          key={exercise.id}
                          onClick={() => selectHabit(habit.id, { id: exercise.id, name: exercise.name })}
                          className={`w-full rounded-card p-3.5 border transition-colors flex items-center gap-3 cursor-pointer ${
                            isPicked
                              ? 'bg-accent-wash border-accent'
                              : 'bg-paper-2 border-rule hover:border-rule-2'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink-2">
                            <BicepsFlexed size={17} aria-hidden="true" />
                          </div>
                          <span className="flex-1 text-left text-sm font-medium text-ink">
                            {exercise.name}
                          </span>
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                              isExerciseCompleted
                                ? 'bg-accent border-accent text-accent-ink'
                                : 'border-rule-2 bg-transparent'
                            }`}
                          >
                            {isExerciseCompleted && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
                          </div>
                        </button>
                      );
                    })}

                    {habit.items?.map((task) => {
                      const isPicked = selectedTask?.id === task.id;
                      return (
                        <button
                          type="button"
                          key={task.id}
                          onClick={() => selectHabit(habit.id, { id: task.id, title: task.title })}
                          className={`w-full rounded-card p-3.5 border transition-colors flex items-center gap-3 cursor-pointer ${
                            isPicked
                              ? 'bg-accent-wash border-accent'
                              : 'bg-paper-2 border-rule hover:border-rule-2'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink-2">
                            <List size={17} aria-hidden="true" />
                          </div>
                          <span className="flex-1 text-left text-sm font-medium text-ink">
                            {task.title}
                          </span>
                          <div className="w-6 h-6 rounded-full border border-rule-2" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Play / Pause Floating Action Button */}
      {selectedHabit && (
        <button
          type="button"
          onClick={isRunning ? pauseTimer : startTimer}
          aria-label={isRunning ? 'Pause timer' : 'Start timer'}
          className="fixed bottom-24 right-5 sm:right-8 w-14 h-14 rounded-full bg-accent text-accent-ink hover:bg-accent-2 flex items-center justify-center transition-colors transition-transform active:scale-95 z-40 cursor-pointer"
          style={{ boxShadow: 'var(--shadow-raised)' }}
        >
          {isRunning ? (
            <Pause size={24} aria-hidden="true" />
          ) : (
            <Play size={24} className="ml-0.5" fill="currentColor" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
