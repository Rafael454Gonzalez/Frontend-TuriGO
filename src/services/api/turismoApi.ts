/**
 * ===========================================================
 * Archivo: turismoApi.ts
 * ===========================================================
 *
 * Descripción:
 *   Servicio de consultas turísticas. Proporciona métodos
 *   para obtener lugares, categorías, clima y comentarios.
 *
 * Responsabilidad interna:
 *   Comunicarse con los endpoints /turismo/* del backend
 *   para recuperar datos públicos de turismo.
 *
 * Otros archivos que lo utilizan:
 *   - src/screens/Cliente/HomeScreen.tsx
 *   - src/screens/Turismo/LugarListScreen.tsx
 *
 * En qué momento entra en funcionamiento:
 *   Cuando el usuario navega a la pantalla de inicio,
 *   explora lugares por tipo o consulta el clima/comentarios.
 * ===========================================================
 */
import apiClient from './apiClient';
import { ApiResponse, Categoria, Lugar, ClimaInfo, Comentario } from '../../types';

export const turismoApi = {
  getLugaresPorTipo: async (tipo: string, params?: {
    categoria_id?: number;
    subcategoria_id?: number;
    search?: string;
  }) => {
    const response = await apiClient.get<ApiResponse<Lugar[]>>(`/turismo/${tipo}`, { params });
    return response.data;
  },

  getLugarDetalle: async (id: number) => {
    const response = await apiClient.get<ApiResponse<Lugar>>(`/turismo/lugares/${id}`);
    return response.data;
  },

  getCategorias: async (tipo?: string) => {
    const response = await apiClient.get<ApiResponse<Categoria[]>>('/turismo/categorias', {
      params: { tipo },
    });
    return response.data;
  },

  getClima: async (lat: number, lng: number) => {
    const response = await apiClient.get<ApiResponse<ClimaInfo>>('/turismo/clima', {
      params: { lat, lng },
    });
    return response.data.data;
  },

  getComentarios: async (lugarId: number) => {
    const response = await apiClient.get<ApiResponse<Comentario[]>>(`/turismo/lugares/${lugarId}/comentarios`);
    return response.data;
  },

  agregarComentario: async (lugarId: number, data: { comentario: string; rating: number }) => {
    const response = await apiClient.post<ApiResponse<Comentario>>(`/turismo/lugares/${lugarId}/comentarios`, data);
    return response.data;
  },

  getRuta: async (origin: { lat: number; lng: number }, dest: { lat: number; lng: number }) => {
    const response = await apiClient.get<ApiResponse<{
      coordinates: number[][];
      distance: number;
      duration: number;
    }>>('/turismo/ruta', {
      params: {
        origin_lat: origin.lat,
        origin_lng: origin.lng,
        dest_lat: dest.lat,
        dest_lng: dest.lng,
      },
    });
    return response.data;
  },
};
