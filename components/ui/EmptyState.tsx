interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center rounded-card border border-dashed border-rule-2 bg-paper-2">
      {icon && (
        <div className="mb-3 text-muted" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold mb-1.5 text-ink">
        {title}
      </h3>
      {description && (
        <p className="mb-5 max-w-sm text-sm text-muted">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
