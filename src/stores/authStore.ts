import { create } from 'zustand';
import type { User, LoginRequest } from '../types/user';
import apiService from '@services/apiService';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: localStorage.getItem('currentUser') 
    ? JSON.parse(localStorage.getItem('currentUser')!) 
    : null,
  token: localStorage.getItem('authToken'),
  isLoading: false,
  error: null,

  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.login(credentials);
      apiService.setToken(response.token);
      localStorage.setItem('currentUser', JSON.stringify(response.user));
      set({ 
        user: response.user, 
        token: response.token,
        isLoading: false 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    apiService.logout();
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    set({ user: null, token: null });
  },

  setUser: (user: User | null) => {
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
    set({ user });
  },

  clearError: () => set({ error: null }),
}));
