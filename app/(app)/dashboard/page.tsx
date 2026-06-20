'use client';

import { FolderKanban, CheckSquare, AlertTriangle, CheckCircle, Loader2, Clock } from 'lucide-react';
import { AppLayout } from '@/components/layout/app-layout';
import { MetricCard } from '@/components/dashboard/metric-card';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { ProjectCard } from '@/components/projects/project-card';
import { MetricCardSkeleton, ProjectCardSkeleton } from '@/components/shared/skeleton';
import { TaskDrawer } from '@/components/tasks/task-drawer';
import { useDashboardMetrics, useRecentActivity } from '@/hooks/use-dashboard';
import { useProjects } from '@/hooks/use-projects';
import { useAuthStore } from '@/store/auth.store';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: metrics, isLoading: metricsLoading } = useDashboardMetrics();
  const { data: activity = [], isLoading: activityLoading } = useRecentActivity();
  const { data: projects = [], isLoading: projectsLoading } = useProjects();

  return (
    <AppLayout breadcrumb={[{ label: 'NodeWave' }, { label: 'Dashboard' }]}>
      <div className="p-6 max-w-[1400px]">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#172B4D]">
            Good morning, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[#6B778C] mt-0.5">
            Here&apos;s what&apos;s happening across your projects today.
          </p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {metricsLoading ? (
            Array.from({ length: 6 }).map((_, i) => <MetricCardSkeleton key={i} />)
          ) : metrics ? (
            <>
              <MetricCard
                label="Projects"
                value={metrics.totalProjects}
                icon={FolderKanban}
                variant="default"
              />
              <MetricCard
                label="Total Tasks"
                value={metrics.totalTasks}
                icon={CheckSquare}
                variant="default"
              />
              <MetricCard
                label="In Progress"
                value={metrics.inProgressTasks}
                icon={Loader2}
                variant="default"
              />
              <MetricCard
                label="Blocked"
                value={metrics.blockedTasks}
                icon={AlertTriangle}
                variant={metrics.blockedTasks > 0 ? 'danger' : 'default'}
              />
              <MetricCard
                label="Done Today"
                value={metrics.completedToday}
                icon={CheckCircle}
                variant="success"
              />
              <MetricCard
                label="Overdue"
                value={metrics.overdueTasks}
                icon={Clock}
                variant={metrics.overdueTasks > 0 ? 'warning' : 'default'}
              />
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#172B4D]">Recent Projects</h2>
              <a href="/projects" className="text-xs text-[#0052CC] hover:text-[#0065FF]">
                View all
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {projectsLoading
                ? Array.from({ length: 3 }).map((_, i) => <ProjectCardSkeleton key={i} />)
                : projects.slice(0, 4).map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
          </div>

          {/* Activity */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#172B4D]">Recent Activity</h2>
            </div>
            <div className="bg-white border border-[#DFE1E6] rounded p-4">
              {activityLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#DFE1E6] animate-pulse flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-[#DFE1E6] rounded animate-pulse w-full" />
                        <div className="h-2.5 bg-[#DFE1E6] rounded animate-pulse w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : activity.length === 0 ? (
                <p className="text-xs text-[#97A0AF] text-center py-6">No activity yet.</p>
              ) : (
                <ActivityFeed logs={activity} />
              )}
            </div>
          </div>
        </div>
      </div>
      <TaskDrawer />
    </AppLayout>
  );
}
