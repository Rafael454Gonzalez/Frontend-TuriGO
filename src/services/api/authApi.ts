/**
 * ===========================================================
 * Archivo: authApi.ts
 * ===========================================================
 *
 * Descripción:
 *   Servicio de autenticación. Expone funciones para
 *   login, registro, logout, obtención y actualización
 *   del perfil del usuario.
 *
 * Responsabilidad interna:
 *   Realizar peticiones HTTP a los endpoints /auth/* del
 *   backend usando apiClient.
 *
 * Otros archivos que lo utilizan:
 *   - src/context/AuthContext.tsx
 *
 * En qué momento entra en funcionamiento:
 *   Cuando el usuario inicia sesión, se registra, cierra
 *   sesión o actualiza su perfil desde la configuración.
 * ===========================================================
 */
import apiClient from './apiClient';
import { AuthResponse, ApiResponse, User } from '../../types';

export const authApi = {
  checkUsername: async (usuario: string, signal?: AbortSignal) => {
    const response = await apiClient.post<ApiResponse<{ disponible: boolean }>>('/auth/check-username', { usuario }, { signal });
    return response.data;
  },

  checkEmail: async (correo: string, signal?: AbortSignal) => {
    const response = await apiClient.post<ApiResponse<{ disponible: boolean }>>('/auth/check-email', { correo }, { signal });
    return response.data;
  },

  login: async (correo: string, password: string) => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', {
      correo,
      password,
    });
    return response.data;
  },

  register: async (data: {
    nombres: string;
    usuario: string;
    correo: string;
    password: string;
    telefono?: string;
    latitud?: number;
    longitud?: number;
    ubicacion?: string;
  }) => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return response.data;
  },

  logout: async () => {
    const response = await apiClient.post<ApiResponse<null>>('/auth/logout');
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get<ApiResponse<User>>('/auth/perfil');
    return response.data;
  },

  updateProfile: async (data: Partial<User>) => {
    const response = await apiClient.put<ApiResponse<User>>('/auth/perfil', data);
    return response.data;
  },
};
