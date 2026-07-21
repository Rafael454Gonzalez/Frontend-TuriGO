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
  container: {
    // Ocupa todo el espacio vertical disponible
    flex: 1,
    // Color de fondo de la pantalla de historial
    backgroundColor: Colors.background,
  },
  centerContent: {
    // Ocupa todo el espacio disponible
    flex: 1,
    // Centra verticalmente el contenido
    justifyContent: 'center',
    // Centra horizontalmente el contenido
    alignItems: 'center',
    // Espaciado grande alrededor del contenido centrado
    padding: Spacing.xxl,
  },
  list: {
    // Espaciado interno de la lista
    padding: Spacing.md,
  },
  card: {
    // Color de fondo de cada tarjeta de versión
    backgroundColor: Colors.surface,
    // Bordes redondeados de la tarjeta
    borderRadius: BorderRadius.lg,
    // Espaciado interno de la tarjeta
    padding: Spacing.md,
    // Margen inferior entre tarjetas
    marginBottom: Spacing.md,
    // Sombra suave de la tarjeta
    ...Shadow.sm,
  },
  cardHeader: {
    // Muestra versión y fecha en fila horizontal
    flexDirection: 'row',
    // Empuja la fecha al extremo derecho
    justifyContent: 'space-between',
    // Centra verticalmente versión y fecha
    alignItems: 'center',
    // Margen inferior para separar del contenido
    marginBottom: Spacing.xs,
  },
  versionText: {
    // Tamaño destacado del número de versión
    fontSize: 16,
    // Grosor negrita para el número de versión
    fontWeight: '700',
    // Color admin para resaltar la versión
    color: Colors.admin,
  },
  dateText: {
    // Tamaño pequeño de la fecha
    fontSize: 12,
    // Color claro para la fecha
    color: Colors.textLight,
  },
  changedBy: {
    // Tamaño pequeño del autor del cambio
    fontSize: 12,
    // Color secundario para el responsable
    color: Colors.textSecondary,
    // Margen inferior para separar del detalle
    marginBottom: Spacing.sm,
  },
  valueRow: {
    // Muestra valor anterior y nuevo en fila horizontal
    flexDirection: 'row',
    // Centra verticalmente los valores y la flecha
    alignItems: 'center',
    // Espacio entre los valores y la flecha
    gap: Spacing.sm,
    // Margen inferior para separar del botón restaurar
    marginBottom: Spacing.md,
  },
  valueBox: {
    // Cada caja de valor ocupa la mitad del espacio
    flex: 1,
    // Color de fondo de la caja de valor
    backgroundColor: Colors.background,
    // Bordes redondeados de la caja de valor
    borderRadius: BorderRadius.md,
    // Espaciado interno de la caja de valor
    padding: Spacing.sm,
  },
  valueLabel: {
    // Tamaño muy pequeño de la etiqueta del valor
    fontSize: 11,
    // Color claro para la etiqueta "Valor anterior/nuevo"
    color: Colors.textLight,
    // Margen inferior para separar etiqueta del contenido
    marginBottom: 2,
    // Convierte la etiqueta a mayúsculas
    textTransform: 'uppercase',
  },
  valueText: {
    // Tamaño del texto del valor JSON
    fontSize: 13,
    // Color del contenido del valor
    color: Colors.text,
    // Fuente monoespaciada para mostrar JSON
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  arrow: {
    // Tamaño de la flecha entre valor anterior y nuevo
    fontSize: 18,
    // Color claro de la flecha de transición
    color: Colors.textLight,
  },
  restoreBtn: {
    // Fondo naranja semitransparente del botón restaurar
    backgroundColor: Colors.warning + '30',
    // Espaciado interno del botón restaurar
    padding: Spacing.sm,
    // Bordes redondeados del botón restaurar
    borderRadius: BorderRadius.md,
    // Centra el texto del botón
    alignItems: 'center',
  },
  restoreBtnText: {
    // Tamaño del texto del botón restaurar
    fontSize: 14,
    // Color del texto del botón restaurar
    color: Colors.secondaryDark,
    // Grosor seminegrita del texto restaurar
    fontWeight: '600',
  },
  emptyIcon: {
    // Tamaño grande del icono de estado vacío
    fontSize: 48,
    // Margen inferior para separar icono del texto
    marginBottom: Spacing.md,
  },
  emptyText: {
    // Tamaño del mensaje de historial vacío
    fontSize: 16,
    // Color del texto cuando no hay historial
    color: Colors.textSecondary,
  },
});
