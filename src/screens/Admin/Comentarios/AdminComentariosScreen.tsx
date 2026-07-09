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
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.admin,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  headerIcon: { fontSize: 40, marginBottom: Spacing.sm },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.textOnPrimary },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  list: { padding: Spacing.md },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  userAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, color: Colors.textOnPrimary,
    textAlign: 'center', lineHeight: 36, fontSize: 16, fontWeight: '600',
    marginRight: Spacing.sm, overflow: 'hidden',
  },
  userName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  lugarName: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  ratingBadge: { flexDirection: 'row' },
  miniStar: { fontSize: 16, color: Colors.rating, marginLeft: 1 },
  comentario: { fontSize: 14, color: Colors.text, lineHeight: 20, marginBottom: Spacing.sm },
  date: { fontSize: 11, color: Colors.textLight, marginBottom: Spacing.sm },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  btn: {
    flex: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
  },
  btnApprove: { backgroundColor: Colors.success },
  btnReject: { backgroundColor: Colors.error },
  btnText: { color: Colors.textOnPrimary, fontSize: 14, fontWeight: '600' },
});
