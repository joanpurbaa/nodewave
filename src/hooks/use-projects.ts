import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/lib/services/project.service';
import { useAuthStore } from '@/store/auth.store';
import { Project } from '@/types';

export const projectKeys = {
  all: ['projects'] as const,
  withProgress: ['projects', 'with-progress'] as const,
  detail: (id: string) => ['projects', id] as const,
};

export function useProjects() {
  return useQuery({
    queryKey: projectKeys.withProgress,
    queryFn: () => projectService.getAllWithProgress(),
    staleTime: 0,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => projectService.getById(id),
    enabled: !!id,
    staleTime: 0,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<Project, Error, Omit<Project, 'id' | 'createdAt' | 'updatedAt'>>({
    mutationFn: async (data) => {
      if (!user) throw new Error('Not authenticated');
      return projectService.create(data, user.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
