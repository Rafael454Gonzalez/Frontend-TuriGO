/**
 * ===========================================================
 * Archivo: lugares.ts
 * ===========================================================
 *
 * Descripción:
 *   Constantes relacionadas con los tipos de lugares
 *   turísticos (zonas, hoteles, restaurantes).
 *
 * Responsabilidad interna:
 *   Definir los tipos de lugar, sus etiquetas textuales
 *   y los íconos asociados para usar en toda la interfaz.
 *
 * Otros archivos que lo utilizan:
 *   - Components de cards y listas de lugares
 *   - Pantallas de Turismo (ZonasScreen, HotelesScreen, etc.)
 *
 * En qué momento entra en funcionamiento:
 *   Al renderizar componentes que muestran el tipo de lugar
 *   o al filtrar lugares por categoría.
 * ===========================================================
 */
export const LugarTipos = {
  ZONA: 'zona',
  HOTEL: 'hotel',
  RESTAURANTE: 'restaurante',
} as const;

export const LugarTipoLabels: Record<string, string> = {
  zona: 'Zonas Turísticas',
  hotel: 'Hoteles',
  restaurante: 'Restaurantes',
};

export const LugarTipoIcons: Record<string, string> = {
  zona: 'map',
  hotel: 'bed',
  restaurante: 'restaurant',
};
