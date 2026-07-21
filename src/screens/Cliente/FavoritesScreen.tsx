/**
 * ===========================================================
 * Archivo: FavoritesScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de favoritos del usuario. Muestra una lista
 *   de lugares marcados como favoritos.
 *
 * Responsabilidad:
 *   Gestionar la visualización de favoritos, requiriendo
 *   autenticación. Muestra RequireLogin si no hay sesión
 *   o EmptyState si la lista está vacía.
 *
 * Ubicación en la aplicación:
 *   - Tercer tab del MainNavigator (Favoritos).
 *   - Stack con FavoritesMain como única pantalla.
 *
 * Funcionalidades:
 *   - Lista plana de PlaceCard.
 *   - Pull-to-refresh para recargar.
 *   - Redirección al login si no autenticado.
 *   - Estado vacío con EmptyState.
 *
 * APIs que consume:
 *   - favoritosApi.getFavoritos()
 *
 * Componentes hijos que utiliza:
 *   - PlaceCard, EmptyState, RequireLogin.
 *
 * Estados que administra:
 *   - lugares, refreshing.
 *
 * Acciones del usuario:
 *   - Tocar un lugar para ver detalle.
 *   - Pull-to-refresh.
 * ===========================================================
 */
import React, { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import { PlaceCard } from '../../components/cards/PlaceCard';
import { EmptyState } from '../../components/common/EmptyState';
import { RequireLogin } from '../../components/common/RequireLogin';
import { Lugar } from '../../types';
import { favoritosApi } from '../../services/api/favoritosApi';
import { useAuth } from '../../context/AuthContext';
import { useApariencia } from '../../hooks/useApariencia';

export const FavoritesScreen = ({ navigation }: any) => {
  const { isAuthenticated } = useAuth();
  const { getColor, getBranding, apariencia } = useApariencia();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) loadFavorites();
    }, [isAuthenticated])
  );

  const loadFavorites = async () => {
    try {
      const response = await favoritosApi.getFavoritos();
      setLugares(response.data);
    } catch {
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  if (!isAuthenticated) {
    return <RequireLogin onLoginPress={() => navigation.navigate('Login')} />;
  }

  if (lugares.length === 0) {
    const emptyCfg = apariencia?.empty_states?.favoritos_vacio || {};
    const handleAction = () => {
      if (!emptyCfg.accion) return;
      if (emptyCfg.accion.startsWith('navigate:')) {
        const target = emptyCfg.accion.replace('navigate:', '');
        navigation.navigate(target);
      }
    };
    return (
      <EmptyState
        icon={emptyCfg.icono || getBranding('icon_favorites_empty', '❤️')}
        title={emptyCfg.titulo || 'Sin favoritos'}
        message={emptyCfg.descripcion || 'Agrega lugares a tus favoritos para verlos aquí'}
        actionLabel={emptyCfg.boton}
        onAction={emptyCfg.boton ? handleAction : undefined}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={lugares}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PlaceCard lugar={item} onPress={(lugar) => navigation.navigate('LugarDetalle', { id: lugar.id })} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // Expansión y fondo del contenedor principal de Favoritos
  container: { flex: 1, backgroundColor: Colors.background },
  // Relleno vertical de la lista de favoritos
  list: { paddingVertical: Spacing.sm },
});
