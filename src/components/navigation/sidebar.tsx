'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Layers,
  Settings,
  HelpCircle,
  Users,
} from 'lucide-react';
import { useUIStore } from '@/store/ui.store';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils/format';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
];

const CLIENT_NAV_ITEMS = [
  { href: '/client', label: 'Project Overview', icon: Layers },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const user = useAuthStore((s) => s.user);

  const isClient = user?.role === 'client';
  const navItems = isClient ? CLIENT_NAV_ITEMS : NAV_ITEMS;

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-[#0747A6] flex flex-col transition-all duration-200 z-40',
        sidebarCollapsed ? 'w-14' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-3 border-b border-[#0052CC]">
        <div className="w-8 h-8 bg-white rounded flex items-center justify-center flex-shrink-0">
          <span className="text-[#0052CC] font-black text-sm">NW</span>
        </div>
        {!sidebarCollapsed && (
          <span className="ml-2.5 text-white font-semibold text-sm truncate">NodeWave</span>
        )}
      </div>

      {/* Workspace */}
      {!sidebarCollapsed && (
        <div className="px-3 py-2 border-b border-[#0052CC]">
          <div className="text-[10px] text-[#79A8F4] uppercase tracking-wider font-semibold mb-1">Workspace</div>
          <div className="text-white text-xs font-medium truncate">NodeWave Corp</div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 py-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 mx-1.5 my-0.5 px-2.5 py-2 rounded text-sm transition-colors',
                active
                  ? 'bg-white/20 text-white font-medium'
                  : 'text-[#B3D4FF] hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}

        {!isClient && (
          <>
            <div className={cn('mt-4 mb-1 mx-4', sidebarCollapsed && 'hidden')}>
              <span className="text-[10px] text-[#79A8F4] uppercase tracking-wider font-semibold">Team</span>
            </div>
            <Link
              href="/dashboard"
              className="flex items-center gap-3 mx-1.5 my-0.5 px-2.5 py-2 rounded text-sm text-[#B3D4FF] hover:bg-white/10 hover:text-white transition-colors"
            >
              <Users className="w-4 h-4 flex-shrink-0" />
              {!sidebarCollapsed && <span>Members</span>}
            </Link>
          </>
        )}
      </nav>

      {/* Bottom */}
      <div className="border-t border-[#0052CC] py-2">
        <button className="flex items-center gap-3 mx-1.5 my-0.5 px-2.5 py-2 rounded text-sm text-[#B3D4FF] hover:bg-white/10 hover:text-white transition-colors w-full">
          <HelpCircle className="w-4 h-4 flex-shrink-0" />
          {!sidebarCollapsed && <span>Help & Support</span>}
        </button>
        <button className="flex items-center gap-3 mx-1.5 my-0.5 px-2.5 py-2 rounded text-sm text-[#B3D4FF] hover:bg-white/10 hover:text-white transition-colors w-full">
          <Settings className="w-4 h-4 flex-shrink-0" />
          {!sidebarCollapsed && <span>Settings</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-[#DFE1E6] rounded-full flex items-center justify-center shadow-sm hover:bg-[#F4F5F7] transition-colors"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="w-3 h-3 text-[#42526E]" />
        ) : (
          <ChevronLeft className="w-3 h-3 text-[#42526E]" />
        )}
      </button>
    </aside>
  );
}
