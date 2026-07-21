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
  // Expansión y fondo del contenedor principal del Home
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    // Fondo del encabezado del Home
    backgroundColor: Colors.primary,
    // Relleno interno del encabezado
    padding: Spacing.lg,
    // Relleno superior del encabezado
    paddingTop: Spacing.xxl,
    // Relleno inferior del encabezado
    paddingBottom: Spacing.xl,
    // Centra horizontalmente los elementos del encabezado
    alignItems: 'center',
  },
  // Ancho, alto y margen inferior del logo
  logo: { width: 80, height: 80, marginBottom: Spacing.sm },
  // Tamaño y color del texto de bienvenida
  greeting: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
  // Tamaño, peso, color y margen del nombre de la app
  appName: { fontSize: 34, fontWeight: 'bold', color: Colors.textOnPrimary, marginTop: 2 },
  // Tamaño, color y margen del eslogan
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: Spacing.xs },
  // Relleno de cada sección de contenido
  section: { padding: Spacing.md, paddingTop: Spacing.lg },
  // Tamaño, peso, color y margen del título de sección
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  // Relleno inferior del scroll horizontal de exploración
  exploreScroll: { paddingBottom: Spacing.sm },
  optionCard: {
    // Fondo de la tarjeta de opción de exploración
    backgroundColor: Colors.surface,
    // Esquinas redondeadas de la tarjeta de exploración
    borderRadius: BorderRadius.xl,
    // Relleno interno de la tarjeta de exploración
    padding: Spacing.md,
    // Margen derecho entre tarjetas de exploración
    marginRight: Spacing.sm,
    // Ancho fijo de la tarjeta de exploración
    width: 200,
    // Sombra de la tarjeta de exploración
    ...Shadow.md,
  },
  optionIconWrap: {
    // Ancho del contenedor del ícono de opción
    width: 48,
    // Alto del contenedor del ícono de opción
    height: 48,
    // Esquinas redondeadas del contenedor del ícono
    borderRadius: 24,
    // Fondo semitransparente del contenedor del ícono
    backgroundColor: Colors.primary + '15',
    // Centra verticalmente el ícono
    justifyContent: 'center',
    // Centra horizontalmente el ícono
    alignItems: 'center',
    // Margen inferior del contenedor del ícono
    marginBottom: Spacing.sm,
  },
  // Tamaño del ícono de opción
  optionIcon: { fontSize: 24 },
  // Tamaño, peso, color y margen del título de opción
  optionTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  // Tamaño y color de la descripción de opción
  optionDesc: { fontSize: 12, color: Colors.textSecondary },
  // Espaciado y centrado del indicador de carga
  popularLoading: { padding: Spacing.xl, alignItems: 'center' },
  popularEmpty: {
    // Fondo del estado vacío de populares
    backgroundColor: Colors.surface,
    // Esquinas redondeadas del estado vacío
    borderRadius: BorderRadius.xl,
    // Relleno interno del estado vacío
    padding: Spacing.xl,
    // Centra horizontalmente el contenido del estado vacío
    alignItems: 'center',
    // Sombra del estado vacío
    ...Shadow.sm,
  },
  // Tamaño y margen del ícono de estado vacío
  popularEmptyIcon: { fontSize: 48, marginBottom: Spacing.sm },
  // Tamaño y color del texto de estado vacío
  popularEmptyText: { fontSize: 16, color: Colors.textSecondary },
  popularCard: {
    // Fondo de la tarjeta de lugar popular
    backgroundColor: Colors.surface,
    // Esquinas redondeadas de la tarjeta popular
    borderRadius: BorderRadius.xl,
    // Relleno interno de la tarjeta popular
    padding: Spacing.md,
    // Margen inferior entre tarjetas populares
    marginBottom: Spacing.sm,
    // Dirección horizontal para ícono y texto
    flexDirection: 'row',
    // Centra verticalmente el contenido
    alignItems: 'center',
    // Sombra de la tarjeta popular
    ...Shadow.sm,
  },
  // Expansión del contenedor de información popular
  popularInfo: { flex: 1 },
  // Tamaño, peso y color del nombre popular
  popularName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  // Tamaño, color, margen y capitalización del tipo popular
  popularTipo: { fontSize: 12, color: Colors.primary, marginTop: 2, textTransform: 'capitalize' },
  popularRating: {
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
  popularRatingIcon: { fontSize: 14, marginRight: 2 },
  // Tamaño, peso y color del texto de rating
  popularRatingText: { fontSize: 14, fontWeight: '600', color: Colors.rating },
  // Alto, bordes redondeados y sombra del contenedor del mapa
  mapContainer: { height: 250, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.md },
  // Expansión del mapa para llenar su contenedor
  map: { flex: 1 },
  marker: {
    // Ancho del marcador personalizado
    width: 36,
    // Alto del marcador personalizado
    height: 36,
    // Esquinas redondeadas del marcador (círculo)
    borderRadius: 18,
    // Centra verticalmente el ícono dentro del marcador
    justifyContent: 'center',
    // Centra horizontalmente el ícono dentro del marcador
    alignItems: 'center',
    // Ancho del borde del marcador
    borderWidth: 2,
    // Color del borde del marcador
    borderColor: '#FFFFFF',
  },
  // Tamaño del ícono dentro del marcador
  markerIcon: { fontSize: 16 },
  mapFilterRow: {
    // Dirección horizontal de los chips de filtro
    flexDirection: 'row',
    // Espaciado entre chips de filtro
    gap: Spacing.xs,
    // Margen inferior de la fila de filtros
    marginBottom: Spacing.sm,
  },
  mapFilterChip: {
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
  mapFilterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  // Tamaño y color del texto del chip de filtro
  mapFilterText: { fontSize: 13, color: Colors.textSecondary },
  // Color y peso del texto del chip de filtro activo
  mapFilterTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
});
