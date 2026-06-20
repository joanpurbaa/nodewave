import { cn } from '@/lib/utils/format';

interface ProgressBarProps {
  value: number;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({ value, size = 'md', showLabel = false, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const color =
    clamped === 100
      ? 'bg-[#00875A]'
      : clamped >= 50
      ? 'bg-[#0052CC]'
      : 'bg-[#FF8B00]';

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'flex-1 bg-[#DFE1E6] rounded-full overflow-hidden',
          size === 'sm' ? 'h-1' : 'h-1.5'
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', color)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-[#42526E] tabular-nums w-8 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
}
