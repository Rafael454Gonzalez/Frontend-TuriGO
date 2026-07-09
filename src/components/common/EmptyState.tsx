/**
 * ===========================================================
 * Archivo: EmptyState.tsx
 * ===========================================================
 *
 * Descripción:
 *   Componente genérico para mostrar estados vacíos
 *   (sin datos). Incluye icono, título, mensaje y un
 *   botón de acción opcional.
 *
 * Responsabilidad:
 *   Mostrar un mensaje amigable cuando una lista o
 *   sección no contiene elementos.
 *
 * Ubicación en la aplicación:
 *   - FavoritesScreen (cuando no hay favoritos)
 *   - LugarListScreen (cuando no hay lugares)
 *
 * Props:
 *   - icon: emoji/icono opcional
 *   - title: título principal
 *   - message: mensaje descriptivo opcional
 *   - actionLabel: texto del botón opcional
 *   - onAction: callback al presionar el botón
 *
 * Estados que administra:
 *   - Ninguno (componente presentacional puro).
 *
 * Acciones del usuario:
 *   - Presionar el botón de acción (si se provee).
 * ===========================================================
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { BibliotecaMultimedia } from '../../types/biblioteca';
import { MediaPreview } from '../resources/MediaPreview';

interface EmptyStateProps {
  icon?: string;
  iconoRecurso?: BibliotecaMultimedia;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState = ({ icon, iconoRecurso, title, message, actionLabel, onAction }: EmptyStateProps) => (
  <View style={styles.container}>
    {iconoRecurso ? (
      <MediaPreview recurso={iconoRecurso} size={64} fallback={icon || '📍'} />
    ) : icon ? (
      <Text style={styles.icon}>{icon}</Text>
    ) : null}
    <Text style={styles.title}>{title}</Text>
    {message && <Text style={styles.message}>{message}</Text>}
    {actionLabel && onAction && (
      <TouchableOpacity style={styles.button} onPress={onAction}>
        <Text style={styles.buttonText}>{actionLabel}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  icon: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 4,
    borderRadius: BorderRadius.lg,
    ...Shadow.sm,
  },
  buttonText: {
    color: Colors.textOnPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
