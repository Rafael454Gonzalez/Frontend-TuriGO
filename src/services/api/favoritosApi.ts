/**
 * ===========================================================
 * Archivo: favoritosApi.ts
 * ===========================================================
 *
 * Descripción:
 *   Servicio de favoritos. Permite obtener, agregar/eliminar
 *   y verificar el estado de favoritos de lugares.
 *
 * Responsabilidad interna:
 *   Realizar peticiones HTTP a los endpoints /favoritos/*
 *   del backend.
 *
 * Otros archivos que lo utilizan:
 *   - src/screens/Cliente/FavoritesScreen.tsx
 *
 * En qué momento entra en funcionamiento:
 *   Cuando el usuario accede a la pantalla de favoritos
 *   o interactúa con el botón de favorito en un lugar.
 * ===========================================================
 */
import apiClient from './apiClient';
import { ApiResponse } from '../../types';

export const favoritosApi = {
  getFavoritos: async () => {
    const response = await apiClient.get<ApiResponse<any[]>>('/favoritos');
    return response.data;
  },

  toggleFavorito: async (lugarId: number) => {
    const response = await apiClient.post<ApiResponse<{ favorito: boolean; message: string }>>(`/favoritos/${lugarId}/toggle`);
    return response.data;
  },

  checkFavorito: async (lugarId: number) => {
    const response = await apiClient.get<ApiResponse<{ favorito: boolean }>>(`/favoritos/${lugarId}/check`);
    return response.data;
  },
};
