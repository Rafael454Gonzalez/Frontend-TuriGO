/**
 * ===========================================================
 * Archivo: adminApi.ts
 * ===========================================================
 *
 * Descripción:
 *   Servicio de administración. Proporciona operaciones
 *   CRUD para dashboard, categorías, subcategorías y
 *   lugares desde el panel de administración.
 *
 * Responsabilidad interna:
 *   Realizar peticiones HTTP a los endpoints /admin/* del
 *   backend utilizando apiClient con autenticación.
 *
 * Otros archivos que lo utilizan:
 *   - src/screens/Admin/Dashboard/DashboardScreen.tsx
 *   - src/screens/Admin/Categorias/AdminCategoriasScreen.tsx
 *   - src/screens/Admin/Categorias/AdminSubcategoriasScreen.tsx
 *   - src/screens/Admin/Lugares/AdminLugaresScreen.tsx
 *
 * En qué momento entra en funcionamiento:
 *   Cuando el administrador accede al panel de admin
 *   y gestiona categorías, subcategorías o lugares.
 * ===========================================================
 */
import apiClient from './apiClient';
import { ApiResponse, Categoria, Lugar, Comentario } from '../../types';

export const adminApi = {
  getDashboard: async () => {
    const response = await apiClient.get<ApiResponse<any>>('/admin/dashboard');
    return response.data;
  },

  getCategorias: async (params?: { tipo?: string }) => {
    const response = await apiClient.get<ApiResponse<Categoria[]>>('/admin/categorias', { params });
    return response.data;
  },

  createCategoria: async (data: Partial<Categoria>) => {
    const response = await apiClient.post<ApiResponse<Categoria>>('/admin/categorias', data);
    return response.data;
  },

  updateCategoria: async (id: number, data: Partial<Categoria>) => {
    const response = await apiClient.put<ApiResponse<Categoria>>(`/admin/categorias/${id}`, data);
    return response.data;
  },

  deleteCategoria: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/admin/categorias/${id}`);
    return response.data;
  },

  getSubcategorias: async (params?: { categoria_id?: number }) => {
    const response = await apiClient.get<ApiResponse<Categoria[]>>('/admin/subcategorias', { params });
    return response.data;
  },

  createSubcategoria: async (data: any) => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/subcategorias', data);
    return response.data;
  },

  deleteSubcategoria: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/admin/subcategorias/${id}`);
    return response.data;
  },

  getLugares: async (params?: { tipo?: string }) => {
    const response = await apiClient.get<ApiResponse<Lugar[]>>('/admin/lugares', { params });
    return response.data;
  },

  createLugar: async (data: Partial<Lugar>) => {
    const response = await apiClient.post<ApiResponse<Lugar>>('/admin/lugares', data);
    return response.data;
  },

  updateLugar: async (id: number, data: Partial<Lugar>) => {
    const response = await apiClient.put<ApiResponse<Lugar>>(`/admin/lugares/${id}`, data);
    return response.data;
  },

  deleteLugar: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/admin/lugares/${id}`);
    return response.data;
  },

  toggleLugarStatus: async (id: number) => {
    const response = await apiClient.post<ApiResponse<Lugar>>(`/admin/lugares/${id}/toggle-status`);
    return response.data;
  },

  getComentariosPendientes: async () => {
    const response = await apiClient.get<ApiResponse<Comentario[]>>('/admin/comentarios/pendientes');
    return response.data;
  },

  aprobarComentario: async (id: number) => {
    const response = await apiClient.post<ApiResponse<null>>(`/admin/comentarios/${id}/aprobar`);
    return response.data;
  },

  rechazarComentario: async (id: number) => {
    const response = await apiClient.post<ApiResponse<null>>(`/admin/comentarios/${id}/rechazar`);
    return response.data;
  },

  eliminarComentario: async (id: number) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/admin/comentarios/${id}`);
    return response.data;
  },

  uploadFile: async (formData: FormData) => {
    const response = await apiClient.post<ApiResponse<any>>('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
