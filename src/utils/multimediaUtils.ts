import { BibliotecaMultimedia } from '../types/biblioteca';
import { getAbsoluteUrl } from './urlUtils';

export function getRecursoValor(recurso: BibliotecaMultimedia | null | undefined, fallback: string = '📍'): string {
  if (!recurso) return fallback;
  if (recurso.tipo === 'emoji') return recurso.valor;
  if (recurso.tipo === 'imagen' || recurso.tipo === 'svg' || recurso.tipo === 'sticker') return getAbsoluteUrl(recurso.url) || fallback;
  return recurso.valor || fallback;
}

export function getRecursoUrl(recurso: BibliotecaMultimedia | null | undefined): string | null {
  if (!recurso) return null;
  return getAbsoluteUrl(recurso.url) || getAbsoluteUrl(recurso.thumbnail) || null;
}

export function esEmoji(recurso: BibliotecaMultimedia | null | undefined): boolean {
  return recurso?.tipo === 'emoji';
}

export function esImagen(recurso: BibliotecaMultimedia | null | undefined): boolean {
  return recurso?.tipo === 'imagen' || recurso?.tipo === 'svg';
}
