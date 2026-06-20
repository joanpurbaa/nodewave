export type UserRole = 'pm' | 'uiux' | 'frontend' | 'backend' | 'client';

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type ProjectStatus = 'active' | 'on_hold' | 'completed' | 'archived';
export type AuditAction =
  | 'task_created'
  | 'task_status_changed'
  | 'task_description_updated'
  | 'task_assignee_changed'
  | 'task_dependency_added'
  | 'task_dependency_removed'
  | 'attachment_uploaded'
  | 'project_created'
  | 'project_updated'
  | 'user_login'
  | 'user_logout';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  department: string;
  createdAt: string;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  memberIds: string[];
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  color: string;
}

export interface TaskDependency {
  id: string;
  taskId: string;
  dependsOnTaskId: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  taskId: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedById: string;
  uploadedAt: string;
}

export interface Task {
  id: string;
  key: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  reporterId: string;
  department: string;
  isClientVisible: boolean;
  dependencyIds: string[];
  attachmentIds: string[];
  estimatedHours: number | null;
  loggedHours: number;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  completedAt: string | null;
}

export interface AuditLog {
  id: string;
  action: AuditAction;
  entityId: string;
  entityType: 'task' | 'project' | 'user';
  actorId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface Session {
  userId: string;
  loginAt: string;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  color: string;
  tasks: Task[];
}

export interface DashboardMetrics {
  totalProjects: number;
  totalTasks: number;
  blockedTasks: number;
  completedToday: number;
  inProgressTasks: number;
  overdueTasks: number;
}

export interface ProjectWithProgress extends Project {
  progress: number;
  taskCount: number;
  owner: User;
}
