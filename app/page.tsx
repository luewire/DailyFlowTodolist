'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard/tasks');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-dvh flex items-center justify-center bg-paper px-5">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 border-2 border-rule-2 border-t-accent rounded-full animate-spin"
          aria-hidden="true"
        />
        <p className="text-sm text-muted">Loading…</p>
      </div>
    </div>
  );
}
