interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-paper-3 rounded-lg ${className}`}
    />
  );
}

export function TaskSkeleton() {
  return (
    <div className="bg-paper-2 rounded-card p-4 border border-rule">
      <div className="flex items-start gap-3">
        <Skeleton className="w-5 h-5 rounded-full mt-0.5" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-14 rounded-full" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <Skeleton className="w-5 h-5" />
      </div>
    </div>
  );
}

export function WorkoutSkeleton() {
  return (
    <div className="bg-paper-2 rounded-card p-4 border border-rule">
      <div className="flex items-center gap-3">
        <Skeleton className="w-6 h-6 rounded" />
        <Skeleton className="flex-1 h-4" />
        <Skeleton className="w-5 h-5" />
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-paper-2 rounded-card border border-rule p-6">
      <Skeleton className="h-5 w-32 mb-4" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
    </div>
  );
}
