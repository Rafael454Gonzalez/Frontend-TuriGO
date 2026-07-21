import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { adminApi } from '../../../services/api/adminApi';
import { Comentario } from '../../../types';
import { useApariencia } from '../../../hooks/useApariencia';

export const AdminComentariosScreen = ({ navigation }: any) => {
  const { apariencia } = useApariencia();
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accionId, setAccionId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.getComentariosPendientes();
      setComentarios(res.data);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleAprobar = async (id: number) => {
    setAccionId(id);
    try {
      await adminApi.aprobarComentario(id);
      setComentarios((prev) => prev.filter((c) => c.id !== id));
    } catch {
      Alert.alert('Error', 'No se pudo aprobar el comentario');
    } finally {
      setAccionId(null);
    }
  };

  const handleRechazar = async (id: number) => {
    setAccionId(id);
    try {
      await adminApi.rechazarComentario(id);
      setComentarios((prev) => prev.filter((c) => c.id !== id));
    } catch {
      Alert.alert('Error', 'No se pudo rechazar el comentario');
    } finally {
      setAccionId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.admin} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerIcon}>💬</Text>
        <Text style={styles.headerTitle}>Comentarios Pendientes</Text>
        <Text style={styles.headerSub}>
          {comentarios.length} comentario{comentarios.length !== 1 ? 's' : ''} por revisar
        </Text>
      </View>

      <View style={styles.list}>
        {comentarios.length === 0 ? (
          (() => {
            const emptyCfg = apariencia?.empty_states?.comentarios_admin_vacio || {};
            return (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>{emptyCfg.icono || '✅'}</Text>
                <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay comentarios pendientes'}</Text>
              </View>
            );
          })()
        ) : (
          comentarios.map((c) => {
            const lugarNombre = (c as any).lugar?.nombre || `Lugar #${c.lugar_id}`;
            return (
              <View key={c.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.userInfo}>
                    <Text style={styles.userAvatar}>
                      {c.usuario?.nombres?.charAt(0).toUpperCase() || '?'}
                    </Text>
                    <View>
                      <Text style={styles.userName}>{c.usuario?.nombres || 'Anónimo'}</Text>
                      <Text style={styles.lugarName}>📍 {lugarNombre}</Text>
                    </View>
                  </View>
                  <View style={styles.ratingBadge}>
                    {Array.from({ length: c.rating }, (_, i) => (
                      <Text key={i} style={styles.miniStar}>★</Text>
                    ))}
                  </View>
                </View>
                <Text style={styles.comentario}>{c.comentario}</Text>
                <Text style={styles.date}>
                  {new Date(c.created_at).toLocaleDateString('es-EC', {
                    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </Text>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnApprove]}
                    onPress={() => handleAprobar(c.id)}
                    disabled={accionId === c.id}
                  >
                    {accionId === c.id ? (
                      <ActivityIndicator color={Colors.textOnPrimary} size="small" />
                    ) : (
                      <Text style={styles.btnText}>✅ Aprobar</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnReject]}
                    onPress={() => handleRechazar(c.id)}
                    disabled={accionId === c.id}
                  >
                    {accionId === c.id ? (
                      <ActivityIndicator color={Colors.textOnPrimary} size="small" />
                    ) : (
                      <Text style={styles.btnText}>❌ Rechazar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background }, // Ocupa toda la pantalla; fondo del contenedor principal
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }, // Centra el spinner; fondo de la pantalla de carga
  header: {
    backgroundColor: Colors.admin, // Fondo del encabezado de comentarios
    padding: Spacing.lg, // Relleno interno del encabezado
    paddingTop: Spacing.xl, // Relleno superior extra del encabezado
    alignItems: 'center', // Centra horizontalmente los hijos del encabezado
  },
  headerIcon: { fontSize: 40, marginBottom: Spacing.sm }, // Tamaño del icono del encabezado; margen inferior respecto al título
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.textOnPrimary }, // Tamaño del título; grosor negrita; color sobre fondo admin
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 }, // Tamaño del subtítulo con conteo; color blanco semitransparente; separación superior
  list: { padding: Spacing.md }, // Relleno interno de la lista de comentarios
  empty: { alignItems: 'center', padding: Spacing.xxl }, // Centra el contenido del estado vacío; relleno grande
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md }, // Tamaño del icono de vacío; margen inferior
  emptyText: { fontSize: 16, color: Colors.textSecondary }, // Tamaño del texto de vacío; color secundario
  card: {
    backgroundColor: Colors.surface, // Fondo de cada tarjeta de comentario
    borderRadius: BorderRadius.xl, // Esquinas redondeadas de la tarjeta
    padding: Spacing.md, // Relleno interno de la tarjeta
    marginBottom: Spacing.md, // Margen inferior entre tarjetas
    ...Shadow.md,
  },
  cardHeader: {
    flexDirection: 'row', // Distribuye info de usuario y rating en fila
    justifyContent: 'space-between', // Separa usuario a izquierda y estrellas a derecha
    alignItems: 'flex-start', // Alinea ambos al borde superior
    marginBottom: Spacing.sm, // Margen inferior respecto al cuerpo del comentario
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 }, // Fila con avatar y nombre de usuario; ocupa espacio disponible
  userAvatar: {
    width: 36, height: 36, borderRadius: 18, // Tamaño del círculo del avatar; mitad para círculo perfecto
    backgroundColor: Colors.primary, color: Colors.textOnPrimary, // Fondo primario; texto blanco para la inicial
    textAlign: 'center', lineHeight: 36, fontSize: 16, fontWeight: '600', // Centra la inicial; altura de línea igual al alto; tamaño y grosor
    marginRight: Spacing.sm, overflow: 'hidden', // Separación derecha; oculta contenido que sobresalga
  },
  userName: { fontSize: 15, fontWeight: '600', color: Colors.text }, // Tamaño del nombre del usuario; grosor seminegrita; color principal
  lugarName: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 }, // Tamaño del nombre del lugar; color secundario; separación superior
  ratingBadge: { flexDirection: 'row' }, // Fila para las estrellas de calificación
  miniStar: { fontSize: 16, color: Colors.rating, marginLeft: 1 }, // Tamaño de cada estrella; color de calificación; separación izquierda entre estrellas
  comentario: { fontSize: 14, color: Colors.text, lineHeight: 20, marginBottom: Spacing.sm }, // Tamaño del texto del comentario; color principal; altura de línea para legibilidad; margen inferior
  date: { fontSize: 11, color: Colors.textLight, marginBottom: Spacing.sm }, // Tamaño de la fecha; color claro; margen inferior
  actions: { flexDirection: 'row', gap: Spacing.sm }, // Distribuye botones aprobar/rechazar en fila; espacio entre ellos
  btn: {
    flex: 1, // Cada botón ocupa la mitad del ancho disponible
    borderRadius: BorderRadius.md, // Esquinas redondeadas del botón
    paddingVertical: Spacing.sm + 2, // Relleno vertical del botón
    alignItems: 'center', // Centra el texto horizontalmente
  },
  btnApprove: { backgroundColor: Colors.success }, // Fondo verde del botón aprobar
  btnReject: { backgroundColor: Colors.error }, // Fondo rojo del botón rechazar
  btnText: { color: Colors.textOnPrimary, fontSize: 14, fontWeight: '600' }, // Color del texto del botón; tamaño; grosor seminegrita
});
