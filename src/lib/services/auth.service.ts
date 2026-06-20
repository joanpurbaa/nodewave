import { User, Session } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage/local-storage';
import { USER_PASSWORDS } from '@/data/seed';
import { auditService } from './audit.service';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  session: Session;
}

export const authService = {
  login(credentials: LoginCredentials): AuthResult {
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
    const user = users.find((u) => u.email === credentials.email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const expectedPassword = USER_PASSWORDS[credentials.email];
    if (credentials.password !== expectedPassword) {
      throw new Error('Invalid email or password');
    }

    const session: Session = {
      userId: user.id,
      loginAt: new Date().toISOString(),
    };

    storage.set(STORAGE_KEYS.SESSION, session);

    auditService.log({
      action: 'user_login',
      entityId: user.id,
      entityType: 'user',
      actorId: user.id,
      metadata: { email: user.email },
    });

    return { user, session };
  },

  logout(): void {
    const session = storage.get<Session>(STORAGE_KEYS.SESSION);
    if (session) {
      auditService.log({
        action: 'user_logout',
        entityId: session.userId,
        entityType: 'user',
        actorId: session.userId,
        metadata: {},
      });
    }
    storage.remove(STORAGE_KEYS.SESSION);
  },

  getSession(): Session | null {
    return storage.get<Session>(STORAGE_KEYS.SESSION);
  },

  getCurrentUser(): User | null {
    const session = this.getSession();
    if (!session) return null;
    const users = storage.get<User[]>(STORAGE_KEYS.USERS) ?? [];
    return users.find((u) => u.id === session.userId) ?? null;
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },
};
