import { create } from 'zustand';
import type { User, CreateUserRequest, UpdateUserRequest } from '../types/user';
import apiService from '@services/apiService';

interface UserState {
  users: User[];
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  selectedUser: User | null;

  // Actions
  fetchUsers: (page?: number, size?: number) => Promise<void>;
  fetchUserById: (id: string) => Promise<void>;
  createUser: (userData: CreateUserRequest) => Promise<void>;
  updateUser: (id: string, userData: UpdateUserRequest) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  setSelectedUser: (user: User | null) => void;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  currentPage: 0,
  pageSize: 10,
  totalElements: 0,
  totalPages: 0,
  isLoading: false,
  error: null,
  selectedUser: null,

  fetchUsers: async (page = 0, size = 10) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.getUsers(page, size);
      set({
        users: response.content,
        currentPage: response.currentPage,
        pageSize: response.pageSize,
        totalElements: response.totalElements,
        totalPages: response.totalPages,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch users';
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchUserById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const user = await apiService.getUserById(id);
      set({ selectedUser: user, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user';
      set({ error: errorMessage, isLoading: false });
    }
  },

  createUser: async (userData: CreateUserRequest) => {
    set({ isLoading: true, error: null });
    try {
      const newUser = await apiService.createUser(userData);
      set((state) => ({
        users: [newUser, ...state.users],
        totalElements: state.totalElements + 1,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create user';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateUser: async (id: string, userData: UpdateUserRequest) => {
    set({ isLoading: true, error: null });
    try {
      const updatedUser = await apiService.updateUser(id, userData);
      set((state) => ({
        users: state.users.map((u) => (u.id === id ? updatedUser : u)),
        selectedUser: updatedUser,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update user';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteUser: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.deleteUser(id);
      set((state) => ({
        users: state.users.filter((u) => u.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete user';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  setSelectedUser: (user: User | null) => set({ selectedUser: user }),
  clearError: () => set({ error: null }),
}));
