import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/lib/services/task.service';
import { useAuthStore } from '@/store/auth.store';
import { Task, TaskDependency, Attachment, TaskStatus } from '@/types';

export const taskKeys = {
  all: ['tasks'] as const,
  byProject: (projectId: string) => ['tasks', 'project', projectId] as const,
  detail: (taskId: string) => ['tasks', 'detail', taskId] as const,
};

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: taskKeys.byProject(projectId),
    queryFn: () => taskService.getByProject(projectId),
    staleTime: 0,
  });
}

export function useTaskDetail(taskId: string | null) {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: taskKeys.detail(taskId ?? ''),
    queryFn: () => taskService.getWithDetails(taskId!, user?.role === 'client'),
    enabled: !!taskId,
    staleTime: 0,
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<Task, Error, { taskId: string; status: TaskStatus; projectId: string }>({
    mutationFn: async ({ taskId, status }) => {
      if (!user) throw new Error('Not authenticated');
      return taskService.updateStatus(taskId, status, user.id, user.role);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: taskKeys.byProject(vars.projectId) });
      qc.invalidateQueries({ queryKey: taskKeys.detail(vars.taskId) });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateTaskDescription() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<Task, Error, { taskId: string; description: string }>({
    mutationFn: async ({ taskId, description }) => {
      if (!user) throw new Error('Not authenticated');
      return taskService.updateDescription(taskId, description, user.id, user.role);
    },
    onSuccess: (task) => {
      qc.invalidateQueries({ queryKey: taskKeys.detail(task.id) });
      qc.invalidateQueries({ queryKey: taskKeys.byProject(task.projectId) });
    },
  });
}

export function useUpdateTaskAssignee() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<Task, Error, { taskId: string; assigneeId: string | null }>({
    mutationFn: async ({ taskId, assigneeId }) => {
      if (!user) throw new Error('Not authenticated');
      return taskService.updateAssignee(taskId, assigneeId, user.id, user.role);
    },
    onSuccess: (task) => {
      qc.invalidateQueries({ queryKey: taskKeys.detail(task.id) });
      qc.invalidateQueries({ queryKey: taskKeys.byProject(task.projectId) });
    },
  });
}

export function useAddDependency() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<TaskDependency, Error, { taskId: string; dependsOnTaskId: string }>({
    mutationFn: async ({ taskId, dependsOnTaskId }) => {
      if (!user) throw new Error('Not authenticated');
      return taskService.addDependency(taskId, dependsOnTaskId, user.id, user.role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useRemoveDependency() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<void, Error, { taskId: string; dependsOnTaskId: string }>({
    mutationFn: async ({ taskId, dependsOnTaskId }) => {
      if (!user) throw new Error('Not authenticated');
      taskService.removeDependency(taskId, dependsOnTaskId, user.id, user.role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useUploadAttachment() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation<
    Attachment,
    Error,
    { taskId: string; file: { name: string; size: number; type: string } }
  >({
    mutationFn: async ({ taskId, file }) => {
      if (!user) throw new Error('Not authenticated');
      return taskService.uploadAttachment(taskId, file, user.id);
    },
    onSuccess: (attachment) => {
      qc.invalidateQueries({ queryKey: taskKeys.detail(attachment.taskId) });
    },
  });
}

export function useSearchTasks(query: string) {
  return useQuery({
    queryKey: ['tasks', 'search', query],
    queryFn: () => taskService.search(query),
    enabled: query.length >= 2,
    staleTime: 0,
  });
}
