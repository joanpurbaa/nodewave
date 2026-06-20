'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 bg-[#0052CC] rounded-lg flex items-center justify-center animate-pulse">
            <span className="text-white font-black text-lg">NW</span>
          </div>
          <div className="text-xs text-[#6B778C]">Loading workspace...</div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}
