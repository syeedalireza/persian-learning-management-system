import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  language: 'fa' | 'en';
  loading: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: 'fa' | 'en') => void;
  setLoading: (loading: boolean) => void;
}

/**
 * UI Store
 * 
 * Global state management for UI elements.
 * Handles sidebar, theme, language, loading states.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  theme: 'light',
  language: 'fa',
  loading: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  setLoading: (loading) => set({ loading }),
}));
