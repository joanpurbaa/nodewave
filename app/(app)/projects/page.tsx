'use client';

import { useState } from 'react';
import { Search, Plus, SlidersHorizontal } from 'lucide-react';
import { AppLayout } from '@/components/layout/app-layout';
import { ProjectCard } from '@/components/projects/project-card';
import { ProjectCardSkeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { useProjects } from '@/hooks/use-projects';
import { useAuthStore } from '@/store/auth.store';
import { ProjectStatus } from '@/types';
import { FolderKanban } from 'lucide-react';
import { cn, PROJECT_STATUS_LABELS } from '@/lib/utils/format';

const STATUS_FILTERS: { value: ProjectStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
];

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const { data: projects = [], isLoading } = useProjects();
  const user = useAuthStore((s) => s.user);
  const isPM = user?.role === 'pm';

  const filtered = projects.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.key.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppLayout breadcrumb={[{ label: 'NodeWave' }, { label: 'Projects' }]}>
      <div className="p-6 max-w-[1400px]">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[#172B4D]">Projects</h1>
            <p className="text-sm text-[#6B778C] mt-0.5">
              {projects.length} project{projects.length !== 1 ? 's' : ''} in your workspace
            </p>
          </div>
          {isPM && (
            <button className="flex items-center gap-2 px-4 py-2 bg-[#0052CC] text-white text-sm font-medium rounded hover:bg-[#0065FF] transition-colors">
              <Plus className="w-4 h-4" />
              New Project
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-5">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6B778C]" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-[#DFE1E6] rounded text-[#172B4D] placeholder:text-[#97A0AF] bg-white outline-none focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC] transition-colors"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 bg-white border border-[#DFE1E6] rounded p-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded transition-colors',
                  statusFilter === f.value
                    ? 'bg-[#0052CC] text-white'
                    : 'text-[#42526E] hover:bg-[#F4F5F7]'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#42526E] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
          </button>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <ProjectCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects found"
            description={
              search
                ? `No projects match "${search}". Try a different search term.`
                : 'No projects in this workspace yet.'
            }
            action={
              isPM ? (
                <button className="flex items-center gap-2 px-4 py-2 bg-[#0052CC] text-white text-sm font-medium rounded hover:bg-[#0065FF]">
                  <Plus className="w-4 h-4" />
                  Create first project
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
