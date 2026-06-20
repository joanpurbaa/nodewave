import { TaskPriority } from '@/types';
import { cn, PRIORITY_COLORS, PRIORITY_LABELS } from '@/lib/utils/format';
import { ArrowDown, ArrowRight, ArrowUp, Zap } from 'lucide-react';

const PRIORITY_ICONS: Record<TaskPriority, React.ComponentType<{ className?: string }>> = {
  low: ArrowDown,
  medium: ArrowRight,
  high: ArrowUp,
  critical: Zap,
};

interface PriorityBadgeProps {
  priority: TaskPriority;
  showLabel?: boolean;
}

export function PriorityBadge({ priority, showLabel = false }: PriorityBadgeProps) {
  const Icon = PRIORITY_ICONS[priority];
  const color = PRIORITY_COLORS[priority];
  return (
    <span className={cn('inline-flex items-center gap-1', color)}>
      <Icon className="w-3 h-3" />
      {showLabel && <span className="text-xs font-medium">{PRIORITY_LABELS[priority]}</span>}
    </span>
  );
}
