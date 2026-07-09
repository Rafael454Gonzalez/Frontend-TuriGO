export interface BibliotecaMultimedia {
  id: number;
  uuid: string;
  nombre: string;
  slug: string;
  tipo: 'imagen' | 'icono' | 'svg' | 'emoji' | 'sticker' | 'video' | 'documento' | 'audio' | 'archivo';
  libreria: string | null;
  valor: string;
  archivo: string | null;
  url: string;
  metadata: {
    width?: number;
    height?: number;
    mime?: string;
    size?: number;
    duration?: number;
  } | null;
  thumbnail: string | null;
  alt_text: string | null;
  activo: boolean;
  activo_desde: string | null;
  activo_hasta: string | null;
  orden: number;
  descripcion: string | null;
  tags: string[] | null;
  usuario_id: number | null;
  created_at: string;
  updated_at: string;
}
