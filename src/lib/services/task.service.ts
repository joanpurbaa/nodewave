import { Task, TaskDependency, Attachment, TaskStatus, TaskPriority, User, AuditLog } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';
import { auditService } from './audit.service';
import { generateId } from '@/lib/utils/id';

export interface TaskWithDetails extends Task {
  assignee: User | null;
  reporter: User;
  dependencies: Task[];
  attachments: Attachment[];
  activityLog: AuditLog[];
  isActuallyBlocked: boolean;
}

export const taskService = {
  getAll(): Task[] {
    return storage.get<Task[]>(STORAGE_KEYS.TASKS) ?? [];
  },

  getById(id: string): Task | null {
    return this.getAll().find((t) => t.id === id) ?? null;
  },

  getByProject(projectId: string): Task[] {
    return this.getAll().filter((t) => t.projectId === projectId);
  },

  getByProjectForClient(projectId: string): Task[] {
    return this.getByProject(projectId).filter((t) => t.isClientVisible);
  },

  getDependencies(taskId: string): TaskDependency[] {
    const all = storage.get<TaskDependency[]>(STORAGE_KEYS.DEPENDENCIES) ?? [];
    return all.filter((d) => d.taskId === taskId);
  },

  getDependencyTasks(taskId: string): Task[] {
    const deps = this.getDependencies(taskId);
    const allTasks = this.getAll();
    return deps.map((d) => allTasks.find((t) => t.id === d.dependsOnTaskId)).filter(Boolean) as Task[];
  },

  isBlocked(task: Task): boolean {
    const depTasks = this.getDependencyTasks(task.id);
    return depTasks.some((d) => d.status !== 'done');
  },

  getAttachments(taskId: string): Attachment[] {
    const all = storage.get<Attachment[]>(STORAGE_KEYS.ATTACHMENTS) ?? [];
    return all.filter((a) => a.taskId === taskId);
  },

  getWithDetails(taskId: string, isClient = false): TaskWithDetails | null {
    const task = this.getById(taskId);
    if (!task) return null;

    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
    const assignee = task.assigneeId ? (users.find((u) => u.id === task.assigneeId) ?? null) : null;
    const reporter = users.find((u) => u.id === task.reporterId) ?? users[0];
    const dependencies = this.getDependencyTasks(task.id);
    const attachments = this.getAttachments(task.id);
    const activityLog = auditService.getForEntity(taskId);
    const isActuallyBlocked = this.isBlocked(task);

    if (isClient) {
      return {
        ...task,
        assignee: null,
        reporter: { ...reporter, name: 'Team Member', department: 'Internal Team', avatar: 'TM' },
        dependencies: dependencies.filter((d) => d.isClientVisible),
        attachments: [],
        activityLog: [],
        isActuallyBlocked,
      };
    }

    return {
      ...task,
      assignee,
      reporter,
      dependencies,
      attachments,
      activityLog,
      isActuallyBlocked,
    };
  },

  create(
    data: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'dependencyIds' | 'attachmentIds' | 'loggedHours' | 'completedAt'>,
    actorId: string
  ): Task {
    const tasks = this.getAll();
    const projectTasks = tasks.filter((t) => t.projectId === data.projectId);
    const newTask: Task = {
      ...data,
      id: generateId(),
      dependencyIds: [],
      attachmentIds: [],
      loggedHours: 0,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Auto-block if needed
    if (this.isBlocked(newTask)) {
      newTask.status = 'blocked';
    }

    tasks.push(newTask);
    storage.set(STORAGE_KEYS.TASKS, tasks);

    auditService.log({
      action: 'task_created',
      entityId: newTask.id,
      entityType: 'task',
      actorId,
      metadata: { taskKey: newTask.key, title: newTask.title },
    });

    return newTask;
  },

  updateStatus(taskId: string, newStatus: TaskStatus, actorId: string, actorRole: string): Task {
    const tasks = this.getAll();
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');

    const task = tasks[idx];

    // PM restriction: cannot move to done
    if (actorRole === 'pm' && newStatus === 'done') {
      throw new Error('Project managers cannot mark tasks as done');
    }

    // Block check: cannot move blocked task to in_progress/done if still blocked
    if (newStatus === 'in_progress' && this.isBlocked(task)) {
      throw new Error('Task is blocked by unfinished dependencies');
    }

    const oldStatus = task.status;
    const updatedTask: Task = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'done' ? new Date().toISOString() : task.completedAt,
      updatedAt: new Date().toISOString(),
    };

    tasks[idx] = updatedTask;
    storage.set(STORAGE_KEYS.TASKS, tasks);

    // Recalculate downstream blocked tasks
    this.recalculateBlockedStatuses();

    auditService.log({
      action: 'task_status_changed',
      entityId: taskId,
      entityType: 'task',
      actorId,
      metadata: { from: oldStatus, to: newStatus },
    });

    return updatedTask;
  },

  updateDescription(taskId: string, description: string, actorId: string, actorRole: string): Task {
    if (actorRole !== 'pm') {
      throw new Error('Only project managers can edit task descriptions');
    }
    return this.updateField(taskId, { description }, actorId, 'task_description_updated', { field: 'description' });
  },

  updateAssignee(taskId: string, assigneeId: string | null, actorId: string, actorRole: string): Task {
    if (actorRole !== 'pm') {
      throw new Error('Only project managers can reassign tasks');
    }
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
    const assignee = assigneeId ? users.find((u) => u.id === assigneeId) : null;
    return this.updateField(taskId, { assigneeId }, actorId, 'task_assignee_changed', {
      to: assigneeId,
      toName: assignee?.name ?? null,
    });
  },

  addDependency(taskId: string, dependsOnTaskId: string, actorId: string, actorRole: string): TaskDependency {
    if (actorRole !== 'pm') {
      throw new Error('Only project managers can manage dependencies');
    }

    const deps = storage.get<TaskDependency[]>(STORAGE_KEYS.DEPENDENCIES) ?? [];
    const existing = deps.find((d) => d.taskId === taskId && d.dependsOnTaskId === dependsOnTaskId);
    if (existing) throw new Error('Dependency already exists');

    const dependsOnTask = this.getById(dependsOnTaskId);
    const task = this.getById(taskId);

    const newDep: TaskDependency = {
      id: generateId(),
      taskId,
      dependsOnTaskId,
      createdAt: new Date().toISOString(),
    };

    deps.push(newDep);
    storage.set(STORAGE_KEYS.DEPENDENCIES, deps);

    // Update task's dependencyIds
    const tasks = this.getAll();
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) {
      tasks[idx].dependencyIds.push(dependsOnTaskId);
      tasks[idx].updatedAt = new Date().toISOString();
      storage.set(STORAGE_KEYS.TASKS, tasks);
    }

    this.recalculateBlockedStatuses();

    auditService.log({
      action: 'task_dependency_added',
      entityId: taskId,
      entityType: 'task',
      actorId,
      metadata: { dependsOn: dependsOnTask?.key, dependsOnTitle: dependsOnTask?.title },
    });

    return newDep;
  },

  removeDependency(taskId: string, dependsOnTaskId: string, actorId: string, actorRole: string): void {
    if (actorRole !== 'pm') {
      throw new Error('Only project managers can manage dependencies');
    }

    const deps = storage.get<TaskDependency[]>(STORAGE_KEYS.DEPENDENCIES) ?? [];
    const filtered = deps.filter(
      (d) => !(d.taskId === taskId && d.dependsOnTaskId === dependsOnTaskId)
    );
    storage.set(STORAGE_KEYS.DEPENDENCIES, filtered);

    const tasks = this.getAll();
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) {
      tasks[idx].dependencyIds = tasks[idx].dependencyIds.filter((id) => id !== dependsOnTaskId);
      tasks[idx].updatedAt = new Date().toISOString();
      storage.set(STORAGE_KEYS.TASKS, tasks);
    }

    this.recalculateBlockedStatuses();

    const dependsOnTask = this.getById(dependsOnTaskId);
    auditService.log({
      action: 'task_dependency_removed',
      entityId: taskId,
      entityType: 'task',
      actorId,
      metadata: { dependsOn: dependsOnTask?.key },
    });
  },

  uploadAttachment(
    taskId: string,
    file: { name: string; size: number; type: string },
    actorId: string
  ): Attachment {
    const attachments = storage.get<Attachment[]>(STORAGE_KEYS.ATTACHMENTS) ?? [];
    const newAttachment: Attachment = {
      id: generateId(),
      taskId,
      name: file.name,
      size: file.size,
      type: file.type,
      url: '#',
      uploadedById: actorId,
      uploadedAt: new Date().toISOString(),
    };
    attachments.push(newAttachment);
    storage.set(STORAGE_KEYS.ATTACHMENTS, attachments);

    const tasks = this.getAll();
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx !== -1) {
      tasks[idx].attachmentIds.push(newAttachment.id);
      tasks[idx].updatedAt = new Date().toISOString();
      storage.set(STORAGE_KEYS.TASKS, tasks);
    }

    auditService.log({
      action: 'attachment_uploaded',
      entityId: taskId,
      entityType: 'task',
      actorId,
      metadata: { fileName: file.name, size: file.size },
    });

    return newAttachment;
  },

  recalculateBlockedStatuses(): void {
    const tasks = this.getAll();
    let changed = false;

    tasks.forEach((task, idx) => {
      if (task.status === 'done') return;
      const shouldBeBlocked = this.isBlocked(task);

      if (shouldBeBlocked && task.status !== 'blocked') {
        tasks[idx] = { ...task, status: 'blocked', updatedAt: new Date().toISOString() };
        changed = true;
      } else if (!shouldBeBlocked && task.status === 'blocked') {
        tasks[idx] = { ...task, status: 'todo', updatedAt: new Date().toISOString() };
        changed = true;
      }
    });

    if (changed) {
      storage.set(STORAGE_KEYS.TASKS, tasks);
    }
  },

  updateField(
    taskId: string,
    data: Partial<Task>,
    actorId: string,
    action: Parameters<typeof auditService.log>[0]['action'],
    metadata: Record<string, unknown>
  ): Task {
    const tasks = this.getAll();
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');

    const updated: Task = {
      ...tasks[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    tasks[idx] = updated;
    storage.set(STORAGE_KEYS.TASKS, tasks);

    auditService.log({ action, entityId: taskId, entityType: 'task', actorId, metadata });

    return updated;
  },

  search(query: string): Task[] {
    const q = query.toLowerCase();
    return this.getAll().filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.key.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  },
};
