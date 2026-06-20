import { cn } from '@/lib/utils/format';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn('animate-pulse bg-[#DFE1E6] rounded', className)} />
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="bg-white rounded border border-[#DFE1E6] p-3 space-y-2.5">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-white border border-[#DFE1E6] rounded p-4 space-y-3">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-2 w-full" />
    </div>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="bg-white border border-[#DFE1E6] rounded p-4 space-y-3">
      <div className="flex items-start justify-between">
        <Skeleton className="h-5 w-8 rounded" />
        <Skeleton className="h-5 w-16" />
      </div>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <Skeleton className="h-1.5 w-full rounded-full" />
      <div className="flex justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </div>
  );
}
