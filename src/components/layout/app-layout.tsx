'use client';

import { Sidebar } from '@/components/navigation/sidebar';
import { TopNav } from '@/components/navigation/top-nav';
import { CommandPalette } from '@/components/navigation/command-palette';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/lib/utils/format';

interface AppLayoutProps {
  children: React.ReactNode;
  breadcrumb?: { label: string; href?: string }[];
}

export function AppLayout({ children, breadcrumb }: AppLayoutProps) {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <Sidebar />
      <div className={cn('transition-all duration-200', sidebarCollapsed ? 'ml-14' : 'ml-56')}>
        <TopNav breadcrumb={breadcrumb} />
        <main className="pt-14">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
