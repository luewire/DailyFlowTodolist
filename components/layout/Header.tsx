'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { LogOut } from 'lucide-react';

export function Header() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = user?.username || 'User';

  return (
    <header className="px-5 pt-8 pb-4 md:px-8 md:max-w-3xl md:mx-auto">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-rule">
        <div className="min-w-0">
          <p className="text-sm text-muted">
            {getGreeting()}, <span className="font-medium text-ink">{displayName}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={handleSignOut}
            className="h-9 w-9 rounded-full border border-rule bg-paper-2 text-ink-2 hover:bg-paper-3 hover:text-ink transition-colors flex items-center justify-center cursor-pointer"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium bg-accent text-accent-ink select-none"
            aria-hidden="true"
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
