/**
 * ===========================================================
 * Archivo: typography.ts
 * ===========================================================
 *
 * Descripción:
 *   Estilos tipográficos predefinidos para la aplicación.
 *
 * Responsabilidad interna:
 *   Definir estilos consistentes de texto (h1, h2, h3, body,
 *   bodySmall, caption, button, label) usando StyleSheet de
 *   React Native.
 *
 * Otros archivos que lo utilizan:
 *   - Todos los componentes y pantallas que requieren texto
 *     con formato estándar.
 *
 * En qué momento entra en funcionamiento:
 *   En tiempo de compilación; los componentes importan los
 *   estilos que necesitan.
 * ===========================================================
 */
import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export const Typography = StyleSheet.create({
  h1: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    color: Colors.text,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
});
