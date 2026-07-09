/**
 * ===========================================================
 * Archivo: spacing.ts
 * ===========================================================
 *
 * Descripción:
 *   Constantes de espaciado, bordes redondeados y sombras
 *   para mantener consistencia visual en toda la app.
 *
 * Responsabilidad interna:
 *   Proveer valores de spacing (xs a xxl), BorderRadius
 *   (sm a round) y Shadow (sm, md, lg) reutilizables.
 *
 * Otros archivos que lo utilizan:
 *   - Todos los componentes y pantallas de la aplicación.
 *
 * En qué momento entra en funcionamiento:
 *   En tiempo de compilación; los componentes importan
 *   los valores que necesitan para sus estilos.
 * ===========================================================
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};
