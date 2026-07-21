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
  container: {
    // Ocupa todo el espacio vertical disponible
    flex: 1,
    // Color de fondo de la pantalla completa
    backgroundColor: Colors.background,
  },
  content: {
    // Espacio extra al final para evitar que el contenido quede pegado al borde inferior
    paddingBottom: Spacing.xxl,
  },
  loadingContainer: {
    // Ocupa todo el espacio disponible
    flex: 1,
    // Centra verticalmente el indicador de carga
    justifyContent: 'center',
    // Centra horizontalmente el indicador de carga
    alignItems: 'center',
    // Color de fondo mientras se carga
    backgroundColor: Colors.background,
  },
  previewSection: {
    // Centra horizontalmente los elementos de la vista previa
    alignItems: 'center',
    // Espaciado interno alrededor de la vista previa
    padding: Spacing.lg,
    // Color de fondo del área de vista previa
    backgroundColor: Colors.surface,
    // Margen inferior para separar de los campos del formulario
    marginBottom: Spacing.md,
  },
  uploadBtn: {
    // Margen superior para separar el botón de la vista previa
    marginTop: Spacing.md,
    // Color de fondo del botón de subir archivo
    backgroundColor: Colors.primary,
    // Espaciado horizontal interno del botón
    paddingHorizontal: Spacing.lg,
    // Espaciado vertical interno del botón
    paddingVertical: Spacing.sm,
    // Bordes redondeados del botón de subida
    borderRadius: BorderRadius.md,
  },
  uploadBtnText: {
    // Color del texto del botón de subir archivo
    color: Colors.textOnPrimary,
    // Tamaño de la fuente del botón de subida
    fontSize: 14,
    // Grosor seminegrita del texto del botón
    fontWeight: '600',
  },
  form: {
    // Espaciado interno del formulario
    padding: Spacing.md,
  },
  label: {
    // Tamaño de la letra de las etiquetas del formulario
    fontSize: 14,
    // Grosor mediano de las etiquetas
    fontWeight: '500',
    // Color del texto de las etiquetas
    color: Colors.textSecondary,
    // Margen inferior para separar la etiqueta del campo
    marginBottom: Spacing.xs,
    // Margen superior para separar grupos de campos
    marginTop: Spacing.md,
  },
  input: {
    // Ancho del borde de los campos de texto
    borderWidth: 1,
    // Color del borde de los inputs
    borderColor: Colors.border,
    // Bordes redondeados de los campos de texto
    borderRadius: BorderRadius.md,
    // Espaciado interno horizontal/vertical del input
    padding: Spacing.sm + 4,
    // Tamaño del texto dentro de los inputs
    fontSize: 15,
    // Color del texto escrito en los inputs
    color: Colors.text,
    // Color de fondo de los campos de texto
    backgroundColor: Colors.surface,
  },
  textArea: {
    // Altura mínima para el área de texto multilínea
    minHeight: 80,
    // Alinea el texto en la parte superior del textarea
    textAlignVertical: 'top',
  },
  tipoGrid: {
    // Muestra los chips de tipo en fila horizontal
    flexDirection: 'row',
    // Permite que los chips salten a la siguiente línea si no caben
    flexWrap: 'wrap',
    // Espacio entre cada chip de tipo
    gap: Spacing.xs,
  },
  tipoChip: {
    // Espaciado horizontal interno de cada chip
    paddingHorizontal: Spacing.md,
    // Espaciado vertical interno de cada chip
    paddingVertical: Spacing.xs + 2,
    // Bordes completamente redondeados (forma de píldora)
    borderRadius: BorderRadius.round,
    // Ancho del borde del chip
    borderWidth: 1,
    // Color del borde del chip no seleccionado
    borderColor: Colors.border,
    // Color de fondo del chip no seleccionado
    backgroundColor: Colors.surface,
  },
  tipoChipActive: {
    // Color de fondo del chip seleccionado
    backgroundColor: Colors.admin,
    // Color del borde del chip activo
    borderColor: Colors.admin,
  },
  tipoText: {
    // Tamaño del texto dentro del chip de tipo
    fontSize: 13,
    // Color del texto del chip no seleccionado
    color: Colors.textSecondary,
  },
  tipoTextActive: {
    // Color del texto del chip activo
    color: Colors.textOnPrimary,
    // Grosor seminegrita para el chip activo
    fontWeight: '600',
  },
  row: {
    // Coloca los campos de orden y activo en fila horizontal
    flexDirection: 'row',
    // Espacio entre los dos campos de la fila
    gap: Spacing.md,
    // Alinea verticalmente el switch con el campo de orden
    alignItems: 'center',
    // Margen superior para separar esta fila del campo anterior
    marginTop: Spacing.md,
  },
  halfField: {
    // Cada campo ocupa la mitad del ancho disponible
    flex: 1,
  },
  saveBtn: {
    // Color verde de fondo del botón de guardar
    backgroundColor: Colors.success,
    // Espaciado interno generoso del botón de guardar
    padding: Spacing.sm + 6,
    // Bordes grandes y redondeados del botón de guardar
    borderRadius: BorderRadius.lg,
    // Centra el texto horizontalmente en el botón
    alignItems: 'center',
    // Margen superior para separar el botón del último campo
    marginTop: Spacing.lg,
  },
  saveBtnDisabled: {
    // Reduce la opacidad cuando el botón está deshabilitado
    opacity: 0.7,
  },
  saveBtnText: {
    // Color del texto del botón de guardar
    color: Colors.textOnPrimary,
    // Tamaño de la fuente del botón de guardar
    fontSize: 16,
    // Grosor seminegrita del texto del botón
    fontWeight: '600',
  },
});
