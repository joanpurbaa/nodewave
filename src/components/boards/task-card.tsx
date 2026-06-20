'use client';

import { Lock, Paperclip, GitBranch, Eye } from 'lucide-react';
import { Task, User } from '@/types';
import { StatusLozenge } from '@/components/shared/status-lozenge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { Avatar } from '@/components/shared/avatar';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/lib/utils/format';

interface TaskCardProps {
  task: Task;
  assignee: User | null;
  dependencyCount: number;
}

export function TaskCard({ task, assignee, dependencyCount }: TaskCardProps) {
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  return (
    <div
      onClick={() => openTaskDrawer(task.id)}
      className={cn(
        'bg-white rounded border cursor-pointer group transition-all duration-150',
        'hover:shadow-md hover:-translate-y-px',
        task.status === 'blocked'
          ? 'border-[#FFBDAD] hover:border-[#FF8F73]'
          : 'border-[#DFE1E6] hover:border-[#B3D4FF]'
      )}
    >
      <div className="p-3 space-y-2">
        {/* Top row: key + priority */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-[#6B778C] font-mono">{task.key}</span>
          <div className="flex items-center gap-1.5">
            {task.isClientVisible && (
              <span title="Visible to client"><Eye className="w-3 h-3 text-[#00875A]" /></span>
            )}
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        {/* Title */}
        <div className="text-sm text-[#172B4D] font-medium leading-snug group-hover:text-[#0052CC] transition-colors line-clamp-2">
          {task.status === 'blocked' && (
            <Lock className="w-3 h-3 inline mr-1 text-[#BF2600]" />
          )}
          {task.title}
        </div>

        {/* Department */}
        <div className="text-[11px] text-[#6B778C]">{task.department}</div>

        {/* Bottom row */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-2">
            <StatusLozenge status={task.status} size="sm" />
            {dependencyCount > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-[#6B778C]">
                <GitBranch className="w-3 h-3" />
                {dependencyCount}
              </span>
            )}
            {task.attachmentIds.length > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-[#6B778C]">
                <Paperclip className="w-3 h-3" />
                {task.attachmentIds.length}
              </span>
            )}
          </div>
          {assignee ? (
            <Avatar initials={assignee.avatar} name={assignee.name} size="xs" tooltip />
          ) : (
            <div className="w-5 h-5 rounded-full bg-[#DFE1E6] border-2 border-dashed border-[#C1C7D0]" />
          )}
        </div>

        {/* Blocked warning */}
        {task.status === 'blocked' && (
          <div className="bg-[#FFEBE6] border border-[#FFBDAD] rounded px-2 py-1 text-[10px] text-[#BF2600] font-medium flex items-center gap-1">
            <Lock className="w-2.5 h-2.5" />
            Waiting for dependencies
          </div>
        )}
      </div>
    </div>
  );
}
