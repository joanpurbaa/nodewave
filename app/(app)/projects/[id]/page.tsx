'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Settings,
  Users,
  BarChart3,
  Calendar,
  Filter,
  List,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/app-layout';
import { KanbanBoard } from '@/components/boards/kanban-board';
import { TaskDrawer } from '@/components/tasks/task-drawer';
import { ProjectStatusLozenge } from '@/components/shared/status-lozenge';
import { ProgressBar } from '@/components/shared/progress-bar';
import { AvatarStack } from '@/components/shared/avatar';
import { Skeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { useProject } from '@/hooks/use-projects';
import { useProjectTasks } from '@/hooks/use-tasks';
import { useAuthStore } from '@/store/auth.store';
import { userService } from '@/lib/services/user.service';
import { taskService } from '@/lib/services/task.service';
import { formatDate, cn } from '@/lib/utils/format';
import { TaskStatus } from '@/types';
import { CheckSquare } from 'lucide-react';

const PRIORITY_FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [view, setView] = useState<'board' | 'list'>('board');

  const { data: project, isLoading: projectLoading } = useProject(id);
  const { data: allTasks = [], isLoading: tasksLoading } = useProjectTasks(id);
  const user = useAuthStore((s) => s.user);
  const isPM = user?.role === 'pm';

  const allUsers = userService.getAll();
  const projectMembers = allUsers.filter((u) =>
    project?.memberIds.includes(u.id)
  );

  const filteredTasks = allTasks.filter((t) => {
    const matchesPriority =
      priorityFilter === 'All' || t.priority === priorityFilter.toLowerCase();
    const matchesAssignee =
      assigneeFilter === 'All' || t.assigneeId === assigneeFilter;
    return matchesPriority && matchesAssignee;
  });

  const doneTasks = allTasks.filter((t) => t.status === 'done').length;
  const progress = allTasks.length > 0 ? Math.round((doneTasks / allTasks.length) * 100) : 0;

  const statusCounts: Record<TaskStatus, number> = {
    todo: allTasks.filter((t) => t.status === 'todo').length,
    in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
    blocked: allTasks.filter((t) => t.status === 'blocked').length,
    done: doneTasks,
  };

  if (projectLoading) {
    return (
      <AppLayout breadcrumb={[{ label: 'Projects', href: '/projects' }, { label: '...' }]}>
        <div className="p-6 space-y-4">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-96" />
          <div className="flex gap-3 mt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 space-y-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-28 w-full rounded" />
                <Skeleton className="h-28 w-full rounded" />
              </div>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout breadcrumb={[{ label: 'Projects', href: '/projects' }, { label: 'Not Found' }]}>
        <EmptyState
          icon={CheckSquare}
          title="Project not found"
          description="This project doesn't exist or you don't have access."
          action={
            <button
              onClick={() => router.push('/projects')}
              className="px-4 py-2 bg-[#0052CC] text-white text-sm rounded hover:bg-[#0065FF]"
            >
              Back to Projects
            </button>
          }
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      breadcrumb={[
        { label: 'Projects', href: '/projects' },
        { label: project.name },
      ]}
    >
      {/* Project header */}
      <div className="bg-white border-b border-[#DFE1E6] px-6 py-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-lg font-bold text-white text-base flex items-center justify-center flex-shrink-0 shadow-sm"
              style={{ backgroundColor: project.color }}
            >
              {project.key.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="text-lg font-bold text-[#172B4D]">{project.name}</h1>
                <ProjectStatusLozenge status={project.status} />
              </div>
              <p className="text-xs text-[#6B778C] max-w-xl line-clamp-1">{project.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AvatarStack
              avatars={projectMembers.map((m) => ({ initials: m.avatar, name: m.name }))}
              max={4}
            />
            {isPM && (
              <>
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#42526E] border border-[#DFE1E6] rounded hover:bg-[#F4F5F7] transition-colors">
                  <Users className="w-3.5 h-3.5" />
                  Members
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#42526E] border border-[#DFE1E6] rounded hover:bg-[#F4F5F7] transition-colors">
                  <Settings className="w-3.5 h-3.5" />
                  Settings
                </button>
              </>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <ProgressBar value={progress} showLabel className="flex-1" />
          </div>
          <div className="flex items-center gap-4 text-xs text-[#6B778C]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#42526E]" />
              {statusCounts.todo} To Do
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0052CC]" />
              {statusCounts.in_progress} In Progress
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#BF2600]" />
              {statusCounts.blocked} Blocked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00875A]" />
              {statusCounts.done} Done
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#6B778C] ml-auto">
            <Calendar className="w-3.5 h-3.5" />
            Due {formatDate(project.endDate)}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b border-[#DFE1E6] px-6 py-2 flex items-center gap-3">
        {/* View toggle */}
        <div className="flex items-center bg-[#F4F5F7] rounded p-0.5">
          <button
            onClick={() => setView('board')}
            className={cn(
              'p-1.5 rounded transition-colors',
              view === 'board' ? 'bg-white shadow-sm text-[#0052CC]' : 'text-[#6B778C] hover:text-[#172B4D]'
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn(
              'p-1.5 rounded transition-colors',
              view === 'list' ? 'bg-white shadow-sm text-[#0052CC]' : 'text-[#6B778C] hover:text-[#172B4D]'
            )}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Priority filter */}
        <div className="flex items-center gap-1">
          {PRIORITY_FILTERS.map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={cn(
                'px-2.5 py-1 text-xs rounded transition-colors font-medium',
                priorityFilter === p
                  ? 'bg-[#DEEBFF] text-[#0052CC]'
                  : 'text-[#42526E] hover:bg-[#F4F5F7]'
              )}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Assignee filter */}
        <div className="relative">
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="text-xs text-[#42526E] border border-[#DFE1E6] rounded px-2.5 py-1 bg-white outline-none hover:bg-[#F4F5F7] cursor-pointer appearance-none pr-6"
          >
            <option value="All">All Assignees</option>
            {projectMembers.filter((m) => m.role !== 'client').map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6B778C] pointer-events-none" />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-[#6B778C]">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
          </span>
          {isPM && (
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white text-xs font-medium rounded hover:bg-[#0065FF] transition-colors">
              <Plus className="w-3.5 h-3.5" />
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Board */}
      <div className="p-6 overflow-x-auto">
        {view === 'board' ? (
          <KanbanBoard
            tasks={filteredTasks}
            users={allUsers}
            isLoading={tasksLoading}
            canAddTask={isPM}
          />
        ) : (
          <ListView tasks={filteredTasks} users={allUsers} isLoading={tasksLoading} />
        )}
      </div>

      <TaskDrawer />
    </AppLayout>
  );
}

/* ── List view ── */
import { Task, User } from '@/types';
import { StatusLozenge } from '@/components/shared/status-lozenge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { Avatar } from '@/components/shared/avatar';
import { useUIStore } from '@/store/ui.store';
import { Lock } from 'lucide-react';

function ListView({
  tasks,
  users,
  isLoading,
}: {
  tasks: Task[];
  users: User[];
  isLoading: boolean;
}) {
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  if (isLoading) {
    return (
      <div className="space-y-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DFE1E6] rounded overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#DFE1E6] bg-[#F4F5F7]">
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider w-24">Key</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider">Title</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider w-32">Status</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider w-24">Priority</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider w-36">Assignee</th>
            <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider w-28">Due</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const assignee = task.assigneeId ? users.find((u) => u.id === task.assigneeId) : null;
            return (
              <tr
                key={task.id}
                onClick={() => openTaskDrawer(task.id)}
                className="border-b border-[#F4F5F7] hover:bg-[#F8F9FD] cursor-pointer transition-colors group"
              >
                <td className="py-2.5 px-4 text-[11px] font-mono text-[#6B778C]">{task.key}</td>
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-1.5 text-sm text-[#172B4D] group-hover:text-[#0052CC] transition-colors">
                    {task.status === 'blocked' && <Lock className="w-3 h-3 text-[#BF2600] flex-shrink-0" />}
                    <span className="truncate max-w-xs">{task.title}</span>
                  </div>
                </td>
                <td className="py-2.5 px-4">
                  <StatusLozenge status={task.status} size="sm" />
                </td>
                <td className="py-2.5 px-4">
                  <PriorityBadge priority={task.priority} showLabel />
                </td>
                <td className="py-2.5 px-4">
                  {assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar initials={assignee.avatar} size="xs" />
                      <span className="text-xs text-[#172B4D] truncate">{assignee.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-[#97A0AF]">Unassigned</span>
                  )}
                </td>
                <td className="py-2.5 px-4 text-xs text-[#6B778C]">
                  {task.dueDate ? formatDate(task.dueDate) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {tasks.length === 0 && (
        <div className="py-12 text-center text-sm text-[#97A0AF]">No tasks match the current filters.</div>
      )}
    </div>
  );
}
