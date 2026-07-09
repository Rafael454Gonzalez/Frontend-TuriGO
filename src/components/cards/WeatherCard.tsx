/**
 * ===========================================================
 * Archivo: WeatherCard.tsx
 * ===========================================================
 *
 * Descripción:
 *   Tarjeta informativa del clima actual. Muestra
 *   temperatura, descripción, humedad y velocidad del
 *   viento con un diseño atractivo.
 *
 * Responsabilidad:
 *   Presentar datos meteorológicos de forma visual en
 *   la pantalla de inicio.
 *
 * Ubicación en la aplicación:
 *   - HomeScreen, en la parte superior del scroll.
 *
 * Props:
 *   - temperatura: número de temperatura actual.
 *   - descripcion: texto descriptivo del clima.
 *   - humedad: porcentaje de humedad.
 *   - viento: velocidad del viento en km/h.
 *   - icono: emoji/icono representativo del clima.
 *
 * Estados que administra:
 *   - Ninguno (componente presentacional puro).
 *
 * Acciones del usuario:
 *   - Solo visual, no tiene interacción.
 * ===========================================================
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';

interface WeatherCardProps {
  temperatura: number;
  descripcion: string;
  humedad: number;
  viento: number;
  icono: string;
}

export const WeatherCard = ({ temperatura, descripcion, humedad, viento, icono }: WeatherCardProps) => (
  <View style={styles.container}>
    <View style={styles.row}>
      <Text style={styles.icon}>{icono}</Text>
      <View style={styles.tempContainer}>
        <Text style={styles.temperature}>{temperatura}°</Text>
        <Text style={styles.description}>{descripcion}</Text>
      </View>
    </View>
    <View style={styles.divider} />
    <View style={styles.row}>
      <View style={styles.detail}>
        <Text style={styles.detailLabel}>Humedad</Text>
        <Text style={styles.detailValue}>{humedad}%</Text>
      </View>
      <View style={styles.detail}>
        <Text style={styles.detailLabel}>Viento</Text>
        <Text style={styles.detailValue}>{viento} km/h</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
    ...Shadow.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  icon: {
    fontSize: 48,
  },
  tempContainer: {
    alignItems: 'center',
  },
  temperature: {
    fontSize: 48,
    fontWeight: '200',
    color: Colors.textOnPrimary,
  },
  description: {
    fontSize: 18,
    color: Colors.textOnPrimary,
    opacity: 0.9,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginVertical: Spacing.md,
  },
  detail: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textOnPrimary,
    opacity: 0.7,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textOnPrimary,
  },
});
