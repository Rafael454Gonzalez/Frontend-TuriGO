/**
 * ===========================================================
 * Archivo: AdminSubcategoriasScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de administración de subcategorías. Permite
 *   crear y eliminar subcategorías asociadas a una
 *   categoría.
 *
 * Responsabilidad:
 *   Gestionar el CRUD de subcategorías mediante adminApi.
 *
 * Ubicación en la aplicación:
 *   - AdminStack, accesible desde DashboardScreen.
 *
 * Funcionalidades:
 *   - Lista de subcategorías con nombre y categoría padre.
 *   - Formulario desplegable con selector de categoría.
 *   - Eliminar subcategoría con confirmación (Alert).
 *
 * APIs que consume:
 *   - adminApi.getSubcategorias()
 *   - adminApi.getCategorias()
 *   - adminApi.createSubcategoria()
 *   - adminApi.deleteSubcategoria()
 *
 * Componentes hijos que utiliza:
 *   - FlatList, TextInput, TouchableOpacity, Alert (RN).
 *
 * Estados que administra:
 *   - subcategorias, categorias, showForm, nombre,
 *     categoriaId.
 *
 * Acciones del usuario:
 *   - Agregar nueva subcategoría.
 *   - Eliminar subcategoría.
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  Alert, StyleSheet,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { adminApi } from '../../../services/api/adminApi';
import { Categoria, Subcategoria } from '../../../types';
import { BibliotecaMultimedia } from '../../../types/biblioteca';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { useApariencia } from '../../../hooks/useApariencia';

export const AdminSubcategoriasScreen = () => {
  const { apariencia } = useApariencia();
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [selectedRecurso, setSelectedRecurso] = useState<BibliotecaMultimedia | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [subRes, catRes] = await Promise.all([
        adminApi.getSubcategorias(),
        adminApi.getCategorias(),
      ]);
      setSubcategorias(subRes.data);
      setCategorias(catRes.data);
    } catch {
    }
  };

  const handleSave = async () => {
    if (!nombre || !categoriaId) return;
    try {
      await adminApi.createSubcategoria({
        nombre,
        categoria_id: categoriaId,
        multimedia_id: selectedRecurso?.id || null,
      });
      resetForm();
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Eliminar', '¿Eliminar esta subcategoría?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await adminApi.deleteSubcategoria(id);
        loadData();
      }},
    ]);
  };

  const resetForm = () => {
    setNombre('');
    setCategoriaId(null);
    setSelectedRecurso(null);
    setShowForm(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(!showForm)}>
        <Text style={styles.addButtonText}>{showForm ? 'Cancelar' : '➕ Nueva Subcategoría'}</Text>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.form}>
          <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} />
          <Text style={styles.label}>Categoría:</Text>
          <View style={styles.catPicker}>
            {categorias.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catOption, categoriaId === cat.id && styles.catOptionActive]}
                onPress={() => setCategoriaId(cat.id)}
              >
                <Text style={[styles.catOptionText, categoriaId === cat.id && styles.catOptionTextActive]}>
                  {cat.nombre}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Icono:</Text>
          <TouchableOpacity style={styles.iconSelector} onPress={() => setShowPicker(true)}>
            <MediaPreview recurso={selectedRecurso} size={40} />
            <Text style={styles.iconSelectorText}>
              {selectedRecurso ? selectedRecurso.nombre : 'Seleccionar icono'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Crear</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={subcategorias}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={() => {
          const emptyCfg = apariencia?.empty_states?.subcategorias_vacio || {};
          return (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>{emptyCfg.icono || '📂'}</Text>
              <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay subcategorías registradas'}</Text>
            </View>
          );
        }}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.itemIconWrap}>
              <MediaPreview recurso={item.recurso_icono} size={24} />
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.nombre}</Text>
              <Text style={styles.itemCat}>{item.categoria?.nombre || 'Sin categoría'}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.deleteIcon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        )}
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
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm },
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  catOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catOptionText: { fontSize: 14, color: Colors.textSecondary },
  catOptionTextActive: { color: Colors.textOnPrimary },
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
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '500', color: Colors.text },
  itemCat: { fontSize: 12, color: Colors.primary, marginTop: 2 },
  deleteIcon: { fontSize: 20 },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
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
