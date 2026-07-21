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
  container: { flex: 1, backgroundColor: Colors.background }, // Ocupa toda la pantalla; fondo del contenedor principal
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }, // Centra el spinner; fondo de la pantalla de carga
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.md }, // Tamaño del texto de carga; color secundario; separación superior respecto al spinner
  header: { padding: Spacing.md, paddingBottom: 0 }, // Relleno del encabezado con buscador; sin relleno inferior
  searchInput: {
    borderWidth: 1, // Grosor del borde del campo de búsqueda
    borderColor: Colors.border, // Color del borde del campo
    borderRadius: BorderRadius.md, // Esquinas redondeadas del campo
    padding: Spacing.sm + 4, // Relleno interno del campo
    fontSize: 15, // Tamaño del texto de búsqueda
    color: Colors.text, // Color del texto escrito
    backgroundColor: Colors.surface, // Fondo del campo de búsqueda
  },
  filtersRow: {
    flexDirection: 'row', // Distribuye los chips de filtro en fila
    flexWrap: 'wrap', // Permite que los chips pasen a la siguiente fila
    padding: Spacing.sm, // Relleno interno de la fila de filtros
    gap: Spacing.xs, // Espacio mínimo entre chips
  },
  filterChip: {
    paddingHorizontal: Spacing.md, // Relleno horizontal del chip de filtro
    paddingVertical: Spacing.xs + 2, // Relleno vertical del chip
    borderRadius: BorderRadius.round, // Esquinas totalmente redondeadas (píldora)
    borderWidth: 1, // Grosor del borde del chip
    borderColor: Colors.border, // Color del borde del chip
    backgroundColor: Colors.surface, // Fondo del chip no seleccionado
  },
  filterChipActive: {
    backgroundColor: Colors.admin, // Fondo del chip de filtro activo
    borderColor: Colors.admin, // Borde del chip de filtro activo
  },
  filterChipText: { fontSize: 13, color: Colors.textSecondary }, // Tamaño del texto del chip; color secundario
  filterChipTextActive: { color: Colors.textOnPrimary, fontWeight: '600' }, // Color del texto del chip activo; grosor seminegrita
  grid: {
    padding: Spacing.sm, // Relleno interno de la cuadrícula
    paddingBottom: Spacing.xxl + Spacing.xl, // Relleno inferior extra para no tapar el FAB
  },
  card: {
    flex: 1, // Cada tarjeta ocupa el ancho disponible en la columna
    backgroundColor: Colors.surface, // Fondo de cada tarjeta de recurso
    margin: Spacing.xs, // Margen exterior entre tarjetas
    padding: Spacing.md, // Relleno interno de la tarjeta
    borderRadius: BorderRadius.lg, // Esquinas redondeadas de la tarjeta
    alignItems: 'center', // Centra horizontalmente el contenido
    ...Shadow.sm,
    maxWidth: '48%', // Ancho máximo para dos columnas
  },
  cardName: {
    fontSize: 14, // Tamaño del nombre del recurso
    fontWeight: '500', // Grosor medio del nombre
    color: Colors.text, // Color del nombre
    marginTop: Spacing.sm, // Separación superior respecto a la previsualización
    textAlign: 'center', // Alineación centrada del nombre
  },
  cardMeta: {
    flexDirection: 'row', // Distribuye badge de tipo y punto de estado en fila
    alignItems: 'center', // Centra verticalmente los metadatos
    marginTop: Spacing.xs, // Separación superior respecto al nombre
    gap: Spacing.xs, // Espacio entre badge y punto
  },
  tipoBadge: {
    backgroundColor: Colors.primaryLight + '30', // Fondo semitransparente del badge de tipo
    paddingHorizontal: Spacing.sm, // Relleno horizontal del badge
    paddingVertical: 2, // Relleno vertical mínimo del badge
    borderRadius: BorderRadius.sm, // Esquinas ligeramente redondeadas del badge
  },
  tipoBadgeText: { fontSize: 11, color: Colors.primaryDark, fontWeight: '500' }, // Tamaño del texto del badge; color primario oscuro; grosor medio
  statusDot: {
    width: 8, // Ancho del punto de estado
    height: 8, // Alto del punto de estado
    borderRadius: 4, // Mitad del ancho/alto para círculo
  },
  active: { backgroundColor: Colors.success }, // Color verde del punto para recurso activo
  inactive: { backgroundColor: Colors.disabled }, // Color gris del punto para recurso inactivo
  empty: { alignItems: 'center', padding: Spacing.xxl }, // Centra el contenido del estado vacío; relleno grande
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md }, // Tamaño del icono de vacío; margen inferior
  emptyText: { fontSize: 16, color: Colors.textSecondary }, // Tamaño del texto de vacío; color secundario
  fab: {
    position: 'absolute', // Posiciona el FAB de forma absoluta sobre la pantalla
    right: Spacing.lg, // Distancia desde el borde derecho
    bottom: Spacing.lg, // Distancia desde el borde inferior
    width: 56, // Ancho del botón flotante
    height: 56, // Alto del botón flotante
    borderRadius: 28, // Mitad del ancho/alto para círculo perfecto
    backgroundColor: Colors.admin, // Fondo del botón flotante
    justifyContent: 'center', // Centra verticalmente el símbolo +
    alignItems: 'center', // Centra horizontalmente el símbolo +
    ...Shadow.lg,
  },
  fabText: { fontSize: 28, color: Colors.textOnPrimary, lineHeight: 30 }, // Tamaño del símbolo +; color blanco; altura de línea para centrado vertical
});
