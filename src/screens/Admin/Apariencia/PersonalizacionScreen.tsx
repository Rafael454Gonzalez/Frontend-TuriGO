import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Switch, Alert, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { configuracionApi } from '../../../services/api/configuracionApi';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { ColorPickerModal } from '../../../components/common/ColorPickerModal';
import { useApariencia } from '../../../hooks/useApariencia';

export const PersonalizacionScreen = ({ route }: any) => {
  const { apariencia } = useApariencia();
  const pantalla: string = route.params?.pantalla || '';
  const [configs, setConfigs] = useState<any[]>([]);
  const [values, setValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState('');
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [colorPickerTarget, setColorPickerTarget] = useState('');

  useEffect(() => {
    loadConfigs();
  }, [pantalla]);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const grupo = `pantalla_${pantalla}`;
      const res = await configuracionApi.getAll({ grupo });
      const items = res.data?.configs || res.data || [];
      setConfigs(items);
      const initial: Record<string, any> = {};
      items.forEach((c: any) => {
        initial[c.clave || c.id] = c.valor;
      });
      setValues((prev) => ({ ...prev, ...initial }));
    } catch {
      Alert.alert('Error', 'No se pudieron cargar las configuraciones');
    } finally {
      setLoading(false);
    }
  };

  const handleValueChange = (key: string, value: any) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleResourceSelect = (recurso: any) => {
    handleValueChange(pickerTarget, recurso);
    setPickerVisible(false);
  };

  const handleColorSelect = (color: string) => {
    handleValueChange(colorPickerTarget, color);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const batch = configs.map((c: any) => ({
        id: c.id,
        valor: values[c.clave || c.id],
        recurso_id: null,
      }));
      await configuracionApi.update({ configs: batch });
      Alert.alert('Éxito', 'Personalización guardada correctamente');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const renderField = (config: any) => {
    const key = config.clave || config.id;
    const value = values[key];

    switch (config.tipo) {
      case 'texto':
        return (
          <TextInput
            style={styles.input}
            value={String(value || '')}
            onChangeText={(v) => handleValueChange(key, v)}
            placeholder={config.clave}
          />
        );

      case 'color':
        return (
          <TouchableOpacity
            style={styles.colorRow}
            onPress={() => {
              setColorPickerTarget(key);
              setColorPickerVisible(true);
            }}
          >
            <View style={[styles.colorDot, { backgroundColor: value || '#FFF' }]} />
            <View style={styles.colorInput}>
              <Text style={styles.colorValueText}>{String(value || '#FFFFFF')}</Text>
            </View>
            <Text style={styles.colorEditIcon}>✏️</Text>
          </TouchableOpacity>
        );

      case 'numero':
        return (
          <TextInput
            style={styles.input}
            value={String(value ?? '')}
            onChangeText={(v) => handleValueChange(key, v)}
            keyboardType="numeric"
            placeholder="0"
          />
        );

      case 'booleano':
        return (
          <Switch
            value={!!value}
            onValueChange={(v) => handleValueChange(key, v)}
            trackColor={{ false: Colors.disabledBackground, true: Colors.success + '60' }}
            thumbColor={value ? Colors.success : Colors.disabled}
          />
        );

      case 'recurso': {
        const recurso = config.recurso || value;
        return (
          <TouchableOpacity
            style={styles.resourceBtn}
            onPress={() => {
              setPickerTarget(key);
              setPickerVisible(true);
            }}
          >
            <MediaPreview recurso={recurso} size={36} />
            <Text style={styles.resourceBtnText}>
              {recurso?.nombre || 'Seleccionar recurso'}
            </Text>
          </TouchableOpacity>
        );
      }

      case 'json': {
        let parsed: Record<string, any> = {};
        try {
          parsed = typeof value === 'string' ? JSON.parse(value) : value || {};
        } catch {
          parsed = {};
        }
        return (
          <View>
            {Object.entries(parsed).map(([subKey, subVal]) => (
              <View key={subKey} style={styles.jsonRow}>
                <Text style={styles.jsonLabel}>{subKey}</Text>
                <TextInput
                  style={styles.input}
                  value={String(subVal ?? '')}
                  onChangeText={(v) => {
                    const updated = { ...parsed, [subKey]: v };
                    handleValueChange(key, updated);
                  }}
                  placeholder={subKey}
                />
              </View>
            ))}
          </View>
        );
      }

      default:
        return (
          <TextInput
            style={styles.input}
            value={String(value || '')}
            onChangeText={(v) => handleValueChange(key, v)}
          />
        );
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.admin} />
        <Text style={styles.loadingText}>Cargando personalización...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerIcon}>🎨</Text>
          <Text style={styles.headerTitle}>Personalización: {pantalla}</Text>
        </View>

        {configs.length === 0 ? (
          (() => {
            const emptyCfg = apariencia?.empty_states?.personalizacion_vacio || {};
            return (
              <View style={styles.centerContent}>
                <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay configuraciones disponibles para esta pantalla'}</Text>
              </View>
            );
          })()
        ) : (
          configs.map((config: any) => (
            <View key={config.id} style={styles.fieldCard}>
              <Text style={styles.fieldLabel}>{config.clave}</Text>
              <Text style={styles.fieldTipo}>{config.tipo}</Text>
              {renderField(config)}
            </View>
          ))
        )}

        {configs.length > 0 && (
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={Colors.textOnPrimary} />
            ) : (
              <Text style={styles.saveBtnText}>Guardar</Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>

      <ResourcePicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={handleResourceSelect}
      />
      <ColorPickerModal
        visible={colorPickerVisible}
        currentColor={values[colorPickerTarget] || '#FFFFFF'}
        onSelect={handleColorSelect}
        onClose={() => setColorPickerVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Ocupa todo el espacio vertical disponible
    flex: 1,
    // Color de fondo de la pantalla de personalización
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
  content: {
    // Espaciado interno del contenido del scroll
    padding: Spacing.md,
    // Espacio extra al final del scroll
    paddingBottom: Spacing.xxl,
  },
  loadingText: {
    // Tamaño del texto de carga
    fontSize: 14,
    // Color del texto mientras se cargan las configuraciones
    color: Colors.textSecondary,
    // Margen superior para separar del ActivityIndicator
    marginTop: Spacing.md,
  },
  headerInfo: {
    // Centra horizontalmente el icono y título
    alignItems: 'center',
    // Espaciado interno alrededor del encabezado
    padding: Spacing.lg,
    // Margen inferior para separar del contenido
    marginBottom: Spacing.md,
  },
  headerIcon: {
    // Tamaño grande del icono de la pantalla
    fontSize: 40,
    // Margen inferior para separar icono del título
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    // Tamaño del título de la pantalla personalizada
    fontSize: 20,
    // Grosor seminegrita del título
    fontWeight: '600',
    // Color del texto del título
    color: Colors.text,
  },
  emptyText: {
    // Tamaño del mensaje de estado vacío
    fontSize: 16,
    // Color del texto cuando no hay configuraciones
    color: Colors.textSecondary,
  },
  fieldCard: {
    // Color de fondo de cada tarjeta de campo
    backgroundColor: Colors.surface,
    // Bordes redondeados grandes
    borderRadius: BorderRadius.lg,
    // Espaciado interno de la tarjeta
    padding: Spacing.md,
    // Margen inferior entre tarjetas
    marginBottom: Spacing.sm,
    // Sombra suave alrededor de la tarjeta
    ...Shadow.sm,
  },
  fieldLabel: {
    // Tamaño del texto del nombre del campo
    fontSize: 15,
    // Grosor seminegrita del nombre del campo
    fontWeight: '600',
    // Color del texto del nombre del campo
    color: Colors.text,
    // Margen inferior para separar del tipo
    marginBottom: 2,
  },
  fieldTipo: {
    // Tamaño pequeño del tipo de campo
    fontSize: 11,
    // Color claro del texto del tipo
    color: Colors.textLight,
    // Margen inferior antes del input
    marginBottom: Spacing.sm,
    // Convierte el tipo a mayúsculas
    textTransform: 'uppercase',
  },
  input: {
    // Ancho del borde de los inputs
    borderWidth: 1,
    // Color del borde de los campos de texto
    borderColor: Colors.border,
    // Bordes redondeados de los inputs
    borderRadius: BorderRadius.md,
    // Espaciado interno de los inputs
    padding: Spacing.sm + 4,
    // Tamaño de la fuente en los inputs
    fontSize: 15,
    // Color del texto dentro de los inputs
    color: Colors.text,
    // Color de fondo de los inputs
    backgroundColor: Colors.background,
  },
  colorRow: {
    // Muestra el círculo y valor en fila horizontal
    flexDirection: 'row',
    // Centra verticalmente los elementos
    alignItems: 'center',
    // Espacio entre los elementos de la fila de color
    gap: Spacing.sm,
    // Ancho del borde del selector de color
    borderWidth: 1,
    // Color del borde del selector de color
    borderColor: Colors.border,
    // Bordes redondeados del contenedor de color
    borderRadius: BorderRadius.md,
    // Espaciado interno del contenedor de color
    padding: Spacing.sm + 4,
    // Color de fondo del selector
    backgroundColor: Colors.background,
  },
  colorDot: {
    // Ancho del círculo de muestra de color
    width: 28,
    // Alto del círculo de muestra de color
    height: 28,
    // Hace el círculo perfectamente redondo
    borderRadius: 14,
    // Borde alrededor del círculo de color
    borderWidth: 1,
    // Color del borde del círculo
    borderColor: Colors.border,
  },
  colorInput: {
    // Ocupa el espacio restante en la fila
    flex: 1,
  },
  colorValueText: {
    // Tamaño del texto del valor hexadecimal
    fontSize: 15,
    // Color del código hexadecimal mostrado
    color: Colors.text,
    // Fuente monoespaciada para el código de color
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  colorEditIcon: {
    // Tamaño del icono de lápiz para editar color
    fontSize: 16,
    // Color del icono de edición de color
    color: Colors.textSecondary,
  },
  resourceBtn: {
    // Muestra la vista previa y el nombre en fila horizontal
    flexDirection: 'row',
    // Centra verticalmente el recurso y el texto
    alignItems: 'center',
    // Espacio entre la previsualización y el nombre
    gap: Spacing.sm,
    // Espaciado interno del botón de recurso
    padding: Spacing.sm,
    // Bordes redondeados del botón de recurso
    borderRadius: BorderRadius.md,
    // Ancho del borde del selector
    borderWidth: 1,
    // Color del borde del selector
    borderColor: Colors.border,
    // Color de fondo del botón de selección
    backgroundColor: Colors.background,
  },
  resourceBtnText: {
    // Tamaño del texto del nombre del recurso
    fontSize: 14,
    // Color del texto del recurso seleccionado
    color: Colors.text,
    // Ocupa el espacio sobrante para empujar el texto
    flex: 1,
  },
  jsonRow: {
    // Margen inferior entre filas de campos JSON
    marginBottom: Spacing.sm,
  },
  jsonLabel: {
    // Tamaño pequeño del sub-campo JSON
    fontSize: 12,
    // Grosor mediano de la etiqueta JSON
    fontWeight: '500',
    // Color de la etiqueta del sub-campo
    color: Colors.textSecondary,
    // Margen inferior para separar etiqueta del input
    marginBottom: 2,
    // Capitaliza la primera letra de cada sub-clave
    textTransform: 'capitalize',
  },
  saveBtn: {
    // Color verde de fondo del botón de guardar
    backgroundColor: Colors.success,
    // Espaciado interno generoso del botón
    padding: Spacing.sm + 6,
    // Bordes grandes redondeados del botón
    borderRadius: BorderRadius.lg,
    // Centra el texto horizontalmente
    alignItems: 'center',
    // Margen superior para separar del último campo
    marginTop: Spacing.lg,
  },
  saveBtnDisabled: {
    // Reduce opacidad cuando el botón está deshabilitado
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
