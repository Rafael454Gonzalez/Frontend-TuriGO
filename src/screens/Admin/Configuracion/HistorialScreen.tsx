import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  Alert, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { configuracionApi } from '../../../services/api/configuracionApi';
import { useApariencia } from '../../../hooks/useApariencia';

interface VersionEntry {
  id: number;
  version: number;
  valor_anterior: any;
  valor_nuevo: any;
  cambiado_por?: string;
  created_at: string;
}

export const HistorialScreen = ({ route }: any) => {
  const { apariencia } = useApariencia();
  const configId: number = route.params?.configId;
  const [versions, setVersions] = useState<VersionEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistorial();
  }, [configId]);

  const loadHistorial = async () => {
    setLoading(true);
    try {
      const res = await configuracionApi.getHistorial(configId);
      setVersions(res.data || []);
    } catch {
      Alert.alert('Error', 'No se pudo cargar el historial');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = (version: VersionEntry) => {
    Alert.alert(
      'Restaurar versión',
      `¿Restaurar la versión #${version.version}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            try {
              await configuracionApi.restaurar(configId);
              Alert.alert('Éxito', 'Versión restaurada correctamente');
              loadHistorial();
            } catch {
              Alert.alert('Error', 'No se pudo restaurar la versión');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.admin} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={versions}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.versionText}>v{item.version}</Text>
              <Text style={styles.dateText}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>

            {item.cambiado_por && (
              <Text style={styles.changedBy}>Por: {item.cambiado_por}</Text>
            )}

            <View style={styles.valueRow}>
              <View style={styles.valueBox}>
                <Text style={styles.valueLabel}>Valor anterior</Text>
                <Text style={styles.valueText} numberOfLines={3}>
                  {JSON.stringify(item.valor_anterior) || '—'}
                </Text>
              </View>
              <Text style={styles.arrow}>→</Text>
              <View style={styles.valueBox}>
                <Text style={styles.valueLabel}>Valor nuevo</Text>
                <Text style={styles.valueText} numberOfLines={3}>
                  {JSON.stringify(item.valor_nuevo) || '—'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.restoreBtn}
              onPress={() => handleRestore(item)}
            >
              <Text style={styles.restoreBtnText}>Restaurar</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={() => {
          const emptyCfg = apariencia?.empty_states?.historial_vacio || {};
          return (
            <View style={styles.centerContent}>
              <Text style={styles.emptyIcon}>{emptyCfg.icono || '📜'}</Text>
              <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay historial de versiones'}</Text>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xxl },
  list: { padding: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  versionText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.admin,
  },
  dateText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  changedBy: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  valueBox: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  valueLabel: {
    fontSize: 11,
    color: Colors.textLight,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  valueText: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  arrow: { fontSize: 18, color: Colors.textLight },
  restoreBtn: {
    backgroundColor: Colors.warning + '30',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  restoreBtnText: { fontSize: 14, color: Colors.secondaryDark, fontWeight: '600' },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
