import { User } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';

export const userService = {
  getAll(): User[] {
    return storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
  },

  getById(id: string): User | null {
    return this.getAll().find((u) => u.id === id) ?? null;
  },

  getByIds(ids: string[]): User[] {
    const all = this.getAll();
    return ids.map((id) => all.find((u) => u.id === id)).filter(Boolean) as User[];
  },

  getInternalUsers(): User[] {
    return this.getAll().filter((u) => u.role !== 'client');
  },
};
