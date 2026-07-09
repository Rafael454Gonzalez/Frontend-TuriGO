import { useState, useEffect, useRef, useCallback } from 'react';
import { bibliotecaApi } from '../services/api/bibliotecaApi';
import { BibliotecaMultimedia } from '../types/biblioteca';

export function useBiblioteca() {
  const [recursos, setRecursos] = useState<BibliotecaMultimedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetched = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await bibliotecaApi.getPublicos();
      setRecursos(res.data || []);
      setError(null);
    } catch {
      setError('Error al cargar recursos');
    } finally {
      setLoading(false);
      fetched.current = true;
    }
  }, []);

  useEffect(() => {
    if (!fetched.current) load();
  }, [load]);

  const getByTipo = useCallback((tipo: string) => {
    return recursos.filter((r) => r.tipo === tipo);
  }, [recursos]);

  const getByTag = useCallback((tag: string) => {
    return recursos.filter((r) => r.tags?.includes(tag));
  }, [recursos]);

  const getBySlug = useCallback((slug: string) => {
    return recursos.find((r) => r.slug === slug);
  }, [recursos]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetched.current = false;
    load();
  }, [load]);

  return { recursos, loading, error, getByTipo, getByTag, getBySlug, refresh };
}
