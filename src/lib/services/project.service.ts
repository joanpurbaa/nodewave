import { Project, Task, User, ProjectWithProgress, ProjectStatus } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';
import { auditService } from './audit.service';
import { generateId } from '@/lib/utils/id';

export const projectService = {
  getAll(): Project[] {
    return storage.get<Project[]>(STORAGE_KEYS.PROJECTS) ?? [];
  },

  getById(id: string): Project | null {
    return this.getAll().find((p) => p.id === id) ?? null;
  },

  getAllWithProgress(): ProjectWithProgress[] {
    const projects = this.getAll();
    const tasks = storage.get<Task[]>(STORAGE_KEYS.TASKS) ?? [];
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];

    return projects.map((project) => {
      const projectTasks = tasks.filter((t) => t.projectId === project.id);
      const doneTasks = projectTasks.filter((t) => t.status === 'done');
      const progress =
        projectTasks.length > 0
          ? Math.round((doneTasks.length / projectTasks.length) * 100)
          : 0;
      const owner = users.find((u) => u.id === project.ownerId) ?? users[0];

      return { ...project, progress, taskCount: projectTasks.length, owner };
    });
  },

  create(
    data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
    actorId: string
  ): Project {
    const projects = this.getAll();
    const newProject: Project = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    projects.push(newProject);
    storage.set(STORAGE_KEYS.PROJECTS, projects);

    auditService.log({
      action: 'project_created',
      entityId: newProject.id,
      entityType: 'project',
      actorId,
      metadata: { name: newProject.name, key: newProject.key },
    });

    return newProject;
  },

  update(
    id: string,
    data: Partial<Omit<Project, 'id' | 'createdAt'>>,
    actorId: string
  ): Project {
    const projects = this.getAll();
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');

    const updated: Project = {
      ...projects[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    projects[idx] = updated;
    storage.set(STORAGE_KEYS.PROJECTS, projects);

    auditService.log({
      action: 'project_updated',
      entityId: id,
      entityType: 'project',
      actorId,
      metadata: { changes: Object.keys(data) },
    });

    return updated;
  },

  updateStatus(id: string, status: ProjectStatus, actorId: string): Project {
    return this.update(id, { status }, actorId);
  },
};
