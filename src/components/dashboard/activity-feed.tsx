import { AuditLog, User, TaskStatus } from '@/types';
import { Avatar } from '@/components/shared/avatar';
import { formatRelativeTime, AUDIT_ACTION_LABELS, STATUS_LABELS } from '@/lib/utils/format';

interface ActivityFeedProps {
  logs: (AuditLog & { actor: User | null })[];
}

export function ActivityFeed({ logs }: ActivityFeedProps) {
  return (
    <div className="space-y-0">
      {logs.map((log, idx) => {
        const fromStatus = typeof log.metadata.from === 'string' ? log.metadata.from as TaskStatus : null;
        const toStatus = typeof log.metadata.to === 'string' ? log.metadata.to as TaskStatus : null;
        const taskKey = typeof log.metadata.taskKey === 'string' ? log.metadata.taskKey : null;
        const fileName = typeof log.metadata.fileName === 'string' ? log.metadata.fileName : null;
        const toName = typeof log.metadata.toName === 'string' ? log.metadata.toName : null;

        return (
          <div key={log.id} className="flex gap-3 py-3 border-b border-[#F4F5F7] last:border-0">
            <div className="flex-shrink-0 relative">
              {log.actor ? (
                <Avatar initials={log.actor.avatar} size="sm" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#DFE1E6]" />
              )}
              {idx < logs.length - 1 && (
                <div className="absolute left-1/2 top-6 w-px h-full bg-[#DFE1E6] -translate-x-1/2" />
              )}
            </div>
            <div className="flex-1 min-w-0 pb-1">
              <div className="text-xs text-[#172B4D] leading-relaxed">
                <span className="font-semibold">{log.actor?.name ?? 'System'}</span>
                {' '}
                <span className="text-[#6B778C]">{AUDIT_ACTION_LABELS[log.action]}</span>
                {log.action === 'task_status_changed' && fromStatus && toStatus && (
                  <span className="text-[#6B778C]">
                    {' '}· <span className="font-medium">{STATUS_LABELS[fromStatus]}</span>
                    {' → '}
                    <span className="font-medium">{STATUS_LABELS[toStatus]}</span>
                  </span>
                )}
                {log.action === 'task_created' && taskKey && (
                  <span className="text-[#6B778C]"> · <span className="font-medium">{taskKey}</span></span>
                )}
                {log.action === 'attachment_uploaded' && fileName && (
                  <span className="text-[#6B778C]"> · {fileName}</span>
                )}
                {log.action === 'task_assignee_changed' && toName && (
                  <span className="text-[#6B778C]"> → {toName}</span>
                )}
              </div>
              <div className="text-[10px] text-[#97A0AF] mt-0.5">{formatRelativeTime(log.createdAt)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
