/**
 * ===========================================================
 * Archivo: LugarListScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla genérica de listado de lugares por tipo
 *   (zonas, hoteles, restaurantes). Incluye búsqueda
 *   por texto y filtro por subcategoría.
 *
 * Responsabilidad:
 *   Renderizar una lista de lugares con funcionalidad
 *   de filtrado y búsqueda.
 *
 * Ubicación en la aplicación:
 *   - Utilizada por ZonasScreen, HotelesScreen y
 *     RestaurantesScreen como componente interno.
 *   - Anidada dentro del HomeStack.
 *
 * Props:
 *   - tipo: string con el tipo de lugar (zonas/hoteles/restaurantes)
 *   - titulo: string para mostrar en EmptyState
 *   - navigation: objeto de navegación
 *
 * Funcionalidades:
 *   - Lista plana con PlaceCard.
 *   - Búsqueda por texto en tiempo real.
 *   - Filtro por subcategorías (chips horizontales).
 *   - Pull-to-refresh.
 *   - Estado vacío con EmptyState.
 *
 * APIs que consume:
 *   - turismoApi.getLugaresPorTipo()
 *   - turismoApi.getCategorias()
 *
 * Componentes hijos que utiliza:
 *   - PlaceCard, EmptyState.
 *
 * Estados que administra:
 *   - lugares, subcategorias, selectedSubcat, search, refreshing.
 *
 * Acciones del usuario:
 *   - Buscar por texto.
 *   - Filtrar por subcategoría.
 *   - Tocar un lugar para ver detalle.
 *   - Pull-to-refresh.
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, FlatList, TouchableOpacity, Text, TextInput,
  RefreshControl, StyleSheet,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { PlaceCard } from '../../components/cards/PlaceCard';
import { EmptyState } from '../../components/common/EmptyState';
import { Lugar, Subcategoria } from '../../types';
import { turismoApi } from '../../services/api/turismoApi';
import { useApariencia } from '../../hooks/useApariencia';

interface Props {
  tipo: string;
  titulo: string;
  navigation: any;
}

export const LugarListScreen = ({ tipo, titulo, navigation }: Props) => {
  const { apariencia } = useApariencia();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  const [selectedSubcat, setSelectedSubcat] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [lugaresRes, catsRes] = await Promise.all([
        turismoApi.getLugaresPorTipo(tipo),
        turismoApi.getCategorias(tipo),
      ]);
      setLugares(lugaresRes.data);
      const subcats = catsRes.data.flatMap((c) => c.subcategorias || []);
      setSubcategorias(subcats);
    } catch {
    }
  };

  const filterBySubcategoria = async (subcatId: number | null) => {
    setSelectedSubcat(subcatId);
    try {
      const res = await turismoApi.getLugaresPorTipo(tipo, {
        subcategoria_id: subcatId || undefined,
        search: search || undefined,
      });
      setLugares(res.data);
    } catch {
    }
  };

  const handleSearch = async (text: string) => {
    setSearch(text);
    try {
      const res = await turismoApi.getLugaresPorTipo(tipo, {
        search: text || undefined,
        subcategoria_id: selectedSubcat || undefined,
      });
      setLugares(res.data);
    } catch {
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar..."
        value={search}
        onChangeText={handleSearch}
      />

      {subcategorias.length > 0 && (
        <View style={styles.chipsContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ id: null, nombre: 'Todas' } as any, ...subcategorias]}
            keyExtractor={(item) => (item.id || 'all').toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.chip,
                  selectedSubcat === item.id && styles.chipActive,
                ]}
                onPress={() => filterBySubcategoria(item.id)}
              >
                <Text style={[styles.chipText, selectedSubcat === item.id && styles.chipTextActive]}>
                  {item.nombre}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <FlatList
        data={lugares}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PlaceCard
            lugar={item}
            onPress={(lugar) => navigation.navigate('LugarDetalle', { id: lugar.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon={apariencia?.empty_states?.resultados_vacio?.icono || '📍'} title={apariencia?.empty_states?.resultados_vacio?.titulo || `Sin ${titulo}`} message={apariencia?.empty_states?.resultados_vacio?.descripcion || `No hay ${titulo.toLowerCase()} registrados`} />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Contenedor principal que ocupa todo el espacio disponible con fondo de la app
  container: { flex: 1, backgroundColor: Colors.background },
  // Campo de búsqueda con márgenes, fondo de superficie, bordes redondeados, relleno, tamaño de fuente, borde y sombra
  searchInput: {
    margin: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm + 4,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  // Contenedor de los chips de filtro con margen inferior
  chipsContainer: { marginBottom: Spacing.sm },
  // Chip individual de filtro con relleno, bordes redondeados, fondo, margen izquierdo y borde
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    marginLeft: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  // Chip activo con fondo y borde del color primario
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  // Texto del chip inactivo
  chipText: { fontSize: 14, color: Colors.textSecondary },
  // Texto del chip activo con color sobre primario
  chipTextActive: { color: Colors.textOnPrimary },
  // Espaciado inferior de la lista para evitar que el último elemento quede pegado al borde
  list: { paddingBottom: Spacing.lg },
});
