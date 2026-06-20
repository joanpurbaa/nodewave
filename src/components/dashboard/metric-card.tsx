import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/format';

interface MetricCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  variant?: 'default' | 'warning' | 'danger' | 'success';
}

const VARIANT_STYLES = {
  default: { icon: 'bg-[#DEEBFF] text-[#0052CC]', value: 'text-[#172B4D]' },
  warning: { icon: 'bg-[#FFFAE6] text-[#FF8B00]', value: 'text-[#FF8B00]' },
  danger: { icon: 'bg-[#FFEBE6] text-[#DE350B]', value: 'text-[#DE350B]' },
  success: { icon: 'bg-[#E3FCEF] text-[#00875A]', value: 'text-[#00875A]' },
};

export function MetricCard({ label, value, icon: Icon, trend, variant = 'default' }: MetricCardProps) {
  const styles = VARIANT_STYLES[variant];
  return (
    <div className="bg-white border border-[#DFE1E6] rounded p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="text-xs font-medium text-[#6B778C] uppercase tracking-wider">{label}</div>
        <div className={cn('w-8 h-8 rounded flex items-center justify-center', styles.icon)}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className={cn('text-3xl font-bold tabular-nums', styles.value)}>{value}</div>
      {trend && (
        <div className="mt-2 text-xs text-[#6B778C]">
          <span className={trend.value >= 0 ? 'text-[#00875A]' : 'text-[#DE350B]'}>
            {trend.value >= 0 ? '+' : ''}{trend.value}
          </span>
          {' '}{trend.label}
        </div>
      )}
    </div>
  );
}
