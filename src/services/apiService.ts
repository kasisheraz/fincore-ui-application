import axios, { AxiosInstance, AxiosError } from 'axios';
import type { LoginRequest, LoginResponse, User, CreateUserRequest, UpdateUserRequest, PaginatedResponse } from '../types/user';

// Use relative path for development to leverage Vite proxy and avoid CORS issues
// In production, VITE_API_BASE_URL will be set to the actual API URL
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isDev = (import.meta as any).env.DEV as boolean;
const API_BASE_URL = isDev
  ? '/api'  // Use Vite proxy in development
  : ((import.meta as any).env.VITE_API_BASE_URL as string) || 'http://localhost:8080/api';

console.log('🔗 API Base URL:', API_BASE_URL);
console.log('🔧 Development mode:', isDev);

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add JWT token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => {
        console.log('✅ API Success:', response.config.method?.toUpperCase(), response.config.url, response.status);
        return response;
      },
      (error: AxiosError) => {
        // Log detailed error for debugging
        console.error('❌ API Error Details:', {
          url: error.config?.url,
          method: error.config?.method?.toUpperCase(),
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message,
          fullUrl: (error.config?.baseURL || '') + (error.config?.url || ''),
        });

        // Don't redirect on login failures
        const isLoginEndpoint = error.config?.url?.includes('/auth/login');
        
        if (error.response?.status === 401 && !isLoginEndpoint) {
          // Token expired, clear localStorage and redirect to login
          console.warn('🔒 Unauthorized - redirecting to login');
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
        }

        // Return a more informative error
        let errorMessage = 'An error occurred';
        
        if (error.response?.data) {
          const data = error.response.data;
          if (typeof data === 'object' && 'message' in data) {
            errorMessage = (data as any).message;
          } else if (typeof data === 'string') {
            errorMessage = data;
          } else {
            errorMessage = JSON.stringify(data);
          }
        } else if (error.message === 'Network Error') {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else {
          errorMessage = error.message;
        }

        console.error('📢 Error Message:', errorMessage);
        return Promise.reject(new Error(errorMessage));
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
  }

  // User endpoints
  async getUsers(page = 0, size = 10): Promise<PaginatedResponse<User>> {
    const response = await this.client.get<PaginatedResponse<User>>(
      `/users?page=${page}&size=${size}`
    );
    return response.data;
  }

  async getUserById(id: string): Promise<User> {
    const response = await this.client.get<User>(`/users/${id}`);
    return response.data;
  }

  async createUser(userData: CreateUserRequest): Promise<User> {
    const response = await this.client.post<User>('/users', userData);
    return response.data;
  }

  async updateUser(id: string, userData: UpdateUserRequest): Promise<User> {
    const response = await this.client.put<User>(`/users/${id}`, userData);
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await this.client.delete(`/users/${id}`);
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    await this.client.post(`/users/${userId}/change-password`, {
      oldPassword,
      newPassword,
    });
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/actuator/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }

  setToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new ApiService();
