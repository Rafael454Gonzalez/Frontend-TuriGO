/**
 * ===========================================================
 * Archivo: AdminCategoriasScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de administración de categorías. Permite
 *   crear, editar y eliminar categorías de lugares.
 *
 * Responsabilidad:
 *   Gestionar el CRUD de categorías mediante el servicio
 *   adminApi.
 *
 * Ubicación en la aplicación:
 *   - AdminStack, accesible desde DashboardScreen.
 *
 * Funcionalidades:
 *   - Lista de categorías con nombre y tipo.
 *   - Formulario desplegable para crear/editar.
 *   - Editar categoría (precarga datos en formulario).
 *   - Eliminar categoría con confirmación (Alert).
 *
 * APIs que consume:
 *   - adminApi.getCategorias()
 *   - adminApi.createCategoria()
 *   - adminApi.updateCategoria()
 *   - adminApi.deleteCategoria()
 *
 * Componentes hijos que utiliza:
 *   - FlatList, TextInput, TouchableOpacity, Alert (RN).
 *
 * Estados que administra:
 *   - categorias, showForm, nombre, tipo, descripcion,
 *     editingId.
 *
 * Acciones del usuario:
 *   - Agregar nueva categoría.
 *   - Editar categoría existente.
 *   - Eliminar categoría.
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  Alert, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { adminApi } from '../../../services/api/adminApi';
import { Categoria } from '../../../types';
import { BibliotecaMultimedia } from '../../../types/biblioteca';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { useApariencia } from '../../../hooks/useApariencia';

export const AdminCategoriasScreen = () => {
  const { apariencia } = useApariencia();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecurso, setSelectedRecurso] = useState<BibliotecaMultimedia | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    loadCategorias();
  }, []);

  const loadCategorias = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCategorias();
      setCategorias(res.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!nombre) return;
    try {
      const payload: any = {
        nombre,
        tipo,
        descripcion,
        multimedia_id: selectedRecurso?.id || null,
      };
      if (editingId) {
        await adminApi.updateCategoria(editingId, payload);
      } else {
        await adminApi.createCategoria(payload);
      }
      resetForm();
      loadCategorias();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Eliminar', '¿Eliminar esta categoría?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await adminApi.deleteCategoria(id);
          loadCategorias();
        },
      },
    ]);
  };

  const handleEdit = (cat: Categoria) => {
    setNombre(cat.nombre);
    setTipo(cat.tipo || '');
    setDescripcion(cat.descripcion || '');
    setSelectedRecurso(cat.recurso_icono || null);
    setEditingId(cat.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setNombre('');
    setTipo('');
    setDescripcion('');
    setSelectedRecurso(null);
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(!showForm)}>
        <Text style={styles.addButtonText}>{showForm ? '✕ Cancelar' : '➕ Nueva Categoría'}</Text>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.form}>
          <TextInput style={styles.input} placeholder="Nombre *" value={nombre} onChangeText={setNombre} />
          <TextInput style={styles.input} placeholder="Tipo (zona, hotel, restaurante)" value={tipo} onChangeText={setTipo} />
          <TextInput style={styles.input} placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} multiline />

          <Text style={styles.label}>Icono:</Text>
          <TouchableOpacity style={styles.iconSelector} onPress={() => setShowPicker(true)}>
            <MediaPreview recurso={selectedRecurso} size={40} />
            <Text style={styles.iconSelectorText}>
              {selectedRecurso ? selectedRecurso.nombre : 'Seleccionar icono'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>{editingId ? 'Actualizar' : 'Crear Categoría'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={categorias}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.itemIconWrap}>
              <MediaPreview recurso={item.recurso_icono} size={24} />
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.nombre}</Text>
              <Text style={styles.itemMeta}>
                {item.tipo || 'Sin tipo'} · {item.subcategorias_count ?? 0} subcategorías · {item.lugares_count ?? 0} lugares
              </Text>
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionBtn}>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => {
          const emptyCfg = apariencia?.empty_states?.categorias_vacio || {};
          return (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>{emptyCfg.icono || '📁'}</Text>
              <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay categorías registradas'}</Text>
            </View>
          );
        }}
      />
      <ResourcePicker
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onSelect={(recurso) => {
          setSelectedRecurso(recurso);
          setShowPicker(false);
        }}
        selectedId={selectedRecurso?.id}
        tagFiltro="categoria"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  addButton: {
    backgroundColor: Colors.primary,
    margin: Spacing.md,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  addButtonText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
  form: {
    backgroundColor: Colors.surface,
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    ...Shadow.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    marginBottom: Spacing.sm,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: Colors.success,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  saveButtonText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
  item: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    margin: Spacing.xs,
    marginHorizontal: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    ...Shadow.sm,
  },
  itemIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  itemIcon: { fontSize: 20 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '500', color: Colors.text },
  itemMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  itemActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: 4 },
  editIcon: { fontSize: 18 },
  deleteIcon: { fontSize: 18 },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm },
  iconSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    marginBottom: Spacing.md,
  },
  iconSelectorText: { marginLeft: Spacing.sm, fontSize: 15, color: Colors.textSecondary },
});
