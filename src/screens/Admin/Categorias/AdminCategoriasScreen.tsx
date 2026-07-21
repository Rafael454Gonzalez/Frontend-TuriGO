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
  container: { flex: 1, backgroundColor: Colors.background }, // Ocupa toda la pantalla; fondo del contenedor principal
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' }, // Centra el spinner de carga en pantalla
  addButton: {
    backgroundColor: Colors.primary, // Fondo del botón "Nueva Categoría"
    margin: Spacing.md, // Margen exterior del botón
    padding: Spacing.sm + 4, // Relleno interno del botón
    borderRadius: BorderRadius.lg, // Esquinas redondeadas del botón
    alignItems: 'center', // Centra el texto horizontalmente
  },
  addButtonText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' }, // Color del texto del botón; tamaño; grosor seminegrita
  form: {
    backgroundColor: Colors.surface, // Fondo del formulario desplegable
    margin: Spacing.md, // Margen exterior del formulario
    padding: Spacing.md, // Relleno interno del formulario
    borderRadius: BorderRadius.lg, // Esquinas redondeadas del formulario
    ...Shadow.sm,
  },
  input: {
    borderWidth: 1, // Grosor del borde del campo de texto
    borderColor: Colors.border, // Color del borde del campo
    borderRadius: BorderRadius.md, // Esquinas redondeadas del campo
    padding: Spacing.sm + 4, // Relleno interno del campo
    marginBottom: Spacing.sm, // Margen inferior entre campos
    fontSize: 16, // Tamaño del texto dentro del campo
  },
  saveButton: {
    backgroundColor: Colors.success, // Fondo verde del botón guardar
    padding: Spacing.sm + 4, // Relleno interno del botón guardar
    borderRadius: BorderRadius.md, // Esquinas redondeadas del botón guardar
    alignItems: 'center', // Centra el texto del botón
  },
  saveButtonText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' }, // Color del texto del botón guardar; tamaño; grosor seminegrita
  item: {
    flexDirection: 'row', // Distribuye icono, información y acciones en fila
    backgroundColor: Colors.surface, // Fondo de cada ítem de categoría
    margin: Spacing.xs, // Margen exterior reducido
    marginHorizontal: Spacing.md, // Margen horizontal estándar
    padding: Spacing.md, // Relleno interno del ítem
    borderRadius: BorderRadius.md, // Esquinas redondeadas del ítem
    alignItems: 'center', // Centra verticalmente los hijos
    ...Shadow.sm,
  },
  itemIconWrap: {
    width: 40, // Ancho del círculo del icono
    height: 40, // Alto del círculo del icono
    borderRadius: 20, // Mitad del ancho/alto para círculo perfecto
    backgroundColor: Colors.background, // Fondo del círculo del icono
    justifyContent: 'center', // Centra verticalmente el icono
    alignItems: 'center', // Centra horizontalmente el icono
    marginRight: Spacing.md, // Margen derecho para separar del texto
  },
  itemIcon: { fontSize: 20 }, // Tamaño del icono de categoría
  itemInfo: { flex: 1 }, // Ocupa el espacio restante para nombre y metadatos
  itemName: { fontSize: 16, fontWeight: '500', color: Colors.text }, // Tamaño del nombre de la categoría; grosor medio; color principal
  itemMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 }, // Tamaño del texto de metadatos; color secundario; separación superior
  itemActions: { flexDirection: 'row', gap: Spacing.sm }, // Distribuye botones de acción en fila; espacio entre ellos
  actionBtn: { padding: 4 }, // Relleno interno mínimo del botón de acción
  editIcon: { fontSize: 18 }, // Tamaño del icono de editar
  deleteIcon: { fontSize: 18 }, // Tamaño del icono de eliminar
  empty: { alignItems: 'center', padding: Spacing.xxl }, // Centra el contenido del estado vacío; relleno grande
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md }, // Tamaño del icono de vacío; margen inferior
  emptyText: { fontSize: 16, color: Colors.textSecondary }, // Tamaño del texto de vacío; color secundario
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm }, // Tamaño de la etiqueta del formulario; grosor medio; color secundario; margen inferior
  iconSelector: {
    flexDirection: 'row', // Distribuye previsualización y texto en fila
    alignItems: 'center', // Centra verticalmente el contenido
    borderWidth: 1, // Grosor del borde del selector
    borderColor: Colors.border, // Color del borde del selector
    borderRadius: BorderRadius.md, // Esquinas redondeadas del selector
    padding: Spacing.sm + 4, // Relleno interno del selector
    marginBottom: Spacing.md, // Margen inferior del selector
  },
  iconSelectorText: { marginLeft: Spacing.sm, fontSize: 15, color: Colors.textSecondary }, // Separación izquierda del texto; tamaño; color secundario
});
