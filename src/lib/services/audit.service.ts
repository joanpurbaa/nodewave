import { AuditLog, AuditAction } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';
import { generateId } from '@/lib/utils/id';

interface LogInput {
  action: AuditAction;
  entityId: string;
  entityType: 'task' | 'project' | 'user';
  actorId: string;
  metadata: Record<string, unknown>;
}

export const auditService = {
  log(input: LogInput): AuditLog {
    const logs = storage.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];
    const newLog: AuditLog = {
      id: generateId(),
      ...input,
      createdAt: new Date().toISOString(),
    };
    logs.push(newLog);
    storage.set(STORAGE_KEYS.AUDIT_LOGS, logs);
    return newLog;
  },

  getForEntity(entityId: string): AuditLog[] {
    const logs = storage.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];
    return logs
      .filter((l) => l.entityId === entityId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getAll(): AuditLog[] {
    const logs = storage.get<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];
    return logs.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getRecent(limit = 20): AuditLog[] {
    return this.getAll().slice(0, limit);
  },
};
