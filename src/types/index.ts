export { BibliotecaMultimedia } from './biblioteca';

import { BibliotecaMultimedia } from './biblioteca';

/**
 * ===========================================================
 * Archivo: index.ts
 * ===========================================================
 *
 * Descripción:
 *   Definiciones de tipos e interfaces de TypeScript
 *   utilizadas en toda la aplicación.
 *
 * Responsabilidad interna:
 *   Centralizar los tipos de datos del dominio: User,
 *   Categoria, Subcategoria, Lugar, Comentario, ClimaInfo,
 *   AuthResponse y ApiResponse.
 *
 * Otros archivos que lo utilizan:
 *   - Todos los servicios, contextos, componentes y pantallas
 *     que manejan datos de la API.
 *
 * En qué momento entra en funcionamiento:
 *   En tiempo de compilación (TypeScript) y en tiempo de
 *   ejecución cuando se tipan respuestas de la API.
 * ===========================================================
 */
export interface User {
  id: number;
  nombres: string;
  usuario: string;
  correo: string;
  telefono: string | null;
  rol: 'usuario' | 'admin';
  fecha_registro: string | null;
  latitud: number | null;
  longitud: number | null;
  ubicacion: string | null;
  foto: string | null;
  activo: boolean;
  es_admin: boolean;
}

export interface Categoria {
  id: number;
  nombre: string;
  tipo: string | null;
  descripcion: string | null;
  icono: string | null;
  multimedia_id?: number | null;
  recurso_icono?: BibliotecaMultimedia;
  activa: boolean;
  subcategorias?: Subcategoria[];
  subcategorias_count?: number;
  lugares_count?: number;
}

export interface Subcategoria {
  id: number;
  nombre: string;
  tipo: string | null;
  descripcion: string | null;
  icono: string | null;
  multimedia_id?: number | null;
  recurso_icono?: BibliotecaMultimedia;
  categoria_id: number;
  categoria?: Categoria;
  activa: boolean;
  lugares_count?: number;
}

export interface Lugar {
  id: number;
  nombre: string;
  descripcion: string | null;
  direccion: string | null;
  telefono: string | null;
  horario: string | null;
  categoria_id: number | null;
  subcategoria_id: number | null;
  categoria?: Categoria;
  subcategoria?: Subcategoria;
  tipo: 'zona' | 'hotel' | 'restaurante';
  lat: number;
  lng: number;
  rating_promedio: number;
  fotos: string[] | null;
  multimedia_id?: number | null;
  recurso_portada?: BibliotecaMultimedia;
  activo: boolean;
  comentarios?: Comentario[];
  comentarios_count?: number;
  es_favorito?: boolean;
}

export interface Comentario {
  id: number;
  comentario: string;
  rating: number;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  usuario: User;
  lugar_id: number;
  created_at: string;
}

export interface ClimaInfo {
  temperatura: number;
  descripcion: string;
  humedad: number;
  viento: number;
  icono: string;
  unidad_temperatura: string;
  unidad_humedad: string;
  unidad_viento: string;
  error?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ConfiguracionVisual {
  id: number;
  grupo: string;
  clave: string;
  valor: any;
  tipo: 'recurso' | 'texto' | 'color' | 'numero' | 'booleano' | 'json';
  recurso?: import('./biblioteca').BibliotecaMultimedia;
  created_at?: string;
  updated_at?: string;
}

export interface AparienciaData {
  branding: Record<string, any>;
  tema: Record<string, any>;
  splash: Record<string, any>;
  empty_states: Record<string, any>;
}
