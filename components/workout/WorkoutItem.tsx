'use client';

import { Workout } from '@/types';
import { Trash2 } from 'lucide-react';

interface WorkoutItemProps {
  workout: Workout;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function WorkoutItem({ workout, onToggle, onDelete }: WorkoutItemProps) {
  return (
    <div
      className={`rounded-card p-4 border transition-colors ${
        workout.completed
          ? 'border-accent bg-accent-wash'
          : 'border-rule bg-paper-2 hover:border-rule-2'
      }`}
    >
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={workout.completed}
          onChange={() => onToggle(workout.id)}
          aria-label={`Mark ${workout.name} as ${workout.completed ? 'incomplete' : 'complete'}`}
        />

        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium ${
              workout.completed ? 'line-through text-muted' : 'text-ink'
            }`}
          >
            {workout.name}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('Are you sure you want to delete this workout?')) {
              onDelete(workout.id);
            }
          }}
          aria-label={`Delete ${workout.name}`}
          className="text-muted hover:text-error hover:bg-error-wash transition-colors p-1.5 rounded-lg cursor-pointer"
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
