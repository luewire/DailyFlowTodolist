'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Calendar, ListChecks, BarChart3, Clock, Settings } from 'lucide-react';

const navItems = [
  { name: 'Daily', path: '/dashboard/tasks', icon: Calendar },
  { name: 'Habits', path: '/dashboard/workout', icon: ListChecks },
  { name: 'Stats', path: '/dashboard/stats', icon: BarChart3 },
  { name: 'Timer', path: '/dashboard/focus', icon: Clock },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-rule"
      style={{ background: 'var(--color-nav-bg)' }}
    >
      <div className="flex items-center justify-around px-2 py-2 pb-6 sm:pb-3 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => router.push(item.path)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1.5 px-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                isActive ? 'text-ink' : 'text-muted hover:text-ink-2'
              }`}
            >
              <div
                className={`p-1.5 rounded-lg mb-0.5 transition-colors ${
                  isActive ? 'bg-accent-wash' : 'bg-transparent'
                }`}
              >
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.7} aria-hidden="true" />
              </div>
              <span className={`text-xs ${isActive ? 'font-semibold text-ink' : 'font-normal text-muted'}`}>
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
