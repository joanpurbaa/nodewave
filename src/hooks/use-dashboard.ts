import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/services/dashboard.service';

export function useDashboardMetrics() {
  return useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: () => dashboardService.getMetrics(),
    staleTime: 0,
    refetchInterval: 30000,
  });
}

export function useRecentActivity(limit = 15) {
  return useQuery({
    queryKey: ['dashboard', 'activity', limit],
    queryFn: () => dashboardService.getRecentActivity(limit),
    staleTime: 0,
  });
}

export function useClientMetrics(projectId: string) {
  return useQuery({
    queryKey: ['dashboard', 'client', projectId],
    queryFn: () => dashboardService.getClientMetrics(projectId),
    enabled: !!projectId,
    staleTime: 0,
  });
}
