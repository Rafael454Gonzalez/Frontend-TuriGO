/**
 * ===========================================================
 * Archivo: PantallaConFondo.tsx
 * ===========================================================
 *
 * Descripción:
 *   Componente que envuelve su contenido con una imagen
 *   de fondo (fondo_login.png) y un overlay semitransparente,
 *   replicando el diseño de la pantalla original de Android.
 *
 * Responsabilidad:
 *   Proveer el fondo visual y el overlay para las pantallas
 *   de autenticación (Login, Register).
 *
 * Componentes hijos que utiliza:
 *   - ImageBackground, View (React Native)
 *
 * Estados que administra:
 *   - Ninguno (es puramente visual).
 */
import React from 'react';
import { ImageBackground, View, StyleSheet } from 'react-native';

interface PantallaConFondoProps {
  children: React.ReactNode;
  fondoUrl?: string | null;
}

export const PantallaConFondo = ({ children, fondoUrl }: PantallaConFondoProps) => {
  const source = fondoUrl
    ? { uri: fondoUrl }
    : require('../../../assets/fondo_login.png');

  return (
    <ImageBackground
      source={source}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        {children}
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.13)',
  },
});
