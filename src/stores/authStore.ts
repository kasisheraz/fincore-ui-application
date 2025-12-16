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

export const useAuthStore = create<AuthState>((set) => {
  const storedUser = localStorage.getItem('currentUser');
  const storedToken = localStorage.getItem('authToken');
  let parsedUser = null;
  
  try {
    if (storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
      parsedUser = JSON.parse(storedUser);
    }
  } catch {
    // Invalid JSON, clear it
    localStorage.removeItem('currentUser');
  }
  
  console.log('🏪 Auth Store Initialized:', { 
    hasUser: !!parsedUser, 
    hasToken: !!storedToken,
    tokenPreview: storedToken ? storedToken.substring(0, 20) + '...' : 'none'
  });
  
  return {
    user: parsedUser,
    token: storedToken,
    isLoading: false,
    error: null,

    login: async (credentials: LoginRequest) => {
      set({ isLoading: true, error: null });
      try {
        console.log('🔐 Attempting login with:', credentials.username);
        const response = await apiService.login(credentials);
        console.log('✅ Login successful, token received');
        apiService.setToken(response.token);
        localStorage.setItem('currentUser', JSON.stringify(response.user));
        set({ 
          user: response.user, 
          token: response.token,
          isLoading: false 
        });
        console.log('✅ Auth state updated');
      } catch (error) {
        console.error('❌ Login failed:', error);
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
  };
});
