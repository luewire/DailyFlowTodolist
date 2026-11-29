import { Priority } from '@/types';

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const styles: Record<Priority, string> = {
    high: 'bg-accent text-accent-ink border-accent',
    medium: 'bg-paper-3 text-ink border-rule-2',
    low: 'bg-paper-2 text-muted border-rule',
  };

  const labels: Record<Priority, string> = {
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[priority]}`}
    >
      {labels[priority]}
    </span>
  );
}
