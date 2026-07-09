import { useState, useEffect, useRef, useCallback } from 'react';
import { configuracionApi } from '../services/api/configuracionApi';

export function useConfiguracion(grupo: string) {
  const [configs, setConfigs] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await configuracionApi.getGrupo(grupo);
      setConfigs(res.data || {});
    } catch {
    } finally {
      setLoading(false);
      fetched.current = true;
    }
  }, [grupo]);

  useEffect(() => {
    if (!fetched.current) load();
  }, [load]);

  const getValor = useCallback((clave: string, fallback?: any) => {
    return configs[clave] ?? fallback;
  }, [configs]);

  return { configs, loading, getValor, refresh: load };
}
