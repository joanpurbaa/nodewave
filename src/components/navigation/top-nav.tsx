'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, Plus, ChevronDown, LogOut, User } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Avatar } from '@/components/shared/avatar';
import { cn } from '@/lib/utils/format';

interface TopNavProps {
  breadcrumb?: { label: string; href?: string }[];
}

export function TopNav({ breadcrumb }: TopNavProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const openCommandPalette = useUIStore((s) => s.openCommandPalette);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="fixed top-0 right-0 left-0 h-14 bg-white border-b border-[#DFE1E6] flex items-center px-4 gap-4 z-30 ml-56 transition-all duration-200">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
        {breadcrumb?.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-[#97A0AF]">/</span>}
            <span
              className={cn(
                i === breadcrumb.length - 1
                  ? 'text-[#172B4D] font-medium'
                  : 'text-[#42526E] hover:text-[#0052CC] cursor-pointer'
              )}
            >
              {crumb.label}
            </span>
          </span>
        ))}
      </nav>

      {/* Search */}
      <button
        onClick={openCommandPalette}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#F4F5F7] border border-[#DFE1E6] rounded text-sm text-[#6B778C] hover:bg-[#EBECF0] transition-colors w-52"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="text-[10px] bg-white border border-[#DFE1E6] rounded px-1 font-mono">⌘K</kbd>
      </button>

      {/* Quick Create */}
      <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded text-sm font-medium hover:bg-[#0065FF] transition-colors">
        <Plus className="w-3.5 h-3.5" />
        <span>Create</span>
      </button>

      {/* Notifications */}
      <button className="relative w-8 h-8 flex items-center justify-center rounded hover:bg-[#F4F5F7] transition-colors">
        <Bell className="w-4 h-4 text-[#42526E]" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#DE350B] rounded-full" />
      </button>

      {/* User Menu */}
      <div className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-2 rounded hover:bg-[#F4F5F7] px-2 py-1 transition-colors"
        >
          {user && <Avatar initials={user.avatar} name={user.name} size="sm" />}
          {user && (
            <span className="text-sm text-[#172B4D] font-medium max-w-[120px] truncate">
              {user.name}
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 text-[#6B778C]" />
        </button>

        {userMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
            <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-[#DFE1E6] rounded shadow-lg z-50 py-1">
              <div className="px-3 py-2 border-b border-[#DFE1E6]">
                <div className="text-sm font-medium text-[#172B4D]">{user?.name}</div>
                <div className="text-xs text-[#6B778C]">{user?.email}</div>
                <div className="text-xs text-[#97A0AF] mt-0.5 capitalize">{user?.role} · {user?.department}</div>
              </div>
              <button className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#172B4D] hover:bg-[#F4F5F7] transition-colors">
                <User className="w-3.5 h-3.5 text-[#6B778C]" />
                View Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-[#6B778C]" />
                Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
