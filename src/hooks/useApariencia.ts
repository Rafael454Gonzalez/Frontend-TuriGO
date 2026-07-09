import { useState, useEffect, useRef, useCallback } from 'react';
import { aparienciaApi } from '../services/api/aparienciaApi';
import { AparienciaData } from '../types';
import { applyColorOverrides } from '../theme/colors';

let globalApariencia: AparienciaData | null = null;
let globalPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function applyApariencia(data: AparienciaData) {
  globalApariencia = data;
  if (data.tema) {
    applyColorOverrides(data.tema);
  }
  listeners.forEach((l) => l());
}

async function fetchApariencia() {
  if (globalApariencia) return;
  if (globalPromise) return globalPromise;
  globalPromise = (async () => {
    try {
      const res = await aparienciaApi.getPublica();
      applyApariencia(res.data);
    } catch {
    } finally {
      globalPromise = null;
    }
  })();
  return globalPromise;
}

export function useApariencia() {
  const [, forceUpdate] = useState(0);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const listener = () => {
      if (mounted.current) forceUpdate((n) => n + 1);
    };
    listeners.add(listener);
    fetchApariencia();
    return () => {
      mounted.current = false;
      listeners.delete(listener);
    };
  }, []);

  const getColor = useCallback((clave: string, fallback: string = '#1976D2') => {
    return globalApariencia?.tema?.[clave] ?? fallback;
  }, []);

  const getBranding = useCallback((clave: string, fallback?: any) => {
    return globalApariencia?.branding?.[clave] ?? fallback;
  }, []);

  return {
    apariencia: globalApariencia,
    loading: !globalApariencia && globalPromise !== null,
    getColor,
    getBranding,
    refresh: () => { globalApariencia = null; fetchApariencia(); },
  };
}
