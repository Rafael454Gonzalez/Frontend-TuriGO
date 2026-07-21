import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Image, Dimensions, Linking, Platform, Modal,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { Lugar, Comentario } from '../../types';
import { turismoApi } from '../../services/api/turismoApi';
import { favoritosApi } from '../../services/api/favoritosApi';
import { useAuth } from '../../context/AuthContext';
import { useApariencia } from '../../hooks/useApariencia';
import { EmptyState } from '../../components/common/EmptyState';
import { getAbsoluteUrl } from '../../utils/urlUtils';

const { width } = Dimensions.get('window');
const RATING_OPTIONS = [1, 2, 3, 4, 5];

const TIPO_ICON: Record<string, string> = {
  zona: '🗺️',
  hotel: '🏨',
  restaurante: '🍽️',
};

const TIPO_COLOR: Record<string, string> = {
  zona: '#4CAF50',
  hotel: '#2196F3',
  restaurante: '#FF9800',
};

export const PlaceDetailScreen = ({ route, navigation }: any) => {
  const { id } = route.params;
  const { isAuthenticated } = useAuth();
  const { getColor, getBranding, apariencia } = useApariencia();

  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [esFavorito, setEsFavorito] = useState(false);
  const [loading, setLoading] = useState(true);
  const [comentarioText, setComentarioText] = useState('');
  const [comentarioRating, setComentarioRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const [routeLoading, setRouteLoading] = useState(false);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const detalleRes = await turismoApi.getLugarDetalle(id);
      const lugar = detalleRes.data;
      setLugar(lugar);
      setComentarios(lugar.comentarios || []);
      setEsFavorito(lugar.es_favorito || false);
    } catch {
      Alert.alert('Error', 'No se pudo cargar el lugar');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
    navigation.setOptions({ title: 'Cargando...' });
  }, []);

  useEffect(() => {
    if (lugar) navigation.setOptions({ title: lugar.nombre });
  }, [lugar]);

  const handleToggleFavorito = async () => {
    if (!isAuthenticated) {
      Alert.alert('Inicia sesión', 'Debes iniciar sesión para guardar favoritos');
      return;
    }
    try {
      const res = await favoritosApi.toggleFavorito(id);
      setEsFavorito(res.data.favorito);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar favorito');
    }
  };

  const handleAgregarComentario = async () => {
    if (!comentarioText.trim()) {
      Alert.alert('Error', 'Escribe un comentario');
      return;
    }
    setSubmitting(true);
    try {
      const res = await turismoApi.agregarComentario(id, {
        comentario: comentarioText.trim(),
        rating: comentarioRating,
      });
      setComentarios((prev) => [...prev, res.data]);
      setComentarioText('');
      setComentarioRating(5);
      Alert.alert('Enviado', 'Comentario pendiente de aprobación');
    } catch {
      Alert.alert('Error', 'No se pudo agregar el comentario');
    } finally {
      setSubmitting(false);
    }
  };

  const haversineDist = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const interpolateLine = (lat1: number, lng1: number, lat2: number, lng2: number, steps = 50) => {
    const pts: { latitude: number; longitude: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push({
        latitude: lat1 + (lat2 - lat1) * t,
        longitude: lng1 + (lng2 - lng1) * t,
      });
    }
    return pts;
  };

  const handleGetDirections = async () => {
    if (!lugar) return;
    try {
      setRouteLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Necesitamos acceso a tu ubicación');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const origin = { lat: loc.coords.latitude, lng: loc.coords.longitude };
      setUserLoc(origin);

      try {
        const res = await turismoApi.getRuta(origin, { lat: lugar.lat, lng: lugar.lng });
        if (res.success && res.data?.coordinates?.length) {
          const coords = res.data.coordinates.map(
            ([lng, lat]: [number, number]) => ({ latitude: lat, longitude: lng })
          );
          setRouteCoords(coords);
          const distKm = (res.data.distance / 1000).toFixed(1);
          const durMin = Math.round(res.data.duration / 60);
          setRouteInfo({
            distance: `${distKm} km`,
            duration: durMin > 60 ? `${Math.floor(durMin / 60)}h ${durMin % 60}min` : `${durMin} min`,
          });
          setShowRoute(true);
          return;
        }
      } catch {}

      const dist = haversineDist(origin.lat, origin.lng, lugar.lat, lugar.lng);
      const line = interpolateLine(origin.lat, origin.lng, lugar.lat, lugar.lng);
      setRouteCoords(line);
      setRouteInfo({
        distance: `${dist.toFixed(1)} km (línea recta)`,
        duration: `${Math.round(dist / 40 * 60)} min aprox.`,
      });
      setShowRoute(true);
    } catch (e: any) {
      Alert.alert('Error', 'No se pudo acceder a tu ubicación');
    } finally {
      setRouteLoading(false);
    }
  };

  const handleOpenMaps = () => {
    if (!lugar) return;
    const url = Platform.select({
      ios: `maps://app?daddr=${lugar.lat},${lugar.lng}&dirflg=d`,
      android: `https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lng}&travelmode=driving`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lng}&travelmode=driving`,
    });
    url && Linking.openURL(url);
  };

  const handleCloseRoute = () => {
    setShowRoute(false);
    setRouteCoords([]);
    setRouteInfo(null);
    setUserLoc(null);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!lugar) {
    const notFoundCfg = apariencia?.empty_states?.resultados_vacio || {};
    return <EmptyState icon={notFoundCfg.icono || getBranding('icon_place_not_found', '📍')} title={notFoundCfg.titulo || 'Lugar no encontrado'} message={notFoundCfg.descripcion} />;
  }

  const fotoUrl = lugar.recurso_portada?.url || (lugar.fotos && lugar.fotos[0]) || null;
  const fallbackImg = { uri: getAbsoluteUrl('/SinImagen.avif') };
  const tipoColor = TIPO_COLOR[lugar.tipo] || Colors.primary;

  return (
    <>
    <ScrollView style={styles.container} bounces={false}>
      <View style={styles.heroSection}>
        <Image
          source={fotoUrl ? { uri: getAbsoluteUrl(fotoUrl) } : fallbackImg}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={styles.heroGradient}
          locations={[0.3, 1]}
        />
        <View style={styles.heroContent}>
          <View style={[styles.tipoBadge, { backgroundColor: tipoColor }]}>
            <Text style={styles.tipoBadgeText}>{TIPO_ICON[lugar.tipo] || '📍'} {lugar.tipo}</Text>
          </View>
          <Text style={styles.heroTitle}>{lugar.nombre}</Text>
          <View style={styles.heroMeta}>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingStar}>{getBranding('icon_rating', '⭐')}</Text>
              <Text style={styles.ratingText}>{lugar.rating_promedio.toFixed(1)}</Text>
            </View>
            {lugar.subcategoria && (
              <Text style={styles.heroSubcat}>{lugar.subcategoria.nombre}</Text>
            )}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.favFab} onPress={handleToggleFavorito}>
        <Text style={styles.favFabIcon}>{esFavorito ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>

      <View style={styles.body}>
        {lugar.descripcion && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Descripción</Text>
            <Text style={styles.descripcion}>{lugar.descripcion}</Text>
          </View>
        )}

        <View style={styles.infoGrid}>
          {lugar.direccion && (
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#E8F5E9' }]}>
                <Text style={styles.infoIcon}>{getBranding('icon_direccion', '📍')}</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Dirección</Text>
                <Text style={styles.infoValue}>{lugar.direccion}</Text>
              </View>
            </View>
          )}
          {lugar.telefono && (
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#E3F2FD' }]}>
                <Text style={styles.infoIcon}>{getBranding('icon_telefono', '📞')}</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Teléfono</Text>
                <Text style={styles.infoValue}>{lugar.telefono}</Text>
              </View>
            </View>
          )}
          {lugar.horario && (
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#FFF3E0' }]}>
                <Text style={styles.infoIcon}>{getBranding('icon_horario', '🕐')}</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Horario</Text>
                <Text style={styles.infoValue}>{lugar.horario}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.mapHeader}>
            <Text style={styles.cardTitle}>Ubicación</Text>
            <TouchableOpacity onPress={() => setMapExpanded(true)} style={styles.mapExpandBtn}>
              <Text style={styles.mapExpandBtnText}>⛶ Pantalla completa</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: lugar.lat,
                longitude: lugar.lng,
                latitudeDelta: showRoute ? 0.05 : 0.01,
                longitudeDelta: showRoute ? 0.05 : 0.01,
              }}
              scrollEnabled={showRoute}
              zoomEnabled={showRoute}
            >
              <Marker
                coordinate={{ latitude: lugar.lat, longitude: lugar.lng }}
                title={lugar.nombre}
              >
                <View style={[styles.mapMarker, { backgroundColor: tipoColor }]}>
                  <Text style={styles.mapMarkerIcon}>{TIPO_ICON[lugar.tipo] || '📍'}</Text>
                </View>
              </Marker>
              {showRoute && userLoc && (
                <Marker
                  coordinate={{ latitude: userLoc.lat, longitude: userLoc.lng }}
                  title="Tu ubicación"
                  pinColor="#2196F3"
                />
              )}
              {routeCoords.length > 0 && (
                <Polyline
                  coordinates={routeCoords}
                  strokeColor={Colors.primary}
                  strokeWidth={4}
                />
              )}
            </MapView>
            {!showRoute && (
              <View style={styles.mapCoordBadge}>
                <Text style={styles.mapCoordText}>{lugar.lat.toFixed(4)}, {lugar.lng.toFixed(4)}</Text>
              </View>
            )}
          </View>
          {showRoute && routeInfo && (
            <View style={styles.routeInfoBar}>
              <Text style={styles.routeInfoText}>🚗 {routeInfo.distance} · {routeInfo.duration}</Text>
              <TouchableOpacity onPress={handleOpenMaps} style={styles.routeMapsBtn}>
                <Text style={styles.routeMapsBtnText}>Maps</Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.routeActions}>
            {showRoute ? (
              <TouchableOpacity style={styles.routeBtnSecondary} onPress={handleCloseRoute}>
                <Text style={styles.routeBtnSecondaryText}>✕ Cerrar ruta</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.routeBtn, routeLoading && styles.routeBtnDisabled]}
                onPress={handleGetDirections}
                disabled={routeLoading}
              >
                {routeLoading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={styles.routeBtnText}>🚗 Cómo llegar</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comentarios ({comentarios.length})</Text>

          {isAuthenticated && (
            <View style={styles.commentForm}>
              <View style={styles.commentRatingRow}>
                <Text style={styles.ratingLabel}>Tu calificación</Text>
                <View style={styles.starsRow}>
                  {RATING_OPTIONS.map((r) => (
                    <TouchableOpacity key={r} onPress={() => setComentarioRating(r)} style={styles.starBtn}>
                      <Text style={[styles.star, r <= comentarioRating && styles.starActive]}>★</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <TextInput
                style={styles.commentInput}
                placeholder="Escribe un comentario..."
                placeholderTextColor={Colors.textLight}
                value={comentarioText}
                onChangeText={setComentarioText}
                multiline
                numberOfLines={3}
              />
              <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                onPress={handleAgregarComentario}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Enviar comentario</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {comentarios.length === 0 ? (
            <EmptyState
              icon={apariencia?.empty_states?.comentarios_vacio?.icono || getBranding('icon_comentarios', '💬')}
              title={apariencia?.empty_states?.comentarios_vacio?.titulo || 'Sin comentarios'}
              message={apariencia?.empty_states?.comentarios_vacio?.descripcion || 'Sé el primero en comentar'}
            />
          ) : (
            comentarios.map((c) => (
              <View key={c.id} style={styles.commentCard}>
                <View style={styles.commentHeader}>
                  <View style={styles.commentUser}>
                    <View style={[styles.commentAvatar, { backgroundColor: tipoColor + '30' }]}>
                      <Text style={[styles.commentAvatarText, { color: tipoColor }]}>
                        {c.usuario?.nombres?.charAt(0).toUpperCase() || '?'}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.commentName}>{c.usuario?.nombres || 'Anónimo'}</Text>
                      <Text style={styles.commentDate}>
                        {new Date(c.created_at).toLocaleDateString('es-EC', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.commentStars}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Text key={i} style={[styles.miniStar, i < c.rating && styles.miniStarActive]}>★</Text>
                    ))}
                  </View>
                </View>
                <Text style={styles.commentText}>{c.comentario}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>

    <Modal visible={mapExpanded} animationType="slide" statusBarTranslucent>
      <View style={styles.fullscreenMap}>
        <View style={styles.fullscreenMapHeader}>
          <Text style={styles.fullscreenMapTitle}>{lugar?.nombre}</Text>
          <TouchableOpacity onPress={() => setMapExpanded(false)} style={styles.fullscreenMapClose}>
            <Text style={styles.fullscreenMapCloseText}>✕ Cerrar</Text>
          </TouchableOpacity>
        </View>
        <MapView
          style={styles.fullscreenMapInner}
          initialRegion={{
            latitude: lugar?.lat ?? 0,
            longitude: lugar?.lng ?? 0,
            latitudeDelta: showRoute ? 0.05 : 0.01,
            longitudeDelta: showRoute ? 0.05 : 0.01,
          }}
          scrollEnabled
          zoomEnabled
        >
          {lugar && (
            <Marker
              coordinate={{ latitude: lugar.lat, longitude: lugar.lng }}
              title={lugar.nombre}
            >
              <View style={[styles.mapMarker, { backgroundColor: TIPO_COLOR[lugar.tipo] || Colors.primary }]}>
                <Text style={styles.mapMarkerIcon}>{TIPO_ICON[lugar.tipo] || '📍'}</Text>
              </View>
            </Marker>
          )}
          {showRoute && userLoc && (
            <Marker
              coordinate={{ latitude: userLoc.lat, longitude: userLoc.lng }}
              title="Tu ubicación"
              pinColor="#2196F3"
            />
          )}
          {routeCoords.length > 0 && (
            <Polyline
              coordinates={routeCoords}
              strokeColor={Colors.primary}
              strokeWidth={5}
            />
          )}
        </MapView>
        {showRoute && routeInfo && (
          <View style={styles.fullscreenRouteInfo}>
            <Text style={styles.fullscreenRouteInfoText}>🚗 {routeInfo.distance} · {routeInfo.duration}</Text>
            <TouchableOpacity onPress={handleOpenMaps} style={styles.routeMapsBtn}>
              <Text style={styles.routeMapsBtnText}>Maps</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  // Ocupa todo el espacio disponible y color de fondo general
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  // Contenedor centrado con fondo de la app para el spinner de carga
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },

  // Ancho completo, altura fija y posicionamiento relativo para la sección hero
  heroSection: { width, height: 340, position: 'relative' },
  // Imagen de portada con ancho completo y posición absoluta
  heroImage: { width, height: 340, position: 'absolute' },
  // Degradado sobre la imagen con ancho completo y posición absoluta
  heroGradient: { width, height: 340, position: 'absolute' },
  // Contenido posicionado al fondo sobre el degradado con márgenes laterales
  heroContent: { position: 'absolute', bottom: Spacing.lg, left: Spacing.md, right: Spacing.md },
  // Badge del tipo de lugar con autoajuste, relleno horizontal y vertical, bordes redondeados y margen inferior
  tipoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.sm,
  },
  // Texto del badge: color blanco, tamaño pequeño, peso seminegrita y capitalizado
  tipoBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  // Título principal: tamaño grande, peso extranegrita, blanco con sombra de texto
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#FFF', marginBottom: Spacing.sm, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  // Contenedor en fila para alinear rating y subcategoría
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  // Badge de rating con fondo semitransparente, relleno y bordes redondeados
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  // Icono de estrella del rating con tamaño y margen derecho
  ratingStar: { fontSize: 14, marginRight: 4 },
  // Texto numérico del rating: tamaño, peso negrita y color blanco
  ratingText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
  // Texto de la subcategoría con tamaño, color semitransparente y peso medio
  heroSubcat: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },

  // Botón flotante de favoritos: posicionado absoluto arriba a la derecha, circular y semitransparente
  favFab: {
    position: 'absolute', top: 50, right: Spacing.md,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center', alignItems: 'center',
    ...Shadow.md,
  },
  // Icono dentro del botón de favoritos
  favFabIcon: { fontSize: 22 },

  // Cuerpo con relleno lateral y margen inferior extra
  body: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  // Tarjeta con fondo blanco, bordes redondeados, relleno y sombra ligera
  card: {
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  // Título de sección con tamaño 18, negrita, color principal y margen inferior
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  // Texto de descripción con tamaño, color secundario y altura de línea para legibilidad
  descripcion: { fontSize: 15, color: Colors.textSecondary, lineHeight: 24 },

  // Grid de información con separación entre elementos
  infoGrid: { gap: Spacing.sm, marginBottom: Spacing.md },
  // Tarjeta informativa en fila con fondo blanco y sombra
  infoCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  // Envoltorio circular del icono informativo con margen derecho
  infoIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
    marginRight: Spacing.md,
  },
  // Emoji del icono informativo
  infoIcon: { fontSize: 20 },
  // Contenedor flexible para el texto de la información
  infoContent: { flex: 1 },
  // Etiqueta del campo: tamaño pequeño, mayúscula, espaciado entre letras y color claro
  infoLabel: { fontSize: 12, color: Colors.textLight, marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  // Valor del campo: tamaño mediano, color principal y peso medio
  infoValue: { fontSize: 15, color: Colors.text, fontWeight: '500' },

  // Cabecera del mapa con título y botón en fila, separados y alineados
  mapHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: Spacing.md,
  },
  // Botón para expandir el mapa a pantalla completa
  mapExpandBtn: {
    backgroundColor: Colors.primary + '15', borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2,
  },
  // Texto del botón de expandir mapa
  mapExpandBtnText: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  // Mapa en pantalla completa con fondo negro
  fullscreenMap: {
    flex: 1, backgroundColor: '#000',
  },
  // Barra superior del mapa en pantalla completa
  fullscreenMapHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.primary,
  },
  // Título en la cabecera del mapa completo
  fullscreenMapTitle: { fontSize: 18, fontWeight: '700', color: '#FFF', flex: 1 },
  // Botón para cerrar el mapa de pantalla completa
  fullscreenMapClose: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2,
  },
  // Texto del botón cerrar en mapa completo
  fullscreenMapCloseText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  // Contenedor interno del mapa en pantalla completa que ocupa el espacio restante
  fullscreenMapInner: { flex: 1 },
  // Barra inferior de información de ruta en mapa completo
  fullscreenRouteInfo: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: '#FFF',
    borderTopWidth: 1, borderTopColor: '#E0E0E0',
  },
  // Texto de información de ruta en mapa completo
  fullscreenRouteInfoText: { fontSize: 15, fontWeight: '600', color: Colors.primary, flex: 1 },
  // Contenedor del mapa con bordes redondeados, altura fija y sombra
  mapContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    height: 220,
    borderWidth: 3,
    borderColor: '#FFF',
    ...Shadow.lg,
  },
  // Mapa interno que ocupa todo el espacio del contenedor
  map: { flex: 1 },
  // Marcador personalizado circular con borde blanco y sombra
  mapMarker: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#FFF',
    ...Shadow.sm,
  },
  // Emoji dentro del marcador del mapa
  mapMarkerIcon: { fontSize: 18 },
  // Badge con coordenadas posicionado en la esquina inferior izquierda del mapa
  mapCoordBadge: {
    position: 'absolute', bottom: Spacing.sm, left: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  // Texto de coordenadas en el badge
  mapCoordText: { fontSize: 11, color: '#FFF', fontWeight: '500' },

  // Barra de información de la ruta con fondo azul claro
  routeInfoBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#E3F2FD', borderRadius: BorderRadius.md,
    padding: Spacing.sm, marginTop: Spacing.sm,
  },
  // Texto de distancia y duración de la ruta
  routeInfoText: { fontSize: 14, fontWeight: '600', color: Colors.primary, flex: 1 },
  // Botón para abrir en Google Maps/Apple Maps
  routeMapsBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2,
    marginLeft: Spacing.sm,
  },
  // Texto del botón Maps
  routeMapsBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  // Contenedor de las acciones de ruta con margen superior
  routeActions: { marginTop: Spacing.sm },
  // Botón principal "Cómo llegar" con fondo primario
  routeBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2, alignItems: 'center',
  },
  // Botón deshabilitado con opacidad reducida
  routeBtnDisabled: { opacity: 0.6 },
  // Texto del botón principal de ruta
  routeBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  // Botón secundario para cerrar ruta con borde
  routeBtnSecondary: {
    backgroundColor: '#FFF', borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  // Texto del botón secundario de ruta
  routeBtnSecondaryText: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },

  // Formulario de comentario con fondo claro y borde sutil
  commentForm: {
    backgroundColor: '#FAFAFA', borderRadius: BorderRadius.md,
    padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: '#EEE',
  },
  // Fila de selección de estrellas con margen inferior
  commentRatingRow: { marginBottom: Spacing.sm },
  // Etiqueta "Tu calificación"
  ratingLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  // Contenedor horizontal de las estrellas de calificación
  starsRow: { flexDirection: 'row', gap: 4 },
  // Botón individual de estrella con relleno mínimo
  starBtn: { padding: 2 },
  // Estrella inactiva con color gris claro
  star: { fontSize: 26, color: '#DDD' },
  // Estrella activa con color ámbar
  starActive: { color: '#FFB300' },
  // Campo de texto del comentario con borde, relleno y altura mínima
  commentInput: {
    borderWidth: 1, borderColor: '#E0E0E0',
    borderRadius: BorderRadius.md, padding: Spacing.sm,
    fontSize: 14, color: Colors.text, marginBottom: Spacing.sm,
    minHeight: 60, textAlignVertical: 'top', backgroundColor: '#FFF',
  },
  // Botón de enviar comentario con fondo primario
  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2, alignItems: 'center',
  },
  // Botón de enviar deshabilitado
  submitBtnDisabled: { opacity: 0.6 },
  // Texto del botón de enviar comentario
  submitBtnText: { color: '#e4e4e4', fontSize: 15, fontWeight: '600' },

  // Tarjeta individual de comentario con fondo blanco y borde sutil
  commentCard: {
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: '#F0F0F0',
  },
  // Cabecera del comentario con usuario a la izquierda y estrellas a la derecha
  commentHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing.sm,
  },
  // Contenedor en fila del avatar y nombre del usuario
  commentUser: { flexDirection: 'row', alignItems: 'center' },
  // Avatar circular del usuario con su inicial
  commentAvatar: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    marginRight: Spacing.sm,
  },
  // Texto de la inicial dentro del avatar
  commentAvatarText: { fontSize: 16, fontWeight: '700' },
  // Nombre del usuario que comentó
  commentName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  // Fecha del comentario en tamaño pequeño y color claro
  commentDate: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  // Contenedor de las mini estrellas del rating
  commentStars: { flexDirection: 'row', gap: 1 },
  // Mini estrella inactiva del rating
  miniStar: { fontSize: 13, color: '#DDD' },
  // Mini estrella activa coloreada
  miniStarActive: { color: '#FFB300' },
  // Cuerpo del texto del comentario
  commentText: { fontSize: 14, color: Colors.text, lineHeight: 20 },
});
