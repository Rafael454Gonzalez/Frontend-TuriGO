import apiClient from './apiClient';
import { ApiResponse, BibliotecaMultimedia } from '../../types';

export const bibliotecaApi = {
  getAll: async (params?: { tipo?: string; tag?: string; search?: string; activo?: boolean }) => {
    const response = await apiClient.get<ApiResponse<BibliotecaMultimedia[]>>('/admin/biblioteca', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<ApiResponse<BibliotecaMultimedia>>(`/admin/biblioteca/${id}`);
    return response.data;
  },

  create: async (data: Partial<BibliotecaMultimedia>) => {
    const response = await apiClient.post<ApiResponse<BibliotecaMultimedia>>('/admin/biblioteca', data);
    return response.data;
  },

  update: async (id: number, data: Partial<BibliotecaMultimedia>) => {
    const response = await apiClient.put<ApiResponse<BibliotecaMultimedia>>(`/admin/biblioteca/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/admin/biblioteca/${id}`);
    return response.data;
  },

  toggle: async (id: number) => {
    const response = await apiClient.post<ApiResponse<BibliotecaMultimedia>>(`/admin/biblioteca/${id}/toggle`);
    return response.data;
  },

  upload: async (formData: FormData) => {
    const response = await apiClient.post<ApiResponse<BibliotecaMultimedia>>('/admin/biblioteca/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getPublicos: async (params?: { tipo?: string; tag?: string }) => {
    const response = await apiClient.get<ApiResponse<BibliotecaMultimedia[]>>('/biblioteca', { params });
    return response.data;
  },

  getPorTipo: async (tipo: string) => {
    const response = await apiClient.get<ApiResponse<BibliotecaMultimedia[]>>(`/biblioteca/por-tipo/${tipo}`);
    return response.data;
  },

  getPorTag: async (tag: string) => {
    const response = await apiClient.get<ApiResponse<BibliotecaMultimedia[]>>(`/biblioteca/por-tag/${tag}`);
    return response.data;
  },
};
