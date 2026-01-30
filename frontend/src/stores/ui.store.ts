import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  language: 'fa' | 'en';
  loading: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: 'fa' | 'en') => void;
  setLoading: (loading: boolean) => void;
}

/**
 * UI Store
 * 
 * Global state management for UI elements.
 * Handles sidebar, theme, language, loading states.
 * Theme is persisted to localStorage via ThemeProvider.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 * @updated 2026-01-26 - Added dark mode support
 */
export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  theme: (typeof window !== 'undefined' && localStorage.getItem('theme') as 'light' | 'dark') || 'light',
  language: 'fa',
  loading: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);
    }
    return { theme: newTheme };
  }),
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
    }
    set({ theme });
  },
  setLanguage: (language) => set({ language }),
  setLoading: (loading) => set({ loading }),
}));
