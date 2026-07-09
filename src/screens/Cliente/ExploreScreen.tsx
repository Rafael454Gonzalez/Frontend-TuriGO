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
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    paddingTop: Spacing.xxl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, textAlign: 'center' },
  filterChips: { flexDirection: 'row', gap: Spacing.xs, justifyContent: 'center' },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: 13, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  list: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadow.sm,
  },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  cardTipo: { fontSize: 12, color: Colors.primary, marginTop: 2, textTransform: 'capitalize' },
  cardRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  cardRatingIcon: { fontSize: 14, marginRight: 2 },
  cardRatingText: { fontSize: 14, fontWeight: '600', color: Colors.rating },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
