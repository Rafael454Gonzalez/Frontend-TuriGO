import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { turismoApi } from '../../services/api/turismoApi';
import { Lugar } from '../../types';
import { useApariencia } from '../../hooks/useApariencia';

export const ExploreScreen = ({ navigation }: any) => {
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTipo, setSelectedTipo] = useState<string | null>(null);
  const { getBranding } = useApariencia();

  useEffect(() => {
    loadLugares();
  }, []);

  const loadLugares = async () => {
    try {
      const [zonas, hoteles, rest] = await Promise.all([
        turismoApi.getLugaresPorTipo('zonas'),
        turismoApi.getLugaresPorTipo('hoteles'),
        turismoApi.getLugaresPorTipo('restaurantes'),
      ]);
      const todos = [...zonas.data, ...hoteles.data, ...rest.data];
      setLugares(todos.sort((a, b) => b.rating_promedio - a.rating_promedio));
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLugares();
    setRefreshing(false);
  };

  const filtered = selectedTipo
    ? lugares.filter((l) => l.tipo === selectedTipo)
    : lugares;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{getBranding('icon_rating', '⭐')} Lugares Populares</Text>
        <View style={styles.filterChips}>
          <TouchableOpacity
            style={[styles.filterChip, !selectedTipo && styles.filterChipActive]}
            onPress={() => setSelectedTipo(null)}
          >
            <Text style={[styles.filterChipText, !selectedTipo && styles.filterChipTextActive]}>Todos</Text>
          </TouchableOpacity>
          {(['zona', 'hotel', 'restaurante'] as const).map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[styles.filterChip, selectedTipo === tipo && styles.filterChipActive]}
              onPress={() => setSelectedTipo(tipo)}
            >
              <Text style={[styles.filterChipText, selectedTipo === tipo && styles.filterChipTextActive]}>
                {tipo === 'zona' ? 'Zonas' : tipo === 'hotel' ? 'Hoteles' : 'Rest.'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('LugarDetalle', { id: item.id })}
          >
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.nombre}</Text>
              <Text style={styles.cardTipo}>{item.tipo}</Text>
            </View>
            <View style={styles.cardRating}>
              <Text style={styles.cardRatingIcon}>{getBranding('icon_rating', '⭐')}</Text>
              <Text style={styles.cardRatingText}>{item.rating_promedio.toFixed(1)}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>{getBranding('icon_trophy', '🏆')}</Text>
            <Text style={styles.emptyText}>Próximamente más lugares</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Expansión y fondo del contenedor principal de Explore
  container: { flex: 1, backgroundColor: Colors.background },
  // Centrado y fondo del contenedor de carga
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: {
    // Fondo del encabezado de Explore
    backgroundColor: Colors.surface,
    // Relleno interno del encabezado
    padding: Spacing.md,
    // Relleno superior del encabezado
    paddingTop: Spacing.xxl,
    // Ancho de la línea divisoria inferior
    borderBottomWidth: 1,
    // Color de la línea divisoria inferior
    borderBottomColor: Colors.border,
  },
  // Tamaño, peso, color, margen y alineación del título del encabezado
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, textAlign: 'center' },
  // Dirección, espaciado y centrado de los chips de filtro
  filterChips: { flexDirection: 'row', gap: Spacing.xs, justifyContent: 'center' },
  filterChip: {
    // Relleno horizontal del chip de filtro
    paddingHorizontal: Spacing.md,
    // Relleno vertical del chip de filtro
    paddingVertical: Spacing.xs + 2,
    // Esquinas redondeadas del chip de filtro
    borderRadius: BorderRadius.round,
    // Ancho del borde del chip de filtro
    borderWidth: 1,
    // Color del borde del chip de filtro
    borderColor: Colors.border,
  },
  // Fondo y borde del chip de filtro activo
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  // Tamaño y color del texto del chip de filtro
  filterChipText: { fontSize: 13, color: Colors.textSecondary },
  // Color y peso del texto del chip de filtro activo
  filterChipTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  // Relleno de la lista de lugares
  list: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  card: {
    // Fondo de la tarjeta de lugar
    backgroundColor: Colors.surface,
    // Esquinas redondeadas de la tarjeta
    borderRadius: BorderRadius.xl,
    // Relleno interno de la tarjeta
    padding: Spacing.md,
    // Margen inferior entre tarjetas
    marginBottom: Spacing.sm,
    // Dirección horizontal para nombre y rating
    flexDirection: 'row',
    // Centra verticalmente el contenido de la tarjeta
    alignItems: 'center',
    // Sombra de la tarjeta
    ...Shadow.sm,
  },
  // Expansión del contenedor de información de la tarjeta
  cardInfo: { flex: 1 },
  // Tamaño, peso y color del nombre del lugar
  cardName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  // Tamaño, color, margen y capitalización del tipo de lugar
  cardTipo: { fontSize: 12, color: Colors.primary, marginTop: 2, textTransform: 'capitalize' },
  cardRating: {
    // Dirección horizontal del contenedor de rating
    flexDirection: 'row',
    // Centra verticalmente el ícono y texto de rating
    alignItems: 'center',
    // Fondo del contenedor de rating
    backgroundColor: '#FFF8E1',
    // Relleno horizontal del contenedor de rating
    paddingHorizontal: Spacing.sm,
    // Relleno vertical del contenedor de rating
    paddingVertical: 4,
    // Esquinas redondeadas del contenedor de rating
    borderRadius: BorderRadius.sm,
  },
  // Tamaño y margen del ícono de rating
  cardRatingIcon: { fontSize: 14, marginRight: 2 },
  // Tamaño, peso y color del texto de rating
  cardRatingText: { fontSize: 14, fontWeight: '600', color: Colors.rating },
  // Centrado y relleno del estado vacío
  empty: { alignItems: 'center', padding: Spacing.xxl },
  // Tamaño y margen del ícono de estado vacío
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  // Tamaño y color del texto de estado vacío
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
