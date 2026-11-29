'use client';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
}

export function CircularProgress({ percentage, size = 180, strokeWidth = 10 }: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;
  const isMobile = size < 160;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          style={{ stroke: 'var(--color-paper-3)' }}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          style={{
            stroke: 'var(--color-accent)',
            transition: 'stroke-dashoffset 0.4s ease',
          }}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-center">
          <div className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-semibold text-ink num`}>
            {Math.round(percentage)}%
          </div>
          <div className="text-xs text-muted mt-0.5">Completed</div>
        </div>
      </div>
    </div>
  );
}
