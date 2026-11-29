'use client';

import { useEffect, useState } from 'react';

interface DailyActivityChartProps {
  data: { day: string; completed: number; total: number; percentage: number }[];
}

export function DailyActivityChart({ data }: DailyActivityChartProps) {
  const [maxValue, setMaxValue] = useState(0);

  useEffect(() => {
    if (!data || !Array.isArray(data)) {
      console.error('DailyActivityChart: Invalid data prop provided', data);
      return;
    }
    const max = Math.max(...data.map((d) => d.total || 0), 1);
    setMaxValue(max);
  }, [data]);

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full h-24 sm:h-32 flex items-center justify-center text-muted text-xs">
        No activity data available
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-end justify-between h-24 sm:h-32 gap-1.5 px-1">
        {data.map((day, idx) => {
          const height = maxValue > 0 ? ((day.completed || 0) / maxValue) * 100 : 0;
          return (
            <div key={`${day.day}-${idx}`} className="flex flex-col items-center flex-1">
              <div className="w-full flex items-end justify-center h-full mb-2 bg-paper-3 rounded-full overflow-hidden">
                <div
                  className="w-full sm:w-3/4 bg-accent rounded-full transition-transform duration-300"
                  style={{
                    height: `${height}%`,
                    minHeight: day.completed > 0 ? '8px' : '0px',
                  }}
                />
              </div>
              <div className="text-xs text-muted">{day.day}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
