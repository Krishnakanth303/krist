import { apiClient } from './api';
import { User, ApiResponse } from '../types';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: string;
  baseId?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export class AuthService {
  async login(payload: LoginPayload) {
    const response = await apiClient.post<AuthResponse>('/auth/login', payload);
    return response.data.data!;
  }

  async register(payload: RegisterPayload) {
    const response = await apiClient.post<AuthResponse>('/auth/register', payload);
    return response.data.data!;
  }

  async refreshToken(refreshToken: string) {
    const response = await apiClient.post<{ accessToken: string }>(
      '/auth/refresh',
      { refreshToken }
    );
    return response.data.data!;
  }

  async logout() {
    await apiClient.post('/auth/logout', {});
  }

  async getMe() {
    const response = await apiClient.get<User>('/auth/me');
    return response.data.data!;
  }
}

export const authService = new AuthService();
