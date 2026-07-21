/**
 * ===========================================================
 * Archivo: LoadingScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de carga simple. Muestra un indicador de
 *   actividad centrado mientras la app inicializa.
 *
 * Responsabilidad:
 *   Proveer feedback visual al usuario durante la carga
 *   inicial de la sesión (mientras AuthContext restaura
 *   datos persistidos).
 *
 * Ubicación en la aplicación:
 *   Se muestra al arrancar la app, antes de decidir si
 *   el usuario va a la pantalla de login o al home.
 *
 * Funcionalidades:
 *   - ActivityIndicator animado con el color primario.
 *
 * Componentes hijos que utiliza:
 *   - Ninguno (solo ActivityIndicator de RN).
 *
 * Estados que administra:
 *   - Solo presentacional; no administra estado propio.
 *
 * Acciones del usuario:
 *   - Ninguna (pantalla de espera pasiva).
 * ===========================================================
 */
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import { useApariencia } from '../../hooks/useApariencia';

export const LoadingScreen = ({ message }: { message?: string }) => {
  const { getBranding } = useApariencia();
  return (
    <View style={styles.container}>
      <Text style={styles.appName}>{getBranding('nombre_app', 'TuriGo')}</Text>
      <Text style={styles.subtitle}>{getBranding('slogan', 'Descubre nuevos destinos')}</Text>
      <ActivityIndicator size="large" color={Colors.primary} style={styles.spinner} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  // Contenedor principal que ocupa toda la pantalla con contenido centrado y fondo de la app
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  // Nombre de la app con tamaño grande, negrita, color primario y margen inferior
  appName: { fontSize: 36, fontWeight: 'bold', color: Colors.primary, marginBottom: Spacing.xs },
  // Eslogan debajo del nombre con tamaño mediano, color secundario y margen inferior generoso
  subtitle: { fontSize: 16, color: Colors.textSecondary, marginBottom: Spacing.xl },
  // Separación superior del indicador de carga
  spinner: { marginTop: Spacing.md },
  // Mensaje opcional debajo del spinner con tamaño pequeño, color claro y margen superior
  message: { fontSize: 14, color: Colors.textLight, marginTop: Spacing.md },
});
