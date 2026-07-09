import { useMemo } from 'react';
import { useApariencia } from './useApariencia';
import { Colors } from '../theme/colors';

export function useTheme() {
  const { apariencia, loading } = useApariencia();

  const colors = useMemo(() => ({
    primary: apariencia?.tema?.color_primario || Colors.primary,
    secondary: apariencia?.tema?.color_secundario || Colors.secondary || '#FF9800',
    header: apariencia?.tema?.color_header || Colors.primary,
    bottomTab: apariencia?.tema?.color_bottom_tab || Colors.primary,
    admin: apariencia?.tema?.color_admin || '#9C27B0',
  }), [apariencia]);

  return { colors, loading, themeName: apariencia?.tema?.tema_default || 'claro' };
}
