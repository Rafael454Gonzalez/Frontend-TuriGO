/**
 * ===========================================================
 * Archivo: PlaceCard.tsx
 * ===========================================================
 *
 * Descripción:
 *   Tarjeta de lugar turístico. Muestra nombre, rating,
 *   descripción (máx 2 líneas), tipo y subcategoría.
 *
 * Responsabilidad:
 *   Renderizar un resumen visual de un Lugar para listas
 *   y resultados de búsqueda.
 *
 * Ubicación en la aplicación:
 *   - FavoritesScreen
 *   - LugarListScreen (Zonas, Hoteles, Restaurantes)
 *
 * Props:
 *   - lugar: objeto Lugar con datos a mostrar.
 *   - onPress: callback al tocar la tarjeta.
 *
 * Componentes hijos que utiliza:
 *   - TouchableOpacity, Text, View (React Native).
 *
 * Estados que administra:
 *   - Ninguno (componente presentacional puro).
 *
 * Acciones del usuario:
 *   - Tocar la tarjeta para navegar al detalle del lugar.
 * ===========================================================
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { Lugar } from '../../types';
import { useApariencia } from '../../hooks/useApariencia';

interface PlaceCardProps {
  lugar: Lugar;
  onPress: (lugar: Lugar) => void;
}

export const PlaceCard = ({ lugar, onPress }: PlaceCardProps) => {
  const { getBranding } = useApariencia();
  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress(lugar)} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name}>{lugar.nombre}</Text>
        <View style={styles.headerRight}>
          {lugar.es_favorito && <Text style={styles.favIndicator}>{getBranding('icon_fav', '❤️')}</Text>}
          {lugar.rating_promedio > 0 && (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingIcon}>{getBranding('icon_rating', '⭐')}</Text>
              <Text style={styles.ratingText}>{lugar.rating_promedio.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </View>
      {lugar.descripcion && (
        <Text style={styles.description} numberOfLines={2}>
          {lugar.descripcion}
        </Text>
      )}
      <View style={styles.footer}>
        <Text style={styles.tipo}>{lugar.tipo}</Text>
        {lugar.subcategoria && (
          <Text style={styles.subcategoria}>{lugar.subcategoria.nombre}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    ...Shadow.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  favIndicator: {
    fontSize: 16,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  ratingIcon: {
    fontSize: 14,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.rating,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipo: {
    fontSize: 12,
    color: Colors.primary,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.sm,
    textTransform: 'capitalize',
  },
  subcategoria: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
