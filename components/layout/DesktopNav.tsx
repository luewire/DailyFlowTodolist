'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckSquare, Clock, Dumbbell } from 'lucide-react';

const navItems = [
  { name: 'Tasks', path: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Focus Timer', path: '/dashboard/focus', icon: Clock },
  { name: 'Workout', path: '/dashboard/workout', icon: Dumbbell },
];

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <div className="hidden md:flex items-center gap-2 mb-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.path;

        return (
          <Link
            key={item.path}
            href={item.path}
            className={`flex items-center gap-2 px-4 py-2 rounded-input transition-colors border whitespace-nowrap ${
              isActive
                ? 'bg-accent text-accent-ink border-accent'
                : 'bg-paper-2 text-ink-2 border-rule hover:bg-paper-3 hover:text-ink'
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="text-sm font-medium">{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
