/**
 * ===========================================================
 * Archivo: App.js
 * ===========================================================
 *
 * Descripción:
 *   Punto de entrada principal de la aplicación TuriGo.
 *   Configura el proveedor de autenticación, la navegación
 *   y la pantalla de carga inicial.
 *
 * Responsabilidad:
 *   - Montar AuthProvider como wrapper global.
 *   - Mostrar LoadingScreen mientras se restaura la sesión.
 *   - Inicializar NavigationContainer con AppNavigator.
 *
 * Funcionalidades:
 *   - Carga inicial de sesión desde almacenamiento local.
 *   - Enrutamiento condicional (auth vs main).
 *
 * Componentes hijos que utiliza:
 *   - AuthProvider
 *   - AppContent (componente interno)
 *   - LoadingScreen
 *   - NavigationContainer
 *   - AppNavigator
 *   - StatusBar (expo-status-bar)
 *
 * APIs que consume:
 *   - useAuth().isLoading (desde AuthContext)
 *
 * Estados que administra:
 *   - isLoading: heredado de AuthContext para mostrar
 *     pantalla de carga mientras se restaura sesión.
 *
 * Acciones del usuario:
 *   - Ninguna directa (pantalla de carga inicial pasiva).
 * ===========================================================
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { LoadingScreen } from './src/components/common/LoadingScreen';

const AppContent = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <AppNavigator />
      <StatusBar style="auto" />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
