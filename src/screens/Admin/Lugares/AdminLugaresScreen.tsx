/**
 * ===========================================================
 * Archivo: AdminLugaresScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de administración de lugares. Permite crear,
 *   editar y eliminar lugares turísticos (zonas, hoteles,
 *   restaurantes).
 *
 * Responsabilidad:
 *   Gestionar el CRUD de lugares mediante adminApi.
 *
 * Ubicación en la aplicación:
 *   - AdminStack, accesible desde DashboardScreen.
 *
 * Funcionalidades:
 *   - Lista de lugares con nombre, tipo y coordenadas.
 *   - Formulario desplegable con campos: nombre,
 *     descripción, tipo (selector), latitud, longitud,
 *     categoría (selector).
 *   - Editor de coordenadas (lat/lng).
 *   - Eliminar lugar con confirmación (Alert).
 *
 * APIs que consume:
 *   - adminApi.getLugares()
 *   - adminApi.getCategorias()
 *   - adminApi.createLugar()
 *   - adminApi.updateLugar()
 *   - adminApi.deleteLugar()
 *
 * Componentes hijos que utiliza:
 *   - FlatList, TextInput, TouchableOpacity, Alert (RN).
 *
 * Estados que administra:
 *   - lugares, categorias, showForm, nombre, descripcion,
 *     tipo, lat, lng, categoriaId, editingId.
 *
 * Acciones del usuario:
 *   - Agregar nuevo lugar.
 *   - Eliminar lugar.
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  Alert, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { adminApi } from '../../../services/api/adminApi';
import { Lugar, Categoria } from '../../../types';
import { BibliotecaMultimedia } from '../../../types/biblioteca';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { useApariencia } from '../../../hooks/useApariencia';

export const AdminLugaresScreen = () => {
  const { apariencia } = useApariencia();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [horario, setHorario] = useState('');
  const [tipo, setTipo] = useState<'zona' | 'hotel' | 'restaurante'>('zona');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [subcategoriaId, setSubcategoriaId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecurso, setSelectedRecurso] = useState<BibliotecaMultimedia | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [lugRes, catRes] = await Promise.all([
        adminApi.getLugares(),
        adminApi.getCategorias(),
      ]);
      setLugares(lugRes.data);
      setCategorias(catRes.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const getSubcategorias = () => {
    const cat = categorias.find((c) => c.id === categoriaId);
    return cat?.subcategorias || [];
  };

  const handleSave = async () => {
    if (!nombre || !lat || !lng) return;
    try {
      const data: any = {
        nombre,
        descripcion,
        direccion: direccion || undefined,
        telefono: telefono || undefined,
        horario: horario || undefined,
        tipo,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        categoria_id: categoriaId,
        subcategoria_id: subcategoriaId,
        fotos: selectedRecurso?.url ? [selectedRecurso.url] : [],
      };
      console.log('Datos a guardar:', JSON.stringify(data));
      console.log('Selected recurso:', selectedRecurso);
      if (editingId) {
        const res = await adminApi.updateLugar(editingId, data);
        console.log('Update response:', JSON.stringify(res));
      } else {
        const res = await adminApi.createLugar(data);
        console.log('Create response:', JSON.stringify(res));
      }
      resetForm();
      loadData();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Eliminar', '¿Eliminar este lugar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        await adminApi.deleteLugar(id);
        loadData();
      }},
    ]);
  };

  const resetForm = () => {
    setNombre('');
    setDescripcion('');
    setDireccion('');
    setTelefono('');
    setHorario('');
    setTipo('zona');
    setLat('');
    setLng('');
    setCategoriaId(null);
    setSubcategoriaId(null);
    setSelectedRecurso(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (lugar: Lugar) => {
    setNombre(lugar.nombre);
    setDescripcion(lugar.descripcion || '');
    setDireccion(lugar.direccion || '');
    setTelefono(lugar.telefono || '');
    setHorario(lugar.horario || '');
    setTipo(lugar.tipo);
    setLat(lugar.lat.toString());
    setLng(lugar.lng.toString());
    setCategoriaId(lugar.categoria_id);
    setSubcategoriaId(lugar.subcategoria_id);
    setSelectedRecurso(lugar.recurso_portada || null);
    setEditingId(lugar.id);
    setShowForm(true);
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await adminApi.toggleLugarStatus(id);
      loadData();
    } catch (err: any) {
      Alert.alert('Error', 'No se pudo cambiar el estado');
    }
  };

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso requerido', 'Se necesita acceso a la galería');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]) return;

      setUploading(true);
      const asset = result.assets[0];
      const formData = new FormData();
      const filename = asset.fileName || 'upload.jpg';
      const uri = Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri;

      formData.append('file', {
        uri,
        type: asset.mimeType || 'image/jpeg',
        name: filename,
      } as any);
      formData.append('tipo', 'imagen');

      const uploadRes = await adminApi.uploadFile(formData);
      const fileData = uploadRes.data;
      console.log('Upload result:', fileData);

      setSelectedRecurso({ url: fileData.url, nombre: filename, tipo: 'imagen' } as BibliotecaMultimedia);
      Alert.alert('Éxito', 'Imagen subida correctamente');
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'No se pudo subir la imagen');
    } finally {
      setUploading(false);
    }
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
        <Text style={styles.addButtonText}>
          {showForm ? '✕ Cancelar' : editingId ? '✏️ Editar lugar' : '➕ Nuevo Lugar'}
        </Text>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.form}>
          <TextInput style={styles.input} placeholder="Nombre *" value={nombre} onChangeText={setNombre} />
          <TextInput style={styles.input} placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} multiline />
          <TextInput style={styles.input} placeholder="Dirección" value={direccion} onChangeText={setDireccion} />
          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1, marginRight: Spacing.xs }]} placeholder="Teléfono" value={telefono} onChangeText={(t) => setTelefono(t.replace(/[^0-9]/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} />
            <TextInput style={[styles.input, { flex: 1, marginLeft: Spacing.xs }]} placeholder="Horario" value={horario} onChangeText={setHorario} />
          </View>

          <Text style={styles.label}>Tipo:</Text>
          <View style={styles.tipoPicker}>
            {(['zona', 'hotel', 'restaurante'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tipoOption, tipo === t && styles.tipoOptionActive]}
                onPress={() => setTipo(t)}
              >
                <Text style={[styles.tipoText, tipo === t && styles.tipoTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1, marginRight: Spacing.xs }]} placeholder="Latitud *" value={lat} onChangeText={setLat} keyboardType="decimal-pad" />
            <TextInput style={[styles.input, { flex: 1, marginLeft: Spacing.xs }]} placeholder="Longitud *" value={lng} onChangeText={setLng} keyboardType="decimal-pad" />
          </View>

          <Text style={styles.label}>Categoría:</Text>
          <View style={styles.catPicker}>
            {categorias.filter(c => !c.tipo || c.tipo === tipo).map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catOption, categoriaId === cat.id && styles.catOptionActive]}
                onPress={() => { setCategoriaId(cat.id); setSubcategoriaId(null); }}
              >
                <Text style={[styles.catText, categoriaId === cat.id && styles.catTextActive]}>{cat.nombre}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {getSubcategorias().length > 0 && (
            <>
              <Text style={styles.label}>Subcategoría:</Text>
              <View style={styles.catPicker}>
                {getSubcategorias().map((sub) => (
                  <TouchableOpacity
                    key={sub.id}
                    style={[styles.catOption, subcategoriaId === sub.id && styles.catOptionActive]}
                    onPress={() => setSubcategoriaId(sub.id)}
                  >
                    <Text style={[styles.catText, subcategoriaId === sub.id && styles.catTextActive]}>{sub.nombre}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <Text style={styles.label}>Portada:</Text>
          <View style={styles.portadaRow}>
            <TouchableOpacity style={styles.iconSelector} onPress={() => setShowPicker(true)}>
              <MediaPreview recurso={selectedRecurso} size={40} />
              <Text style={styles.iconSelectorText}>
                {selectedRecurso ? selectedRecurso.nombre : 'Seleccionar portada'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage} disabled={uploading}>
              {uploading ? (
                <ActivityIndicator size="small" color={Colors.textOnPrimary} />
              ) : (
                <Text style={styles.uploadBtnText}>Subir imagen</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>{editingId ? 'Actualizar Lugar' : 'Crear Lugar'}</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={lugares}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.item, !item.activo && styles.itemInactive]}>
            <View style={styles.itemInfo}>
              <View style={styles.itemNameRow}>
                <Text style={styles.itemName}>{item.nombre}</Text>
                <View style={[styles.statusDot, item.activo ? styles.statusActive : styles.statusInactive]} />
              </View>
              <Text style={styles.itemTipo}>{item.tipo}</Text>
              <Text style={styles.itemCoords}>{item.lat.toFixed(4)}, {item.lng.toFixed(4)}</Text>
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionBtn}>
                <Text style={styles.editIcon}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleToggleStatus(item.id)} style={styles.actionBtn}>
                <Text style={styles.toggleIcon}>{item.activo ? '🔴' : '🟢'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => {
          const emptyCfg = apariencia?.empty_states?.lugares_vacio || {};
          return (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>{emptyCfg.icono || '📍'}</Text>
              <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay lugares registrados'}</Text>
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
        tipoFiltro="imagen"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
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
  row: { flexDirection: 'row', marginBottom: 0 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm },
  iconSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
  },
  iconSelectorText: { marginLeft: Spacing.sm, fontSize: 15, color: Colors.textSecondary },
  portadaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  uploadBtn: {
    backgroundColor: Colors.admin,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  uploadBtnText: { color: Colors.textOnPrimary, fontSize: 13, fontWeight: '600' },
  tipoPicker: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  tipoOption: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  tipoOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tipoText: { fontSize: 14, color: Colors.textSecondary, textTransform: 'capitalize' },
  tipoTextActive: { color: Colors.textOnPrimary },
  catPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  catOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { fontSize: 12, color: Colors.textSecondary },
  catTextActive: { color: Colors.textOnPrimary },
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
  itemInactive: { opacity: 0.6 },
  itemInfo: { flex: 1 },
  itemNameRow: { flexDirection: 'row', alignItems: 'center' },
  itemName: { fontSize: 16, fontWeight: '500', color: Colors.text },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: Spacing.sm,
  },
  statusActive: { backgroundColor: Colors.success },
  statusInactive: { backgroundColor: Colors.disabled },
  itemTipo: { fontSize: 12, color: Colors.primary, textTransform: 'capitalize' },
  itemCoords: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  itemActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: 4 },
  editIcon: { fontSize: 16 },
  toggleIcon: { fontSize: 16 },
  deleteIcon: { fontSize: 16 },
  empty: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
