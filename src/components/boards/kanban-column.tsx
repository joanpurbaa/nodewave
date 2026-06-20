'use client';

import { Plus } from 'lucide-react';
import { Task, TaskStatus, User } from '@/types';
import { TaskCard } from './task-card';
import { TaskCardSkeleton } from '@/components/shared/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { CheckSquare } from 'lucide-react';
import { cn, STATUS_LABELS } from '@/lib/utils/format';

const COLUMN_COLORS: Record<TaskStatus, string> = {
  todo: 'bg-[#42526E]',
  in_progress: 'bg-[#0052CC]',
  blocked: 'bg-[#BF2600]',
  done: 'bg-[#00875A]',
};

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  users: User[];
  dependencies: Record<string, number>;
  isLoading?: boolean;
  onAddTask?: () => void;
  canAddTask?: boolean;
}

export function KanbanColumn({
  status,
  tasks,
  users,
  dependencies,
  isLoading,
  onAddTask,
  canAddTask = false,
}: KanbanColumnProps) {
  return (
    <div className="flex flex-col w-72 flex-shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={cn('w-2.5 h-2.5 rounded-full', COLUMN_COLORS[status])} />
          <span className="text-xs font-semibold text-[#172B4D] uppercase tracking-wider">
            {STATUS_LABELS[status]}
          </span>
          <span className="text-xs text-white bg-[#42526E] rounded-full w-5 h-5 flex items-center justify-center font-medium">
            {tasks.length}
          </span>
        </div>
        {canAddTask && (
          <button
            onClick={onAddTask}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#DFE1E6] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#42526E]" />
          </button>
        )}
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2 min-h-[200px]">
        {isLoading ? (
          <>
            <TaskCardSkeleton />
            <TaskCardSkeleton />
          </>
        ) : tasks.length === 0 ? (
          <div className="bg-white/50 border-2 border-dashed border-[#DFE1E6] rounded-lg flex items-center justify-center py-8">
            <span className="text-xs text-[#97A0AF]">No {STATUS_LABELS[status].toLowerCase()} tasks</span>
          </div>
        ) : (
          tasks.map((task) => {
            const assignee = task.assigneeId ? users.find((u) => u.id === task.assigneeId) ?? null : null;
            return (
              <TaskCard
                key={task.id}
                task={task}
                assignee={assignee}
                dependencyCount={dependencies[task.id] ?? 0}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
