import React, { useEffect, useState } from 'react';
import {
  View, Text, Modal, FlatList, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, Alert, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { bibliotecaApi } from '../../services/api/bibliotecaApi';
import { BibliotecaMultimedia } from '../../types/biblioteca';
import { MediaPreview } from './MediaPreview';

interface ResourcePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (recurso: BibliotecaMultimedia) => void;
  selectedId?: number | null;
  tipoFiltro?: string;
  tagFiltro?: string;
}

export const ResourcePicker = ({
  visible, onClose, onSelect, selectedId, tipoFiltro, tagFiltro,
}: ResourcePickerProps) => {
  const [recursos, setRecursos] = useState<BibliotecaMultimedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (visible) {
      loadRecursos();
    }
  }, [visible, tipoFiltro, tagFiltro]);

  const loadRecursos = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (tipoFiltro) params.tipo = tipoFiltro;
      if (tagFiltro) params.tag = tagFiltro;
      const res = await bibliotecaApi.getPublicos(params);
      setRecursos(res.data || []);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los recursos');
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso requerido', 'Se necesita acceso a la galería para subir imágenes');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const formData = new FormData();
      const filename = asset.fileName || 'upload.jpg';
      const uri = Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri;

      formData.append('file', {
        uri,
        type: asset.mimeType || 'image/jpeg',
        name: filename,
      } as any);
      formData.append('nombre', filename.split('.')[0]);
      formData.append('tipo', 'imagen');

      const res = await bibliotecaApi.upload(formData);
      if (res.data) {
        onSelect(res.data);
        loadRecursos();
      }
    } catch {
      Alert.alert('Error', 'No se pudo subir la imagen');
    }
  };

  const filtered = search
    ? recursos.filter((r) => r.nombre.toLowerCase().includes(search.toLowerCase()))
    : recursos;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Seleccionar Recurso</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Buscar recurso..."
            placeholderTextColor={Colors.textLight}
            value={search}
            onChangeText={setSearch}
          />

          {loading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.id.toString()}
              numColumns={3}
              contentContainerStyle={styles.grid}
              renderItem={({ item }) => {
                const isSelected = item.id === selectedId;
                return (
                  <TouchableOpacity
                    style={[styles.gridItem, isSelected && styles.gridItemSelected]}
                    onPress={() => onSelect(item)}
                  >
                    <MediaPreview recurso={item} size={48} />
                    <Text style={styles.gridItemName} numberOfLines={1}>
                      {item.nombre}
                    </Text>
                    {isSelected && <Text style={styles.checkMark}>✓</Text>}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.centerContent}>
                  <Text style={styles.emptyText}>No se encontraron recursos</Text>
                </View>
              }
            />
          )}

          <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
            <Text style={styles.uploadBtnText}>📷 Subir imagen</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '80%',
    paddingBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  title: { fontSize: 18, fontWeight: '600', color: Colors.text },
  closeBtn: { fontSize: 22, color: Colors.textSecondary, padding: Spacing.xs },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    margin: Spacing.md,
    fontSize: 15,
    color: Colors.text,
  },
  centerContent: {
    padding: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    padding: Spacing.sm,
  },
  gridItem: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.sm,
    margin: Spacing.xs,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: Colors.background,
    maxWidth: '31%',
  },
  gridItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '20',
  },
  gridItemName: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  checkMark: {
    position: 'absolute',
    top: 4,
    right: 4,
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  uploadBtn: {
    backgroundColor: Colors.secondary,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  uploadBtnText: {
    color: Colors.textOnPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
