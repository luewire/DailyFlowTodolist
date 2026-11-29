'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTaskStore } from '@/store/taskStore';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { TaskItem } from '@/components/tasks/TaskItem';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { TaskSkeleton } from '@/components/ui/SkeletonLoader';
import { Plus, ChevronRight, ChevronLeft, ClipboardList, X } from 'lucide-react';
import { Priority, Task } from '@/types';

const toLocalDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTaskDateKey = (task: Task): string => {
  if (task.dueDate) {
    // Handle YYYY-MM-DD directly to avoid UTC timezone shift
    const match = task.dueDate.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
    const parsed = new Date(task.dueDate);
    if (!isNaN(parsed.getTime())) return toLocalDateKey(parsed);
  }
  const created = new Date(task.createdAt);
  return isNaN(created.getTime()) ? toLocalDateKey(new Date()) : toLocalDateKey(created);
};

const parseLocalDateKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const getWeekDays = () => {
  const days = [];
  const today = new Date();
  const currentDay = today.getDay();
  const monday = new Date(today);

  const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;
  monday.setDate(today.getDate() - daysToMonday);

  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push(day);
  }

  return days;
};

const QUOTES = [
  { text: 'By any means necessary', author: 'Malcolm X' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'Small progress is still progress.', author: 'Unknown' },
  { text: 'Your future is created by what you do today, not tomorrow.', author: 'Robert Kiyosaki' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'Dream big and dare to fail.', author: 'Norman Vaughan' },
  { text: 'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.', author: 'Q.S. Al-Baqarah: 286' },
];

const FILTER_LABELS: Record<Priority | 'all', string> = {
  all: 'All',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export default function TasksPage() {
  const { user } = useAuth();
  const {
    tasks,
    loading,
    filterPriority,
    setFilterPriority,
    fetchTasks,
    addTask,
    deleteTask,
    toggleComplete,
    reorderTasks,
  } = useTaskStore();

  const todayKey = toLocalDateKey(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [showAddForm, setShowAddForm] = useState(false);
  const [quote, setQuote] = useState({ text: '', author: '' });
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<number | null>(null);
  const weekDays = getWeekDays();

  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, []);

  useEffect(() => {
    if (user) {
      fetchTasks(user.uid);
    }
  }, [user, fetchTasks]);

  // Filter tasks strictly to the selected date (defaults to today)
  const dateTasks = tasks.filter((t) => getTaskDateKey(t) === selectedDateKey);

  const filteredTasks =
    filterPriority === 'all'
      ? dateTasks
      : dateTasks.filter((t) => t.priority === filterPriority);

  const completedCount = dateTasks.filter((t) => t.completed).length;
  const totalCount = dateTasks.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const remaining = totalCount - completedCount;

  const isViewingToday = selectedDateKey === todayKey;
  const selectedDateObj = parseLocalDateKey(selectedDateKey);
  const progressTitle = isViewingToday
    ? 'Today’s Progress'
    : `${selectedDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} Progress`;

  const handleAddTask = async (title: string, priority: Priority, dueDate?: string) => {
    if (user) {
      await addTask(user.uid, title, priority, dueDate || selectedDateKey);
    }
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !user) return;

    const items = Array.from(filteredTasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedTasks = items.map((task, index) => ({
      ...task,
      order: index,
    }));

    reorderTasks(user.uid, updatedTasks);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="py-6">
        <div className="space-y-3">
          <TaskSkeleton />
          <TaskSkeleton />
          <TaskSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="py-2 sm:py-4">
      {/* Header and Quote */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold mb-2 text-ink">
          Tasks
        </h1>
        {quote.text && (
          <blockquote className="border-l-2 border-rule-2 pl-3.5 py-0.5">
            <p className="text-sm text-ink-2">
              “{quote.text}”
            </p>
            <footer className="text-xs text-muted mt-1">
              {quote.author}
            </footer>
          </blockquote>
        )}
      </div>

      {/* Month Label */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-ink">
            {selectedDateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          {!isViewingToday && (
            <button
              type="button"
              onClick={() => setSelectedDateKey(todayKey)}
              className="text-xs font-medium px-2 py-0.5 rounded-full bg-paper-3 text-ink hover:bg-rule transition-colors cursor-pointer"
            >
              Back to today
            </button>
          )}
        </div>
        <button
          type="button"
          className="text-sm font-medium text-ink-2 hover:text-ink flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-paper-3 transition-colors cursor-pointer"
          onClick={() => {
            setShowCalendar(!showCalendar);
            setCalendarMonth(selectedDateObj.getMonth());
            setCalendarYear(selectedDateObj.getFullYear());
            setSelectedCalendarDate(null);
          }}
        >
          {showCalendar ? 'Hide calendar' : 'View calendar'}
          {showCalendar ? <X size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}
        </button>
      </div>

      {/* Calendar */}
      {showCalendar &&
        (() => {
          const firstDay = new Date(calendarYear, calendarMonth, 1);
          const lastDay = new Date(calendarYear, calendarMonth + 1, 0);
          const startDow = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
          const daysInMonth = lastDay.getDate();
          const monthName = firstDay.toLocaleString('en-US', { month: 'long', year: 'numeric' });
          const monthPrefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-`;

          const tasksByDay: Record<number, { total: number; completed: number }> = {};
          tasks.forEach((t) => {
            const key = getTaskDateKey(t);
            if (key.startsWith(monthPrefix)) {
              const day = Number(key.slice(8, 10));
              if (!tasksByDay[day]) tasksByDay[day] = { total: 0, completed: 0 };
              tasksByDay[day].total++;
              if (t.completed) tasksByDay[day].completed++;
            }
          });

          const cells = [];
          for (let i = 0; i < startDow; i++) cells.push(null);
          for (let d = 1; d <= daysInMonth; d++) cells.push(d);

          return (
            <div className="rounded-card p-4 sm:p-5 mb-5 border border-rule bg-paper-2 animate-slide-down">
              {/* Month navigation */}
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => {
                    if (calendarMonth === 0) {
                      setCalendarMonth(11);
                      setCalendarYear((y) => y - 1);
                    } else {
                      setCalendarMonth((m) => m - 1);
                    }
                    setSelectedCalendarDate(null);
                  }}
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-paper-3 text-ink-2 hover:text-ink transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <h3 className="text-sm sm:text-base font-semibold text-ink">
                  {monthName}
                </h3>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => {
                    if (calendarMonth === 11) {
                      setCalendarMonth(0);
                      setCalendarYear((y) => y + 1);
                    } else {
                      setCalendarMonth((m) => m + 1);
                    }
                    setSelectedCalendarDate(null);
                  }}
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-paper-3 text-ink-2 hover:text-ink transition-colors cursor-pointer"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="text-center text-xs font-medium text-muted">
                    {d}
                  </div>
                ))}
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7 gap-1">
                {cells.map((day, idx) => {
                  if (day === null) return <div key={`e-${idx}`} className="aspect-square" />;

                  const cellDateKey = `${monthPrefix}${String(day).padStart(2, '0')}`;
                  const isToday = cellDateKey === todayKey;
                  const info = tasksByDay[day];
                  const hasTask = info && info.total > 0;
                  const isSelected = selectedCalendarDate === day || selectedDateKey === cellDateKey;

                  return (
                    <button
                      type="button"
                      key={`d-${day}`}
                      onClick={() => {
                        setSelectedCalendarDate(selectedCalendarDate === day ? null : day);
                        setSelectedDateKey(cellDateKey);
                      }}
                      className={`aspect-square rounded-lg flex flex-col items-center justify-center relative transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-accent text-accent-ink border-accent'
                          : isToday
                            ? 'bg-accent-wash text-ink border-accent'
                            : hasTask
                              ? 'bg-paper text-ink border-rule'
                              : 'bg-transparent text-muted border-transparent hover:bg-paper-3'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-medium num">
                        {day}
                      </span>
                      {hasTask && (
                        <div className="flex gap-0.5 mt-0.5" aria-hidden="true">
                          {Array.from({ length: Math.min(info.total, 3) }).map((_, i) => (
                            <span
                              key={i}
                              className={`w-1 h-1 rounded-full ${
                                isSelected
                                  ? i < info.completed
                                    ? 'bg-accent-ink'
                                    : 'bg-graphite-muted'
                                  : i < info.completed
                                    ? 'bg-accent'
                                    : 'bg-rule-2'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-rule text-xs text-muted">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                  <span>Completed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rule-2" aria-hidden="true" />
                  <span>Pending</span>
                </div>
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="w-3 h-3 rounded border border-accent bg-accent-wash" aria-hidden="true" />
                  <span>Today</span>
                </div>
              </div>

              {/* Selected date tasks */}
              {selectedCalendarDate &&
                (() => {
                  const targetKey = `${monthPrefix}${String(selectedCalendarDate).padStart(2, '0')}`;
                  const dayTasks = tasks.filter((t) => getTaskDateKey(t) === targetKey);

                  return (
                    <div className="mt-4 pt-4 border-t border-rule animate-fade-in">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-ink">
                          Tasks on {selectedCalendarDate}{' '}
                          {firstDay.toLocaleString('en-US', { month: 'short' })}
                        </h4>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-paper-3 text-ink-2 num">
                          {dayTasks.length} task{dayTasks.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {dayTasks.length === 0 ? (
                        <p className="text-xs py-3 text-center text-muted">
                          No tasks on this date
                        </p>
                      ) : (
                        <div className="divide-y divide-rule">
                          {dayTasks.map((t) => (
                            <div key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                              <span
                                className={`text-sm flex-1 ${
                                  t.completed ? 'line-through text-muted' : 'text-ink'
                                }`}
                              >
                                {t.title}
                              </span>
                              <span
                                className={`text-xs font-medium ${
                                  t.completed ? 'text-ink' : 'text-muted'
                                }`}
                              >
                                {t.completed ? 'Done' : 'Pending'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
            </div>
          );
        })()}

      {/* Calendar Week Strip (Mon–Sun) */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 mb-5">
        {weekDays.map((date, idx) => {
          const dayKey = toLocalDateKey(date);
          const isSelected = dayKey === selectedDateKey;
          const isToday = dayKey === todayKey;
          const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

          return (
            <button
              type="button"
              key={dayKey}
              onClick={() => setSelectedDateKey(dayKey)}
              aria-pressed={isSelected}
              className={`flex flex-col items-center justify-center py-2.5 rounded-card transition-colors border cursor-pointer ${
                isSelected
                  ? 'bg-accent text-accent-ink border-accent'
                  : isToday
                    ? 'bg-accent-wash text-ink border-accent'
                    : 'bg-paper-2 text-ink border-rule hover:bg-paper-3'
              }`}
            >
              <span
                className={`text-xs mb-0.5 ${
                  isSelected ? 'text-graphite-muted' : 'text-muted'
                }`}
              >
                {dayNames[idx]}
              </span>
              <span className="text-base sm:text-lg font-semibold num">
                {date.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Progress Card */}
      <div className="rounded-card p-5 mb-5 border border-rule bg-paper-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold mb-1 text-ink">
              {progressTitle}
            </h3>
            <p className="text-sm mb-3 text-ink-2 num">
              {completedCount} of {totalCount} tasks completed
            </p>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-paper-3 text-ink">
              {totalCount === 0 ? 'No tasks' : percentage === 100 ? 'All done' : 'On track'}
            </span>
          </div>

          <div className="relative w-20 h-20 flex-shrink-0">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 96 96"
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r="38"
                fill="none"
                strokeWidth="6"
                style={{ stroke: 'var(--color-paper-3)' }}
              />
              <circle
                cx="48"
                cy="48"
                r="38"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                style={{
                  stroke: 'var(--color-accent)',
                  strokeDasharray: `${2 * Math.PI * 38}`,
                  strokeDashoffset: `${2 * Math.PI * 38 * (1 - percentage / 100)}`,
                  transition: 'stroke-dashoffset 0.4s ease',
                }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-base font-semibold text-ink num">
                {percentage}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Priority Filters */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Filter by priority">
        {(['all', 'high', 'medium', 'low'] as const).map((p) => {
          const isActive = filterPriority === p;
          return (
            <button
              type="button"
              key={p}
              onClick={() => setFilterPriority(p)}
              aria-pressed={isActive}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-sm font-medium transition-colors border whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'bg-paper-2 text-ink-2 border-rule hover:bg-paper-3 hover:text-ink'
              }`}
            >
              {FILTER_LABELS[p]}
            </button>
          );
        })}
      </div>

      {/* Your Tasks Header */}
      <div className="flex items-center justify-between mb-3.5">
        <h3 className="text-base font-semibold text-ink">
          {isViewingToday
            ? 'Your Tasks'
            : `Tasks for ${selectedDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
        </h3>
        <span className="text-sm text-muted num">
          {remaining} remaining
        </span>
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="mb-4 animate-slide-down">
          <AddTaskForm
            onAdd={handleAddTask}
            onCancel={() => setShowAddForm(false)}
          />
        </div>
      )}

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={36} aria-hidden="true" />}
          title={isViewingToday ? 'No tasks for today' : 'No tasks on this date'}
          description="Create a task for this day or pick another date."
          action={
            !showAddForm && (
              <Button onClick={() => setShowAddForm(true)}>
                Create Task
              </Button>
            )
          }
        />
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="tasks">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-2.5"
              >
                {filteredTasks.map((task, index) => (
                  <Draggable key={task.id} draggableId={task.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={snapshot.isDragging ? 'opacity-60' : ''}
                      >
                        <TaskItem
                          task={task}
                          onToggle={toggleComplete}
                          onDelete={deleteTask}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* FAB Add Button */}
      {!showAddForm && (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          aria-label="Add new task"
          className="fixed bottom-24 right-5 sm:right-8 w-13 h-13 rounded-full bg-accent text-accent-ink hover:bg-accent-2 flex items-center justify-center transition-colors transition-transform active:scale-95 z-40 cursor-pointer"
          style={{ boxShadow: 'var(--shadow-raised)' }}
        >
          <Plus className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
