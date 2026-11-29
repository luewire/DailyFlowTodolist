'use client';

import { useState } from 'react';
import { Priority } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { X } from 'lucide-react';

interface AddTaskFormProps {
  onAdd: (title: string, priority: Priority, dueDate?: string) => void;
  onCancel: () => void;
}

export function AddTaskForm({ onAdd, onCancel }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title, priority, dueDate || undefined);
      setTitle('');
      setPriority('medium');
      setDueDate('');
      onCancel();
    }
  };

  return (
    <div className="rounded-card p-5 border border-rule bg-paper-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-ink">
          Add new task
        </h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close form"
          className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          required
          autoFocus
        />

        <div>
          <span className="block text-sm font-medium mb-1.5 text-ink-2">
            Priority
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['low', 'medium', 'high'] as Priority[]).map((p) => {
              const isSelected = priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  aria-pressed={isSelected}
                  className={`min-h-[40px] px-3 rounded-input font-medium text-sm transition-colors border cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-accent-ink border-accent'
                      : 'bg-paper-2 text-ink-2 border-rule hover:bg-paper-3'
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Due date (optional)"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <div className="flex gap-2.5 pt-1">
          <Button type="submit" className="flex-1">
            Add task
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
