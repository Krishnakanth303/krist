import axios, { AxiosInstance, AxiosError } from 'axios';
import { ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT || '30000', 10);

class ApiClient {
  private axiosInstance: AxiosInstance;
  private accessToken: string | null = null;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage on initialization
    this.accessToken = localStorage.getItem('accessToken');

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setAccessToken(token: string) {
    this.accessToken = token;
    localStorage.setItem('accessToken', token);
  }

  clearTokens() {
    this.accessToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  get<T>(url: string, config = {}) {
    return this.axiosInstance.get<ApiResponse<T>>(url, config);
  }

  post<T>(url: string, data: any, config = {}) {
    return this.axiosInstance.post<ApiResponse<T>>(url, data, config);
  }

  put<T>(url: string, data: any, config = {}) {
    return this.axiosInstance.put<ApiResponse<T>>(url, data, config);
  }

  delete<T>(url: string, config = {}) {
    return this.axiosInstance.delete<ApiResponse<T>>(url, config);
  }
}

export const apiClient = new ApiClient();

export default apiClient;
