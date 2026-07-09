/**
 * ===========================================================
 * Archivo: RequireLogin.tsx
 * ===========================================================
 *
 * Descripción:
 *   Componente que se muestra cuando se requiere inicio
 *   de sesión para acceder a una funcionalidad. Invita
 *   al usuario a autenticarse.
 *
 * Responsabilidad:
 *   Bloquear el acceso a contenido restringido y ofrecer
 *   un botón para redirigir al login.
 *
 * Ubicación en la aplicación:
 *   - FavoritesScreen (usuario no autenticado)
 *   - ProfileScreen (usuario no autenticado)
 *
 * Props:
 *   - onLoginPress: callback para navegar al login.
 *
 * Estados que administra:
 *   - Ninguno (componente presentacional puro).
 *
 * Acciones del usuario:
 *   - Presionar "Iniciar sesión" para navegar al login.
 * ===========================================================
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import { useApariencia } from '../../hooks/useApariencia';

interface RequireLoginProps {
  onLoginPress: () => void;
}

export const RequireLogin = ({ onLoginPress }: RequireLoginProps) => {
  const { getColor, getBranding } = useApariencia();
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{getBranding('icon_lock', '🔒')}</Text>
      <Text style={styles.title}>Inicia sesión</Text>
      <Text style={styles.message}>Necesitas iniciar sesión para acceder a esta función</Text>
      <TouchableOpacity style={styles.button} onPress={onLoginPress}>
        <Text style={styles.buttonText}>Iniciar sesión</Text>
      </TouchableOpacity>
    </View>
  );
};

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
    fontSize: 24,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  message: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: Colors.textOnPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
