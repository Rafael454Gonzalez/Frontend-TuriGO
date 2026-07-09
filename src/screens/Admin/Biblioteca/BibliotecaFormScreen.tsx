import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Switch, Alert, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { bibliotecaApi } from '../../../services/api/bibliotecaApi';
import { adminApi } from '../../../services/api/adminApi';
import { BibliotecaMultimedia } from '../../../types/biblioteca';
import { MediaPreview } from '../../../components/resources/MediaPreview';

const TIPOS: BibliotecaMultimedia['tipo'][] = [
  'imagen', 'icono', 'svg', 'emoji', 'sticker', 'video', 'documento', 'audio', 'archivo',
];

const TIPOS_CON_ARCHIVO = ['imagen', 'video', 'documento', 'audio', 'archivo'];

export const BibliotecaFormScreen = ({ navigation, route }: any) => {
  const editId: number | null = route.params?.id ?? null;
  const isEdit = !!editId;

  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<BibliotecaMultimedia['tipo']>('imagen');
  const [libreria, setLibreria] = useState('');
  const [valor, setValor] = useState('');
  const [altText, setAltText] = useState('');
  const [activo, setActivo] = useState(true);
  const [orden, setOrden] = useState('0');
  const [descripcion, setDescripcion] = useState('');
  const [tags, setTags] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [recurso, setRecurso] = useState<BibliotecaMultimedia | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{
    archivo: string;
    url: string;
    thumbnail?: string;
    metadata: any;
    original_name: string;
  } | null>(null);

  useEffect(() => {
    if (isEdit && editId) {
      loadRecurso();
    }
  }, [editId]);

  const loadRecurso = async () => {
    setLoading(true);
    try {
      const res = await bibliotecaApi.getById(editId!);
      const r = res.data;
      setRecurso(r);
      setNombre(r.nombre);
      setTipo(r.tipo);
      setLibreria(r.libreria || '');
      setValor(r.valor);
      setAltText(r.alt_text || '');
      setActivo(r.activo);
      setOrden(String(r.orden));
      setDescripcion(r.descripcion || '');
      setTags(r.tags?.join(', ') || '');
    } catch {
      Alert.alert('Error', 'No se pudo cargar el recurso');
      navigation.goBack();
    } finally {
      setLoading(false);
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

      const res = await adminApi.uploadFile(formData);
      if (res.data) {
        const fileData = {
          archivo: res.data.path,
          url: res.data.url,
          thumbnail: res.data.thumbnail,
          original_name: res.data.original_name,
          metadata: {
            mime: res.data.mime,
            size: res.data.size,
            extension: res.data.extension,
            width: res.data.width,
            height: res.data.height,
          },
        };
        setUploadedFile(fileData);
        setRecurso({ url: fileData.url, tipo: 'imagen' } as BibliotecaMultimedia);
        Alert.alert('Éxito', 'Archivo subido correctamente');
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.message || 'No se pudo subir el archivo';
      console.log('Error al subir:', error?.response?.data || error);
      Alert.alert('Error', msg);
    }
  };

  const handleSave = async () => {
    if (!nombre.trim()) {
      Alert.alert('Validación', 'El nombre es obligatorio');
      return;
    }

    setSaving(true);
    try {
      const data: any = {
        nombre: nombre.trim(),
        tipo,
        valor,
        alt_text: altText || null,
        activo,
        orden: parseInt(orden, 10) || 0,
        descripcion: descripcion || null,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };

      if (TIPOS_CON_ARCHIVO.includes(tipo) && uploadedFile) {
        data.archivo = uploadedFile.archivo;
        data.url = uploadedFile.url;
        data.metadata = uploadedFile.metadata;
        data.valor = uploadedFile.original_name;
        if (uploadedFile.thumbnail) data.thumbnail = uploadedFile.thumbnail;
      }

      if (tipo === 'icono') {
        data.libreria = libreria || null;
      }

      if (editId) {
        await bibliotecaApi.update(editId, data);
      } else {
        await bibliotecaApi.create(data);
      }

      Alert.alert('Éxito', `Recurso ${editId ? 'actualizado' : 'creado'} correctamente`);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {TIPOS_CON_ARCHIVO.includes(tipo) && (
        <View style={styles.previewSection}>
          <MediaPreview recurso={recurso} size={100} fallback="📷" />
          {!editId || recurso ? (
            <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
              <Text style={styles.uploadBtnText}>
                {uploadedFile ? '🔄 Cambiar archivo' : '📷 Subir archivo'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      <View style={styles.form}>
        <Text style={styles.label}>Nombre *</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Nombre del recurso" />

        <Text style={styles.label}>Tipo</Text>
        <View style={styles.tipoGrid}>
          {TIPOS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tipoChip, tipo === t && styles.tipoChipActive]}
              onPress={() => setTipo(t)}
            >
              <Text style={[styles.tipoText, tipo === t && styles.tipoTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tipo === 'icono' && (
          <>
            <Text style={styles.label}>Librería de iconos</Text>
            <TextInput
              style={styles.input}
              value={libreria}
              onChangeText={setLibreria}
              placeholder="Ej: MaterialIcons, FontAwesome"
            />
          </>
        )}

        {!TIPOS_CON_ARCHIVO.includes(tipo) && (
          <>
            <Text style={styles.label}>Valor</Text>
            <TextInput
              style={styles.input}
              value={valor}
              onChangeText={setValor}
              placeholder="Valor del recurso (emoji, nombre icono, etc.)"
            />
          </>
        )}

        <Text style={styles.label}>Texto alternativo</Text>
        <TextInput
          style={styles.input}
          value={altText}
          onChangeText={setAltText}
          placeholder="Alt text para accesibilidad"
        />

        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Descripción opcional"
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Tags (separados por coma)</Text>
        <TextInput
          style={styles.input}
          value={tags}
          onChangeText={setTags}
          placeholder="tag1, tag2, tag3"
        />

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Orden</Text>
            <TextInput
              style={styles.input}
              value={orden}
              onChangeText={setOrden}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>Activo</Text>
            <Switch
              value={activo}
              onValueChange={setActivo}
              trackColor={{ false: Colors.disabledBackground, true: Colors.success + '60' }}
              thumbColor={activo ? Colors.success : Colors.disabled}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={Colors.textOnPrimary} />
          ) : (
            <Text style={styles.saveBtnText}>
              {isEdit ? 'Actualizar Recurso' : 'Crear Recurso'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xxl },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  previewSection: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  uploadBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  uploadBtnText: { color: Colors.textOnPrimary, fontSize: 14, fontWeight: '600' },
  form: {
    padding: Spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  tipoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tipoChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  tipoChipActive: {
    backgroundColor: Colors.admin,
    borderColor: Colors.admin,
  },
  tipoText: { fontSize: 13, color: Colors.textSecondary },
  tipoTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  halfField: { flex: 1 },
  saveBtn: {
    backgroundColor: Colors.success,
    padding: Spacing.sm + 6,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
});
