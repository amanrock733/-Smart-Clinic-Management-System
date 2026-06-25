import { create } from 'zustand';

export type Page = 
  | 'landing'
  | 'login' 
  | 'register'
  | 'patient-dashboard'
  | 'patient-appointments'
  | 'patient-book'
  | 'patient-prescriptions'
  | 'patient-history'
  | 'doctor-dashboard'
  | 'doctor-patients'
  | 'doctor-prescription'
  | 'doctor-schedule'
  | 'admin-dashboard'
  | 'admin-doctors'
  | 'admin-appointments'
  | 'admin-reports'
  | 'settings'
  | 'search';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  doctor?: {
    id: string;
    department: string;
    qualification: string;
    experience: number;
    fees: number;
    availability: string;
    rating: number;
    bio: string;
    active: boolean;
  };
  patient?: {
    id: string;
    gender: string;
    age: number;
    bloodGroup: string;
    address: string;
    allergies: string;
    pastDiseases: string;
  };
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

interface AppStore {
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;

  // Navigation
  currentPage: Page;
  navigateTo: (page: Page) => void;
  previousPage: Page;
  goBack: () => void;

  // Notifications
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
  unreadCount: number;
  setUnreadCount: (count: number) => void;

  // Dark mode
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Loading
  loading: boolean;
  setLoading: (loading: boolean) => void;

  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Auth
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => set({ user, token, isAuthenticated: true }),
  logout: () => set({ 
    user: null, 
    token: null, 
    isAuthenticated: false, 
    currentPage: 'landing',
    notifications: [],
    unreadCount: 0,
  }),
  updateUser: (updates) => set((state) => ({
    user: state.user ? { ...state.user, ...updates } : null,
  })),

  // Navigation
  currentPage: 'landing',
  previousPage: 'landing',
  navigateTo: (page) => set((state) => ({ 
    previousPage: state.currentPage, 
    currentPage: page,
    sidebarOpen: false,
  })),
  goBack: () => set((state) => ({ 
    currentPage: state.previousPage,
  })),

  // Notifications
  notifications: [],
  setNotifications: (notifications) => set({ notifications }),
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),

  // Dark mode
  darkMode: false,
  toggleDarkMode: () => set((state) => {
    const newMode = !state.darkMode;
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', newMode);
    }
    return { darkMode: newMode };
  }),

  // Loading
  loading: false,
  setLoading: (loading) => set({ loading }),

  // Sidebar
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
