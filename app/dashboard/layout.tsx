'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-paper">
        <div className="px-5 pt-8 pb-4 md:px-8 md:max-w-3xl md:mx-auto">
          <div className="h-4 w-32 rounded bg-paper-3 animate-pulse mb-2" />
          <div className="h-7 w-44 rounded bg-paper-3 animate-pulse" />
        </div>
        <main className="px-5 py-4 md:px-8 md:max-w-3xl md:mx-auto">
          <div className="space-y-4">
            <div className="h-14 w-full rounded-card bg-paper-2 border border-rule animate-pulse" />
            <div className="h-32 w-full rounded-card bg-paper-2 border border-rule animate-pulse" />
            <div className="h-20 w-full rounded-card bg-paper-2 border border-rule animate-pulse" />
            <div className="h-20 w-full rounded-card bg-paper-2 border border-rule animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <Header />
      <main id="main" className="px-5 pb-28 md:px-8 md:max-w-3xl md:mx-auto">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
