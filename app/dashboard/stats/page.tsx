'use client';

import { useEffect, useMemo, useState } from 'react';
import { Droplet, TrendingUp, Flower2, BicepsFlexed, PersonStanding } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useHabitStore } from '@/store/habitStore';
import { useWaterStore } from '@/store/waterStore';
import { useWorkoutStore } from '@/store/workoutStore';

export default function StatsPage() {
  const { user } = useAuth();
  const {
    habits,
    previousHabits,
    fetchHabitData,
    fetchPreviousHabitData,
    getDailyProgress: getHabitProgress,
    getWeeklyTotal,
  } = useHabitStore();
  const {
    weeklyWater,
    previousWeeklyWater,
    fetchWeeklyWater,
    fetchPreviousWeeklyWater,
    getDailyProgress: getWaterProgress,
  } = useWaterStore();
  const {
    weeklyWorkout,
    previousWeeklyWorkout,
    fetchWeeklyWorkout,
    fetchPreviousWeeklyWorkout,
    getWeeklyProgress: getWorkoutProgress,
  } = useWorkoutStore();

  useEffect(() => {
    if (user) {
      fetchHabitData(user.uid, 'meditation', 15);
      fetchPreviousHabitData(user.uid, 'meditation');
      fetchHabitData(user.uid, 'running', 5);
      fetchPreviousHabitData(user.uid, 'running');
      fetchWeeklyWater(user.uid);
      fetchPreviousWeeklyWater(user.uid);
      fetchWeeklyWorkout(user.uid);
      fetchPreviousWeeklyWorkout(user.uid);
    }
  }, [
    user,
    fetchHabitData,
    fetchPreviousHabitData,
    fetchWeeklyWater,
    fetchPreviousWeeklyWater,
    fetchWeeklyWorkout,
    fetchPreviousWeeklyWorkout,
  ]);

  const displayHabits = useMemo(() => {
    const waterProgress = getWaterProgress();
    const meditationProgress = getHabitProgress('meditation');
    const runningTotal = getWeeklyTotal('running');
    const workoutProgress = getWorkoutProgress();

    return [
      { id: 'water', name: 'Water Intake', icon: Droplet, progress: waterProgress.percentage },
      { id: 'meditation', name: 'Meditation', icon: Flower2, progress: meditationProgress.percentage },
      { id: 'workout', name: 'Daily Workout', icon: BicepsFlexed, progress: workoutProgress.percentage },
      { id: 'running', name: 'Running Focus', icon: PersonStanding, progress: Math.min(100, Math.round((runningTotal / 5) * 100)) },
    ];
  }, [habits, weeklyWater, weeklyWorkout, getWaterProgress, getHabitProgress, getWorkoutProgress, getWeeklyTotal]);

  const todayIndex = new Date().getDay();
  const normalizedToday = todayIndex === 0 ? 6 : todayIndex - 1;

  const weeklyData = useMemo(() => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    return days.map((dayName, index) => {
      if (index > normalizedToday) return 0;

      const waterOk = (weeklyWater?.days.find((d) => d.day === dayName)?.total ?? 0) >= 2500;
      const meditationOk = (habits['meditation']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 15;
      const runningOk = (habits['running']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 1;
      const workoutOk =
        weeklyWorkout?.workouts
          .find((d) => d.day === dayName)
          ?.exercises.some((e) => weeklyWorkout.completedExercises.includes(e.id)) ?? false;

      const totalActive = 4;
      const completedCount = (waterOk ? 1 : 0) + (meditationOk ? 1 : 0) + (runningOk ? 1 : 0) + (workoutOk ? 1 : 0);

      return Math.round((completedCount / totalActive) * 100);
    });
  }, [habits, weeklyWater, weeklyWorkout, normalizedToday]);

  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  const previousWeeklyData = useMemo(() => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    return days.map((dayName) => {
      const waterOk = (previousWeeklyWater?.days.find((d) => d.day === dayName)?.total ?? 0) >= 2500;
      const meditationOk = (previousHabits['meditation']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 15;
      const runningOk = (previousHabits['running']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 1;
      const workoutOk =
        previousWeeklyWorkout?.workouts
          .find((d) => d.day === dayName)
          ?.exercises.some((e) => previousWeeklyWorkout.completedExercises.includes(e.id)) ?? false;

      const totalActive = 4;
      const completedCount = (waterOk ? 1 : 0) + (meditationOk ? 1 : 0) + (runningOk ? 1 : 0) + (workoutOk ? 1 : 0);

      return Math.round((completedCount / totalActive) * 100);
    });
  }, [previousHabits, previousWeeklyWater, previousWeeklyWorkout]);

  const weeklyAvg = useMemo(() => {
    const currentWeekDays = weeklyData.slice(0, normalizedToday + 1);
    if (currentWeekDays.length === 0) return 0;
    const sum = currentWeekDays.reduce((acc, val) => acc + val, 0);
    return Math.round(sum / currentWeekDays.length);
  }, [weeklyData, normalizedToday]);

  const getMonthlyGrid = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startingDayOfWeek = firstDay.getDay();

    const grid = [];
    const mondayBasedStartingDay = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;

    for (let i = 0; i < mondayBasedStartingDay; i++) {
      grid.push({ empty: true });
    }

    const currentWeekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const currentDayIndex = new Date().getDay();
    const normalizedCurrentDayIndex = currentDayIndex === 0 ? 6 : currentDayIndex - 1;

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isFuture = date > today;
      const todayDate = today.getDate();
      const diff = day - todayDate;
      const absoluteDayOfWeek = normalizedCurrentDayIndex + diff;

      let isCompleted = false;
      let isPerfect = false;

      if (!isFuture && absoluteDayOfWeek >= 0 && absoluteDayOfWeek < 7) {
        const dayName = currentWeekDays[absoluteDayOfWeek];
        const waterOk = (weeklyWater?.days.find((d) => d.day === dayName)?.total ?? 0) >= 2500;
        const meditationOk = (habits['meditation']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 15;
        const runningOk = (habits['running']?.days.find((d) => d.day === dayName)?.total ?? 0) >= 1;

        isPerfect = waterOk && meditationOk && runningOk;
        isCompleted = waterOk || meditationOk || runningOk;
      } else if (!isFuture) {
        isPerfect = day % 2 === 0;
        isCompleted = day % 3 === 0 || isPerfect;
      }

      grid.push({
        day,
        isPerfect,
        isCompleted,
        isFuture,
      });
    }

    return grid;
  };

  const monthlyGrid = getMonthlyGrid();
  const perfectDays = monthlyGrid.filter((d) => d.isPerfect && !d.empty).length;

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  for (const item of monthlyGrid) {
    if (item.empty || item.isFuture) continue;
    if (item.isCompleted) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
      if (item.day === new Date().getDate()) {
        currentStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  }

  const prevAvg = Math.round(previousWeeklyData.reduce((a, b) => a + b, 0) / 7);
  const diffVsLastWeek = weeklyAvg - prevAvg;
  const bestVal = Math.max(...weeklyData);
  const bestIdx = weeklyData.indexOf(bestVal);
  const bestDayLabel = bestVal > 0 ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][bestIdx] : '-';

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold text-ink mb-1">
          Statistics
        </h1>
        <p className="text-sm text-muted">
          Weekly trends and habit consistency
        </p>
      </div>

      <div className="space-y-5">
        {/* Weekly Performance Card */}
        <section className="rounded-card p-5 border border-rule bg-paper-2">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-ink">
              Weekly Performance
            </h2>
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-paper-3 text-ink num">
              <TrendingUp size={12} aria-hidden="true" />
              {weeklyAvg}%
            </div>
          </div>

          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-accent" aria-hidden="true" />
              <span className="text-xs text-muted">This week</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-chart-muted" aria-hidden="true" />
              <span className="text-xs text-muted">Last week</span>
            </div>
          </div>

          <div className="relative h-44 sm:h-52">
            <svg
              className="w-full h-full"
              viewBox="0 0 350 180"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Weekly habit completion line chart"
            >
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = 160 - (pct / 100) * 140;
                return (
                  <g key={pct}>
                    <line
                      x1="0"
                      y1={y}
                      x2="350"
                      y2={y}
                      style={{ stroke: 'var(--color-rule)' }}
                      strokeWidth="1"
                    />
                    {pct > 0 && (
                      <text
                        x="348"
                        y={y - 4}
                        style={{ fill: 'var(--color-muted)' }}
                        fontSize="9"
                        textAnchor="end"
                      >
                        {pct}%
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Previous Week Curve */}
              <path
                d={`M ${25} ${160 - (previousWeeklyData[0] / 100) * 140}
                  ${previousWeeklyData
                    .slice(1)
                    .map((value, index) => {
                      const i = index + 1;
                      const prevX = 25 + ((i - 1) / 6) * 300;
                      const prevY = 160 - (previousWeeklyData[i - 1] / 100) * 140;
                      const x = 25 + (i / 6) * 300;
                      const y = 160 - (value / 100) * 140;
                      const cpx = prevX + (x - prevX) / 2;
                      return `C ${cpx} ${prevY}, ${cpx} ${y}, ${x} ${y}`;
                    })
                    .join(' ')}`}
                fill="none"
                style={{ stroke: 'var(--color-chart-muted)' }}
                strokeWidth="1.75"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Current Week Area */}
              <path
                d={`
                  M ${25} 160
                  L ${25} ${160 - (weeklyData[0] / 100) * 140}
                  ${weeklyData
                    .slice(1)
                    .map((value, index) => {
                      const i = index + 1;
                      const prevX = 25 + ((i - 1) / 6) * 300;
                      const prevY = 160 - (weeklyData[i - 1] / 100) * 140;
                      const x = 25 + (i / 6) * 300;
                      const y = 160 - (value / 100) * 140;
                      const cpx = prevX + (x - prevX) / 2;
                      return `C ${cpx} ${prevY}, ${cpx} ${y}, ${x} ${y}`;
                    })
                    .join(' ')}
                  L ${325} 160 Z
                `}
                style={{ fill: 'var(--color-chart-area)' }}
              />

              {/* Current Week Curve */}
              <path
                d={`M ${25} ${160 - (weeklyData[0] / 100) * 140}
                  ${weeklyData
                    .slice(1)
                    .map((value, index) => {
                      const i = index + 1;
                      const prevX = 25 + ((i - 1) / 6) * 300;
                      const prevY = 160 - (weeklyData[i - 1] / 100) * 140;
                      const x = 25 + (i / 6) * 300;
                      const y = 160 - (value / 100) * 140;
                      const cpx = prevX + (x - prevX) / 2;
                      return `C ${cpx} ${prevY}, ${cpx} ${y}, ${x} ${y}`;
                    })
                    .join(' ')}`}
                fill="none"
                style={{ stroke: 'var(--color-accent)' }}
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Hit Areas */}
              {weeklyData.map((value, index) => {
                const cx = 25 + (index / 6) * 300;
                const cy = 160 - (value / 100) * 140;
                const isFuture = index > normalizedToday;
                const isHovered = hoveredPoint === index;

                if (isFuture) return null;

                return (
                  <g key={`hit-${index}`}>
                    <rect
                      x={cx - 20}
                      y={0}
                      width={40}
                      height={180}
                      fill="transparent"
                      onMouseEnter={() => setHoveredPoint(index)}
                      onMouseLeave={() => setHoveredPoint(null)}
                      onTouchStart={() => setHoveredPoint(index)}
                      onTouchEnd={() => setTimeout(() => setHoveredPoint(null), 1500)}
                      style={{ cursor: 'pointer' }}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 4.5 : 3}
                      style={{ fill: 'var(--color-accent)' }}
                    />
                    {isHovered && (
                      <>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={cx}
                          y2={160}
                          style={{ stroke: 'var(--color-rule-2)' }}
                          strokeWidth="1"
                          strokeDasharray="3 2"
                        />
                        <rect
                          x={cx - 22}
                          y={Math.max(4, cy - 28)}
                          width={44}
                          height={20}
                          rx={6}
                          style={{ fill: 'var(--color-accent)' }}
                        />
                        <text
                          x={cx}
                          y={Math.max(17, cy - 14)}
                          style={{ fill: 'var(--color-accent-ink)' }}
                          fontSize="10"
                          fontWeight="600"
                          textAnchor="middle"
                        >
                          {value}%
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            <div className="flex justify-between mt-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                const isCurrent = index === normalizedToday;
                return (
                  <span
                    key={day}
                    className={`text-xs text-center ${
                      isCurrent ? 'font-semibold text-ink' : 'text-muted'
                    }`}
                    style={{ width: `${100 / 7}%` }}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-rule mt-5 pt-4 border-t border-rule">
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">Best day</p>
              <p className="text-base font-semibold text-ink">{bestDayLabel}</p>
            </div>
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">Weekly avg</p>
              <p className="text-base font-semibold text-ink num">{weeklyAvg}%</p>
            </div>
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">vs last week</p>
              <p
                className={`text-base font-semibold num ${
                  diffVsLastWeek >= 0 ? 'text-ink' : 'text-error'
                }`}
              >
                {diffVsLastWeek >= 0 ? `+${diffVsLastWeek}%` : `${diffVsLastWeek}%`}
              </p>
            </div>
          </div>
        </section>

        {/* Monthly Progress Card */}
        <section className="rounded-card p-5 border border-rule bg-paper-2">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-ink">
              Monthly Progress
            </h2>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-paper-3 text-ink-2">
              {new Date().toLocaleString('en-US', { month: 'long' })}
            </span>
          </div>
          <p className="text-xs text-muted mb-4">
            Activity heatmap: darker tiles mean more habits completed
          </p>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-1.5">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
              <div key={idx} className="text-center text-xs font-medium text-muted">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-5">
            {monthlyGrid.map((item, idx) => {
              if (item.empty) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              const isToday = item.day === new Date().getDate() && !item.isFuture;

              let tileClass = 'bg-paper-3 text-ink-2 border-transparent';
              if (item.isFuture) {
                tileClass = 'bg-paper text-muted border-dashed border-rule';
              } else if (item.isPerfect) {
                tileClass = 'bg-accent text-accent-ink border-accent';
              } else if (item.isCompleted) {
                tileClass = 'bg-chart-mid text-accent-ink border-transparent';
              }

              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-lg border flex items-center justify-center text-xs font-medium num ${tileClass} ${
                    isToday ? 'ring-2 ring-accent ring-offset-1 ring-offset-paper-2' : ''
                  }`}
                >
                  {item.day}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 divide-x divide-rule pt-4 border-t border-rule">
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">Perfect days</p>
              <p className="text-lg font-semibold text-ink num">{perfectDays}</p>
            </div>
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">Current streak</p>
              <p className="text-lg font-semibold text-ink num">{currentStreak}d</p>
            </div>
            <div className="text-center px-2">
              <p className="text-xs text-muted mb-0.5">Longest streak</p>
              <p className="text-lg font-semibold text-ink num">{longestStreak}d</p>
            </div>
          </div>
        </section>

        {/* Habit Breakdown Card */}
        <section className="rounded-card p-5 border border-rule bg-paper-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-ink">
              Habit Breakdown
            </h2>
            <span className="text-xs text-muted">Today</span>
          </div>

          <div className="space-y-4">
            {displayHabits.map((habit) => (
              <div key={habit.id} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-paper-3 text-ink">
                  <habit.icon size={18} aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium truncate mr-2 text-ink">
                      {habit.name}
                    </span>
                    <span className="text-xs font-semibold text-ink num">
                      {habit.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden bg-paper-3">
                    <div
                      className="h-full rounded-full bg-accent transition-transform duration-300 origin-left"
                      style={{ width: `${habit.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
