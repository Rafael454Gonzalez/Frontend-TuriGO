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
  container: { flex: 1, backgroundColor: Colors.background }, // Ocupa toda la pantalla; fondo del contenedor principal
  addButton: {
    backgroundColor: Colors.primary, // Fondo del botón "Nueva Subcategoría"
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
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm }, // Tamaño de la etiqueta del formulario; grosor medio; color secundario; margen inferior
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md }, // Distribuye opciones de categoría en fila; permite múltiples filas; espacio entre chips; margen inferior
  catOption: {
    paddingHorizontal: Spacing.md, // Relleno horizontal del chip de categoría
    paddingVertical: Spacing.sm, // Relleno vertical del chip
    borderRadius: BorderRadius.round, // Esquinas totalmente redondeadas (píldora)
    borderWidth: 1, // Grosor del borde del chip
    borderColor: Colors.border, // Color del borde del chip
  },
  catOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary }, // Fondo del chip seleccionado; borde del chip seleccionado
  catOptionText: { fontSize: 14, color: Colors.textSecondary }, // Tamaño del texto del chip; color secundario
  catOptionTextActive: { color: Colors.textOnPrimary }, // Color del texto del chip seleccionado (blanco sobre primary)
  saveButton: {
    backgroundColor: Colors.success, // Fondo verde del botón guardar
    padding: Spacing.sm + 4, // Relleno interno del botón guardar
    borderRadius: BorderRadius.md, // Esquinas redondeadas del botón guardar
    alignItems: 'center', // Centra el texto del botón
  },
  saveButtonText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' }, // Color del texto del botón guardar; tamaño; grosor seminegrita
  item: {
    flexDirection: 'row', // Distribuye icono, información y eliminar en fila
    backgroundColor: Colors.surface, // Fondo de cada ítem de subcategoría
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
  itemInfo: { flex: 1 }, // Ocupa el espacio restante para nombre y categoría padre
  itemName: { fontSize: 16, fontWeight: '500', color: Colors.text }, // Tamaño del nombre de la subcategoría; grosor medio; color principal
  itemCat: { fontSize: 12, color: Colors.primary, marginTop: 2 }, // Tamaño del nombre de la categoría padre; color primario; separación superior
  deleteIcon: { fontSize: 20 }, // Tamaño del icono de eliminar
  empty: { alignItems: 'center', padding: Spacing.xxl }, // Centra el contenido del estado vacío; relleno grande
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md }, // Tamaño del icono de vacío; margen inferior
  emptyText: { fontSize: 16, color: Colors.textSecondary }, // Tamaño del texto de vacío; color secundario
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
