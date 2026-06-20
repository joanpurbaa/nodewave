import { DashboardMetrics, Task, AuditLog, User } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';
import { auditService } from './audit.service';

const today = () => new Date().toISOString().split('T')[0];

export const dashboardService = {
  getMetrics(): DashboardMetrics {
    const tasks = storage.get<Task[]>(STORAGE_KEYS.TASKS) ?? [];
    const projects = storage.get<unknown[]>(STORAGE_KEYS.PROJECTS) ?? [];

    const completedToday = tasks.filter(
      (t) => t.completedAt && t.completedAt.startsWith(today())
    ).length;

    return {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      blockedTasks: tasks.filter((t) => t.status === 'blocked').length,
      completedToday,
      inProgressTasks: tasks.filter((t) => t.status === 'in_progress').length,
      overdueTasks: tasks.filter(
        (t) =>
          t.dueDate &&
          new Date(t.dueDate) < new Date() &&
          t.status !== 'done'
      ).length,
    };
  },

  getRecentActivity(limit = 15): (AuditLog & { actor: User | null })[] {
    const logs = auditService.getRecent(limit);
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
    return logs.map((log) => ({
      ...log,
      actor: users.find((u) => u.id === log.actorId) ?? null,
    }));
  },

  getClientMetrics(projectId: string): {
    totalVisible: number;
    completed: number;
    inProgress: number;
    progress: number;
  } {
    const tasks = storage.get<Task[]>(STORAGE_KEYS.TASKS) ?? [];
    const visible = tasks.filter((t) => t.projectId === projectId && t.isClientVisible);
    const completed = visible.filter((t) => t.status === 'done').length;
    const inProgress = visible.filter((t) => t.status === 'in_progress').length;
    const progress = visible.length > 0 ? Math.round((completed / visible.length) * 100) : 0;

    return { totalVisible: visible.length, completed, inProgress, progress };
  },
};
