import { TaskStatus, ProjectStatus } from '@/types';
import { cn, STATUS_COLORS, STATUS_LABELS, PROJECT_STATUS_COLORS, PROJECT_STATUS_LABELS } from '@/lib/utils/format';

interface StatusLozengeProps {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

export function StatusLozenge({ status, size = 'md' }: StatusLozengeProps) {
  const colors = STATUS_COLORS[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm font-semibold uppercase tracking-wide border',
        colors.bg,
        colors.text,
        colors.border,
        size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

interface ProjectStatusLozengeProps {
  status: ProjectStatus;
}

export function ProjectStatusLozenge({ status }: ProjectStatusLozengeProps) {
  const colors = PROJECT_STATUS_COLORS[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm font-semibold uppercase tracking-wide px-2 py-0.5 text-[11px]',
        colors.bg,
        colors.text
      )}
    >
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
