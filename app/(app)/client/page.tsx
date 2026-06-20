'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, Clock, Loader2, Eye, BarChart3, Calendar } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useProjects } from '@/hooks/use-projects';
import { useProjectTasks } from '@/hooks/use-tasks';
import { useClientMetrics } from '@/hooks/use-dashboard';
import { StatusLozenge } from '@/components/shared/status-lozenge';
import { ProgressBar } from '@/components/shared/progress-bar';
import { Skeleton } from '@/components/shared/skeleton';
import { formatDate, formatRelativeTime } from '@/lib/utils/format';
import { Task } from '@/types';

// Separate mini component per project for metrics
function ClientProjectSection({ projectId, projectName, projectColor, projectKey }: {
  projectId: string;
  projectName: string;
  projectColor: string;
  projectKey: string;
}) {
  const { data: metrics } = useClientMetrics(projectId);
  const { data: tasks = [] } = useProjectTasks(projectId);
  const visibleTasks = tasks.filter((t) => t.isClientVisible);

  return (
    <div className="bg-white border border-[#DFE1E6] rounded-lg overflow-hidden">
      {/* Project header */}
      <div className="px-6 py-4 border-b border-[#DFE1E6] flex items-center gap-3">
        <div
          className="w-8 h-8 rounded font-bold text-white text-sm flex items-center justify-center"
          style={{ backgroundColor: projectColor }}
        >
          {projectKey.slice(0, 2)}
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-[#172B4D]">{projectName}</h2>
          <div className="flex items-center gap-1 mt-0.5">
            <Eye className="w-3 h-3 text-[#6B778C]" />
            <span className="text-[11px] text-[#6B778C]">{metrics?.totalVisible ?? 0} items visible to you</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-[#172B4D]">{metrics?.progress ?? 0}%</div>
          <div className="text-[11px] text-[#6B778C]">complete</div>
        </div>
      </div>

      {/* Progress */}
      <div className="px-6 py-3 border-b border-[#F4F5F7]">
        <ProgressBar value={metrics?.progress ?? 0} size="md" />
        <div className="flex justify-between mt-2 text-[11px] text-[#6B778C]">
          <span>{metrics?.completed ?? 0} completed</span>
          <span>{metrics?.inProgress ?? 0} in progress</span>
          <span>{(metrics?.totalVisible ?? 0) - (metrics?.completed ?? 0) - (metrics?.inProgress ?? 0)} remaining</span>
        </div>
      </div>

      {/* Visible tasks */}
      <div className="divide-y divide-[#F4F5F7]">
        {visibleTasks.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-[#97A0AF]">
            No items available for this project yet.
          </div>
        ) : (
          visibleTasks.map((task) => (
            <ClientTaskRow key={task.id} task={task} />
          ))
        )}
      </div>
    </div>
  );
}

function ClientTaskRow({ task }: { task: Task }) {
  return (
    <div className="px-6 py-3 flex items-center gap-4 hover:bg-[#F8F9FD] transition-colors">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[#172B4D] truncate">{task.title}</div>
        {task.dueDate && (
          <div className="flex items-center gap-1 mt-0.5 text-[11px] text-[#6B778C]">
            <Calendar className="w-3 h-3" />
            Due {formatDate(task.dueDate)}
          </div>
        )}
      </div>
      <StatusLozenge status={task.status} size="sm" />
    </div>
  );
}

export default function ClientPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const { data: projects = [], isLoading } = useProjects();

  useEffect(() => {
    if (user && user.role !== 'client') {
      router.replace('/dashboard');
    }
  }, [user, router]);

  if (!user || user.role !== 'client') return null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      {/* Client header */}
      <header className="bg-white border-b border-[#DFE1E6] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#0052CC] rounded flex items-center justify-center">
            <span className="text-white font-black text-sm">NW</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#172B4D]">NodeWave</div>
            <div className="text-[11px] text-[#6B778C]">Client Portal</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6B778C]">Logged in as <strong>{user.name}</strong></span>
          <button
            onClick={handleLogout}
            className="text-xs text-[#42526E] border border-[#DFE1E6] px-3 py-1.5 rounded hover:bg-[#F4F5F7] transition-colors"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#172B4D]">Project Overview</h1>
          <p className="text-sm text-[#6B778C] mt-0.5">
            A summary of all deliverables and milestones shared with you.
          </p>
        </div>

        {/* Notice */}
        <div className="bg-[#DEEBFF] border border-[#B3D4FF] rounded p-3 mb-6 flex items-start gap-2">
          <Eye className="w-4 h-4 text-[#0052CC] flex-shrink-0 mt-0.5" />
          <div className="text-xs text-[#0052CC]">
            <strong>Client View</strong> — You are viewing a curated summary of project progress. 
            Internal tasks, team details, and engineering notes are not shown here.
          </div>
        </div>

        {/* Projects */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-white border border-[#DFE1E6] rounded-lg p-6 space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-2 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <ClientProjectSection
                key={p.id}
                projectId={p.id}
                projectName={p.name}
                projectColor={p.color}
                projectKey={p.key}
              />
            ))}
          </div>
        )}

        <p className="text-center text-[11px] text-[#97A0AF] mt-8">
          NodeWave Project Workspace · Client Portal · For questions, contact your project manager.
        </p>
      </main>
    </div>
  );
}
