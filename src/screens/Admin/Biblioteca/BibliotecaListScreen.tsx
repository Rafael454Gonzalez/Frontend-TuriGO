import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  Alert, StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { bibliotecaApi } from '../../../services/api/bibliotecaApi';
import { BibliotecaMultimedia } from '../../../types/biblioteca';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { useApariencia } from '../../../hooks/useApariencia';

const FILTERS = [
  { key: '', label: 'Todos' },
  { key: 'imagen', label: 'Imágenes' },
  { key: 'icono', label: 'Iconos' },
  { key: 'emoji', label: 'Emojis' },
  { key: 'svg', label: 'SVG' },
  { key: 'sticker', label: 'Stickers' },
  { key: 'inactivos', label: 'Inactivos' },
];

export const BibliotecaListScreen = ({ navigation }: any) => {
  const { apariencia } = useApariencia();
  const [recursos, setRecursos] = useState<BibliotecaMultimedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  useEffect(() => {
    loadRecursos();
  }, [activeFilter]);

  const loadRecursos = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (activeFilter === 'inactivos') {
        params.activo = false;
      } else {
        params.activo = true;
        if (activeFilter) params.tipo = activeFilter;
      }
      const res = await bibliotecaApi.getAll(params);
      setRecursos(res.data || []);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los recursos');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRecursos();
    setRefreshing(false);
  }, [activeFilter]);

  const handleDelete = (item: BibliotecaMultimedia) => {
    Alert.alert(
      'Eliminar recurso',
      `¿Eliminar "${item.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await bibliotecaApi.delete(item.id);
              loadRecursos();
            } catch {
              Alert.alert('Error', 'No se pudo eliminar el recurso');
            }
          },
        },
      ],
    );
  };

  const filtered = search
    ? recursos.filter((r) => r.nombre.toLowerCase().includes(search.toLowerCase()))
    : recursos;

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.admin} />
        <Text style={styles.loadingText}>Cargando biblioteca...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar recurso..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filtersRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
            onPress={() => setActiveFilter(f.key)}
          >
            <Text style={[styles.filterChipText, activeFilter === f.key && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.grid}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('BibliotecaForm', { id: item.id })}
            onLongPress={() => handleDelete(item)}
          >
            <MediaPreview recurso={item} size={80} />
            <Text style={styles.cardName} numberOfLines={1}>{item.nombre}</Text>
            <View style={styles.cardMeta}>
              <View style={styles.tipoBadge}>
                <Text style={styles.tipoBadgeText}>{item.tipo}</Text>
              </View>
              <View style={[styles.statusDot, item.activo ? styles.active : styles.inactive]} />
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => {
          const emptyCfg = apariencia?.empty_states?.biblioteca_vacio || {};
          return (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>{emptyCfg.icono || '🖼️'}</Text>
              <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay recursos multimedia'}</Text>
            </View>
          );
        }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('BibliotecaForm', {})}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.md },
  header: { padding: Spacing.md, paddingBottom: 0 },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.admin,
    borderColor: Colors.admin,
  },
  filterChipText: { fontSize: 13, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  grid: {
    padding: Spacing.sm,
    paddingBottom: Spacing.xxl + Spacing.xl,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    margin: Spacing.xs,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    ...Shadow.sm,
    maxWidth: '48%',
  },
  cardName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  tipoBadge: {
    backgroundColor: Colors.primaryLight + '30',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  tipoBadgeText: { fontSize: 11, color: Colors.primaryDark, fontWeight: '500' },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  active: { backgroundColor: Colors.success },
  inactive: { backgroundColor: Colors.disabled },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.admin,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadow.lg,
  },
  fabText: { fontSize: 28, color: Colors.textOnPrimary, lineHeight: 30 },
});
