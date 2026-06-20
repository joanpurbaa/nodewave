const PREFIX = 'nodewave_';

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export const storage = {
  get<T>(key: string): T | null {
    if (!isClient()) return null;
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    if (!isClient()) return;
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // storage full or unavailable
    }
  },

  remove(key: string): void {
    if (!isClient()) return;
    window.localStorage.removeItem(PREFIX + key);
  },

  clear(): void {
    if (!isClient()) return;
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => window.localStorage.removeItem(k));
  },

  keys(): string[] {
    if (!isClient()) return [];
    return Object.keys(window.localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => k.slice(PREFIX.length));
  },
};

export const STORAGE_KEYS = {
  USERS: 'users',
  PROJECTS: 'projects',
  TASKS: 'tasks',
  DEPENDENCIES: 'dependencies',
  ATTACHMENTS: 'attachments',
  AUDIT_LOGS: 'audit_logs',
  SESSION: 'session',
  SEEDED: 'seeded',
} as const;
