import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Image, Dimensions,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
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
  const tipoColor = TIPO_COLOR[lugar.tipo] || Colors.primary;

  return (
    <ScrollView style={styles.container} bounces={false}>
      {fotoUrl ? (
        <View style={styles.heroSection}>
          <Image source={{ uri: getAbsoluteUrl(fotoUrl) }} style={styles.heroImage} resizeMode="cover" />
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
      ) : (
        <View style={styles.heroSectionSolid}>
          <View style={[styles.heroIconWrap, { backgroundColor: tipoColor + '20' }]}>
            <Text style={styles.heroIcon}>{TIPO_ICON[lugar.tipo] || '📍'}</Text>
          </View>
          <Text style={styles.heroTitleSolid}>{lugar.nombre}</Text>
          <View style={[styles.tipoBadge, { backgroundColor: tipoColor }]}>
            <Text style={styles.tipoBadgeText}>{lugar.tipo}</Text>
          </View>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingStar}>{getBranding('icon_rating', '⭐')}</Text>
            <Text style={styles.ratingTextSolid}>{lugar.rating_promedio.toFixed(1)}</Text>
          </View>
        </View>
      )}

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
          <Text style={styles.cardTitle}>Ubicación</Text>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: lugar.lat,
                longitude: lugar.lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              scrollEnabled={false}
            >
              <Marker
                coordinate={{ latitude: lugar.lat, longitude: lugar.lng }}
                title={lugar.nombre}
              >
                <View style={[styles.mapMarker, { backgroundColor: tipoColor }]}>
                  <Text style={styles.mapMarkerIcon}>{TIPO_ICON[lugar.tipo] || '📍'}</Text>
                </View>
              </Marker>
            </MapView>
            <View style={styles.mapCoordBadge}>
              <Text style={styles.mapCoordText}>{lugar.lat.toFixed(4)}, {lugar.lng.toFixed(4)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comentarios ({comentarios.length})</Text>

          {isAuthenticated && (
            <View style={styles.commentForm}>
              <View style={styles.ratingRow}>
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
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },

  heroSection: { width, height: 340, position: 'relative' },
  heroImage: { width, height: 340, position: 'absolute' },
  heroGradient: { width, height: 340, position: 'absolute' },
  heroContent: { position: 'absolute', bottom: Spacing.lg, left: Spacing.md, right: Spacing.md },
  tipoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.sm,
  },
  tipoBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  heroTitle: { fontSize: 28, fontWeight: '800', color: '#FFF', marginBottom: Spacing.sm, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  ratingStar: { fontSize: 14, marginRight: 4 },
  ratingText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
  heroSubcat: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },

  heroSectionSolid: {
    width, height: 260,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  heroIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroIcon: { fontSize: 36 },
  heroTitleSolid: { fontSize: 26, fontWeight: '800', color: '#FFF', textAlign: 'center', marginBottom: Spacing.sm },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm },
  ratingTextSolid: { fontSize: 16, fontWeight: '700', color: '#FFF' },

  favFab: {
    position: 'absolute', top: 50, right: Spacing.md,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center', alignItems: 'center',
    ...Shadow.md,
  },
  favFabIcon: { fontSize: 22 },

  body: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  card: {
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  descripcion: { fontSize: 15, color: Colors.textSecondary, lineHeight: 24 },

  infoGrid: { gap: Spacing.sm, marginBottom: Spacing.md },
  infoCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  infoIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
    marginRight: Spacing.md,
  },
  infoIcon: { fontSize: 20 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: Colors.textLight, marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, color: Colors.text, fontWeight: '500' },

  mapContainer: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    height: 220,
    borderWidth: 3,
    borderColor: '#FFF',
    ...Shadow.lg,
  },
  map: { flex: 1 },
  mapMarker: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#FFF',
    ...Shadow.sm,
  },
  mapMarkerIcon: { fontSize: 18 },
  mapCoordBadge: {
    position: 'absolute', bottom: Spacing.sm, left: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  mapCoordText: { fontSize: 11, color: '#FFF', fontWeight: '500' },

  commentForm: {
    backgroundColor: '#FAFAFA', borderRadius: BorderRadius.md,
    padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: '#EEE',
  },
  ratingRow: { marginBottom: Spacing.sm },
  ratingLabel: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  starsRow: { flexDirection: 'row', gap: 4 },
  starBtn: { padding: 2 },
  star: { fontSize: 26, color: '#DDD' },
  starActive: { color: '#FFB300' },
  commentInput: {
    borderWidth: 1, borderColor: '#E0E0E0',
    borderRadius: BorderRadius.md, padding: Spacing.sm,
    fontSize: 14, color: Colors.text, marginBottom: Spacing.sm,
    minHeight: 60, textAlignVertical: 'top', backgroundColor: '#FFF',
  },
  submitBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2, alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },

  commentCard: {
    backgroundColor: '#FFF', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: '#F0F0F0',
  },
  commentHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing.sm,
  },
  commentUser: { flexDirection: 'row', alignItems: 'center' },
  commentAvatar: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    marginRight: Spacing.sm,
  },
  commentAvatarText: { fontSize: 16, fontWeight: '700' },
  commentName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  commentDate: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  commentStars: { flexDirection: 'row', gap: 1 },
  miniStar: { fontSize: 13, color: '#DDD' },
  miniStarActive: { color: '#FFB300' },
  commentText: { fontSize: 14, color: Colors.text, lineHeight: 20 },
});
