/**
 * ===========================================================
 * Archivo: HomeScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla principal de la aplicación. Muestra el clima,
 *   opciones de exploración (zonas, hoteles, restaurantes),
 *   categorías horizontales y lugares populares.
 *
 * Responsabilidad:
 *   Ser el punto de entrada del usuario autenticado,
 *   ofreciendo acceso rápido a las secciones principales.
 *
 * Ubicación en la aplicación:
 *   - Primer tab del MainNavigator (Inicio).
 *   - Primer stack: HomeMain, con subrutas Zonas, Hoteles,
 *     Restaurantes.
 *
 * Funcionalidades:
 *   - Mostrar tarjeta del clima (WeatherCard).
 *   - Grilla de opciones de exploración (3 cards).
 *   - Scroll horizontal de categorías.
 *   - Sección "Lugares Populares" (placeholder).
 *   - Pull-to-refresh para recargar datos.
 *
 * APIs que consume:
 *   - turismoApi.getClima()
 *   - turismoApi.getCategorias()
 *
 * Componentes hijos que utiliza:
 *   - WeatherCard
 *   - ScrollView, TouchableOpacity, RefreshControl (RN).
 *
 * Estados que administra:
 *   - clima, categorias, refreshing.
 *
 * Acciones del usuario:
 *   - Tocar una opción de exploración para navegar.
 *   - Hacer pull-to-refresh para actualizar datos.
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator, Image,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { WeatherCard } from '../../components/cards/WeatherCard';
import { turismoApi } from '../../services/api/turismoApi';
import { ClimaInfo, Lugar } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useApariencia } from '../../hooks/useApariencia';
import { getAbsoluteUrl } from '../../utils/urlUtils';
import { DEFAULT_LAT, DEFAULT_LNG } from '../../config/api';
import { useBiblioteca } from '../../hooks/useBiblioteca';
import { getRecursoValor } from '../../utils/multimediaUtils';

export const HomeScreen = ({ navigation }: any) => {
  const { isAuthenticated } = useAuth();
  const { getColor, getBranding, apariencia } = useApariencia();
  const { getByTag } = useBiblioteca();
  const logoUrl = getAbsoluteUrl(getBranding('logo_principal')?.url);
  const [clima, setClima] = useState<ClimaInfo | null>(null);
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTipo, setSelectedTipo] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [climaData, zonasRes, hotelesRes, restRes] = await Promise.all([
        turismoApi.getClima(DEFAULT_LAT, DEFAULT_LNG),
        turismoApi.getLugaresPorTipo('zonas'),
        turismoApi.getLugaresPorTipo('hoteles'),
        turismoApi.getLugaresPorTipo('restaurantes'),
      ]);
      setClima(climaData);
      setLugares([...zonasRes.data, ...hotelesRes.data, ...restRes.data]);
    } catch {
    } finally {
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const TIPO_FALLBACK: Record<string, string> = {
    zona: '🗺️',
    hotel: '🏨',
    restaurante: '🍽️',
  };

  const getTipoIcon = (tipo: string): string => {
    const markers = getByTag('marker');
    const recurso = markers.find(r => r.tags?.includes(tipo));
    return getRecursoValor(recurso, TIPO_FALLBACK[tipo] || '📍');
  };

  const exploreOptions = [
    { key: 'zonas', title: 'Zonas Turísticas', icon: getBranding('icon_marker', '🗺️'), desc: 'Explora zonas turísticas', tipo: 'zonas' },
    { key: 'hoteles', title: 'Hoteles', icon: getBranding('icon_hotel', '🏨'), desc: 'Encuentra hospedaje', tipo: 'hoteles' },
    { key: 'restaurantes', title: 'Restaurantes', icon: getBranding('icon_restaurante', '🍽️'), desc: 'Descubre la gastronomía local', tipo: 'restaurantes' },
  ];

  const filteredLugares = selectedTipo
    ? lugares.filter((l) => l.tipo === selectedTipo)
    : lugares;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Image
          source={logoUrl ? { uri: logoUrl } : require('../../../assets/logo_turigo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.greeting}>Bienvenido a</Text>
        <Text style={styles.appName}>{getBranding('nombre_app', 'TuriGo')}</Text>
        <Text style={styles.subtitle}>{getBranding('slogan', 'Descubre los mejores destinos turísticos')}</Text>
      </View>

      {clima && !clima.error && (
        <WeatherCard
          temperatura={clima.temperatura}
          descripcion={clima.descripcion}
          humedad={clima.humedad}
          viento={clima.viento}
          icono={clima.icono}
        />
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explorar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.exploreScroll}>
          {exploreOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={styles.optionCard}
              onPress={() => navigation.navigate(option.tipo === 'zonas' ? 'Zonas' : option.tipo === 'hoteles' ? 'Hoteles' : 'Restaurantes')}
            >
              <View style={styles.optionIconWrap}>
                <Text style={styles.optionIcon}>{option.icon}</Text>
              </View>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionDesc}>{option.desc}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{getBranding('icon_marker', '🗺️')} Mapa</Text>
        <View style={styles.mapFilterRow}>
          <TouchableOpacity
            style={[styles.mapFilterChip, !selectedTipo && styles.mapFilterChipActive]}
            onPress={() => setSelectedTipo(null)}
          >
            <Text style={[styles.mapFilterText, !selectedTipo && styles.mapFilterTextActive]}>Todos</Text>
          </TouchableOpacity>
          {(['zona', 'hotel', 'restaurante'] as const).map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[styles.mapFilterChip, selectedTipo === tipo && styles.mapFilterChipActive]}
              onPress={() => setSelectedTipo(tipo)}
            >
              <Text style={[styles.mapFilterText, selectedTipo === tipo && styles.mapFilterTextActive]}>
                {tipo === 'zona' ? 'Zonas' : tipo === 'hotel' ? 'Hoteles' : 'Rest.'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: DEFAULT_LAT,
              longitude: DEFAULT_LNG,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }}
            showsUserLocation
            showsMyLocationButton
          >
            {filteredLugares.map((lugar) => {
              const markerColor = lugar.tipo === 'zona' ? '#4CAF50' : lugar.tipo === 'hotel' ? '#2196F3' : '#FF9800';
              const markerIcon = getTipoIcon(lugar.tipo);
              return (
                <Marker
                  key={lugar.id}
                  coordinate={{ latitude: lugar.lat, longitude: lugar.lng }}
                  onPress={() => navigation.navigate('LugarDetalle', { id: lugar.id })}
                >
                  <View style={[styles.marker, { backgroundColor: markerColor }]}>
                    <Text style={styles.markerIcon}>{markerIcon}</Text>
                  </View>
                </Marker>
              );
            })}
          </MapView>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  logo: { width: 80, height: 80, marginBottom: Spacing.sm },
  greeting: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
  appName: { fontSize: 34, fontWeight: 'bold', color: Colors.textOnPrimary, marginTop: 2 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: Spacing.xs },
  section: { padding: Spacing.md, paddingTop: Spacing.lg },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  exploreScroll: { paddingBottom: Spacing.sm },
  optionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginRight: Spacing.sm,
    width: 200,
    ...Shadow.md,
  },
  optionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  optionIcon: { fontSize: 24 },
  optionTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  optionDesc: { fontSize: 12, color: Colors.textSecondary },
  popularLoading: { padding: Spacing.xl, alignItems: 'center' },
  popularEmpty: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.sm,
  },
  popularEmptyIcon: { fontSize: 48, marginBottom: Spacing.sm },
  popularEmptyText: { fontSize: 16, color: Colors.textSecondary },
  popularCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadow.sm,
  },
  popularInfo: { flex: 1 },
  popularName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  popularTipo: { fontSize: 12, color: Colors.primary, marginTop: 2, textTransform: 'capitalize' },
  popularRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  popularRatingIcon: { fontSize: 14, marginRight: 2 },
  popularRatingText: { fontSize: 14, fontWeight: '600', color: Colors.rating },
  mapContainer: { height: 250, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.md },
  map: { flex: 1 },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  markerIcon: { fontSize: 16 },
  mapFilterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  mapFilterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mapFilterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  mapFilterText: { fontSize: 13, color: Colors.textSecondary },
  mapFilterTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
});
