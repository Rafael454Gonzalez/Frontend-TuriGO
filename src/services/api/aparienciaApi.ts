import apiClient from './apiClient';
import { ApiResponse, AparienciaData } from '../../types';

export const aparienciaApi = {
  getPublica: async () => {
    const response = await apiClient.get<ApiResponse<AparienciaData>>('/apariencia');
    return response.data;
  },

  getPantalla: async (pantalla: string) => {
    const response = await apiClient.get<ApiResponse<any>>(`/apariencia/pantalla/${pantalla}`);
    return response.data;
  },

  updateBranding: async (data: { branding: Record<string, any> }) => {
    const response = await apiClient.put<ApiResponse<null>>('/admin/apariencia/branding', data);
    return response.data;
  },

  updateTema: async (data: { tema: Record<string, any> }) => {
    const response = await apiClient.put<ApiResponse<null>>('/admin/apariencia/tema', data);
    return response.data;
  },
};
