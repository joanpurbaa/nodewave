import { storage, STORAGE_KEYS } from './local-storage';
import {
  SEED_USERS,
  SEED_PROJECTS,
  SEED_TASKS,
  SEED_DEPENDENCIES,
  SEED_ATTACHMENTS,
  SEED_AUDIT_LOGS,
} from '@/data/seed';

export function seedDatabase(): void {
  if (storage.get<boolean>(STORAGE_KEYS.SEEDED)) return;

  storage.set(STORAGE_KEYS.USERS, SEED_USERS);
  storage.set(STORAGE_KEYS.PROJECTS, SEED_PROJECTS);
  storage.set(STORAGE_KEYS.TASKS, SEED_TASKS);
  storage.set(STORAGE_KEYS.DEPENDENCIES, SEED_DEPENDENCIES);
  storage.set(STORAGE_KEYS.ATTACHMENTS, SEED_ATTACHMENTS);
  storage.set(STORAGE_KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
  storage.set(STORAGE_KEYS.SEEDED, true);
}

export function resetDatabase(): void {
  storage.clear();
  seedDatabase();
}
