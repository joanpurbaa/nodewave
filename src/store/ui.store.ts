import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  activeTaskId: string | null;
  createTaskProjectId: string | null;
  toggleSidebar: () => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  openTaskDrawer: (taskId: string) => void;
  closeTaskDrawer: () => void;
  openCreateTask: (projectId: string) => void;
  closeCreateTask: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  activeTaskId: null,
  createTaskProjectId: null,

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  openTaskDrawer: (taskId) => set({ activeTaskId: taskId }),
  closeTaskDrawer: () => set({ activeTaskId: null }),
  openCreateTask: (projectId) => set({ createTaskProjectId: projectId }),
  closeCreateTask: () => set({ createTaskProjectId: null }),
}));
