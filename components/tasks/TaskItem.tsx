'use client';

import { Task } from '@/types';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { Trash2, ShoppingBag } from 'lucide-react';
import { format } from 'date-fns';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const formatDueDate = (dueDate: string): string => {
  // Date-only string YYYY-MM-DD from <input type="date">
  if (/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    const [y, m, d] = dueDate.split('-').map(Number);
    return format(new Date(y, m - 1, d), 'MMM d, yyyy');
  }
  const parsed = new Date(dueDate);
  if (isNaN(parsed.getTime())) return dueDate;
  return format(parsed, 'MMM d, h:mm a');
};

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const getTaskIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('groceries') || lowerTitle.includes('buy')) {
      return <ShoppingBag size={15} aria-hidden="true" />;
    }
    return null;
  };

  return (
    <div
      className={`rounded-card px-4 py-3.5 border border-rule bg-paper-2 hover:border-rule-2 transition-colors ${
        task.completed ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex items-center pt-0.5">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
          />
        </div>

        {getTaskIcon(task.title) && (
          <div className="p-2 rounded-lg flex-shrink-0 bg-paper-3 text-ink-2">
            {getTaskIcon(task.title)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p
              className={`text-sm font-medium ${
                task.completed ? 'line-through text-muted' : 'text-ink'
              }`}
            >
              {task.title}
            </p>
            <PriorityBadge priority={task.priority} />
          </div>

          {task.dueDate && (
            <span className="text-xs mt-1 block text-muted num">
              Due {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('Are you sure you want to delete this task?')) {
              onDelete(task.id);
            }
          }}
          aria-label={`Delete ${task.title}`}
          className="flex-shrink-0 p-2 rounded-lg text-muted hover:text-error hover:bg-error-wash transition-colors cursor-pointer"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
