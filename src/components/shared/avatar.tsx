import { cn } from '@/lib/utils/format';

const AVATAR_COLORS = [
  'bg-[#0052CC] text-white',
  'bg-[#00875A] text-white',
  'bg-[#6554C0] text-white',
  'bg-[#FF8B00] text-white',
  'bg-[#DE350B] text-white',
];

function getColor(initials: string): string {
  const idx = initials.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

interface AvatarProps {
  initials: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tooltip?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-5 h-5 text-[9px]',
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
};

export function Avatar({ initials, name, size = 'md', tooltip }: AvatarProps) {
  return (
    <span
      title={tooltip && name ? name : undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-bold select-none flex-shrink-0',
        SIZE_CLASSES[size],
        getColor(initials)
      )}
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}

interface AvatarStackProps {
  avatars: { initials: string; name: string }[];
  max?: number;
}

export function AvatarStack({ avatars, max = 3 }: AvatarStackProps) {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;
  return (
    <div className="flex -space-x-1.5">
      {visible.map((a, i) => (
        <span key={i} className="ring-2 ring-white rounded-full">
          <Avatar initials={a.initials} name={a.name} size="sm" tooltip />
        </span>
      ))}
      {overflow > 0 && (
        <span className="ring-2 ring-white rounded-full w-6 h-6 bg-[#DFE1E6] text-[#42526E] text-[10px] font-bold inline-flex items-center justify-center">
          +{overflow}
        </span>
      )}
    </div>
  );
}
