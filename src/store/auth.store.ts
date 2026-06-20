import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/lib/services/auth.service';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  initialize: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  initialize: () => {
    const user = authService.getCurrentUser();
    set({ user, isLoading: false });
  },

  login: async (email, password) => {
    const { user } = authService.login({ email, password });
    set({ user });
  },

  logout: () => {
    authService.logout();
    set({ user: null });
  },
}));
