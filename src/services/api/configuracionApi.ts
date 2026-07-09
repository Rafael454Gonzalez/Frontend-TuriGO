import apiClient from './apiClient';
import { ApiResponse } from '../../types';

export const configuracionApi = {
  getAll: async (params?: { grupo?: string; locale?: string }) => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/configuracion', { params });
    return response.data;
  },

  update: async (data: { configs: Array<{ id: number; valor: any; recurso_id?: number | null }> }) => {
    const response = await apiClient.put<ApiResponse<null>>('/admin/configuracion', data);
    return response.data;
  },

  getHistorial: async (id: number) => {
    const response = await apiClient.get<ApiResponse<any[]>>(`/admin/configuracion/${id}/historial`);
    return response.data;
  },

  restaurar: async (id: number) => {
    const response = await apiClient.post<ApiResponse<null>>(`/admin/configuracion/${id}/restaurar`);
    return response.data;
  },

  exportar: async () => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/configuracion/exportar');
    return response.data;
  },

  importar: async (data: any) => {
    const response = await apiClient.post<ApiResponse<null>>('/admin/configuracion/importar', data);
    return response.data;
  },

  getGrupo: async (grupo: string) => {
    const response = await apiClient.get<ApiResponse<any>>(`/configuracion/grupo/${grupo}`);
    return response.data;
  },
};
