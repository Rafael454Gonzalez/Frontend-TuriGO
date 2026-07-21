import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Switch, Alert, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { configuracionApi } from '../../../services/api/configuracionApi';
import { ConfiguracionVisual } from '../../../types';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { ColorPickerModal } from '../../../components/common/ColorPickerModal';
import { useApariencia } from '../../../hooks/useApariencia';

const SECTIONS = [
  { key: 'general', label: 'General' },
  { key: 'contacto', label: 'Contacto' },
  { key: 'redes_sociales', label: 'Redes Sociales' },
  { key: 'tema', label: 'Colores' },
  { key: 'sistema', label: 'Sistema' },
  { key: 'empty_states', label: 'Estados Vacíos' },
];

export const ConfiguracionScreen = () => {
  const { apariencia, refresh: refreshApariencia } = useApariencia();
  const [activeSection, setActiveSection] = useState('general');
  const [configs, setConfigs] = useState<ConfiguracionVisual[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<string, any>>({});
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTargetKey, setPickerTargetKey] = useState('');
  const [jsonRawKeys, setJsonRawKeys] = useState<Set<string>>(new Set());
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [colorPickerTarget, setColorPickerTarget] = useState('');

  useEffect(() => {
    loadConfigs();
  }, [activeSection]);

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const grupo = activeSection === 'general' ? undefined : activeSection;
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

  const handleSave = async () => {
    setSaving(true);
    try {
      const batch = configs.map((c) => {
        const key = c.clave || (c as any).id;
        const val = values[key];
        return {
          id: (c as any).id,
          valor: c.tipo === 'recurso' ? { value: '' } : val,
          recurso_id: c.tipo === 'recurso' ? (val?.id ?? null) : null,
        };
      });
      await configuracionApi.update({ configs: batch });
      await loadConfigs();
      refreshApariencia();
      Alert.alert('Éxito', 'Configuración guardada correctamente');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleValueChange = (key: string, value: any) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleResourceSelect = (recurso: any) => {
    handleValueChange(pickerTargetKey, recurso);
    setPickerVisible(false);
  };

  const handleColorSelect = (color: string) => {
    handleValueChange(colorPickerTarget, { value: color });
  };

  const displayVal = (v: any): string => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object' && v !== null) return String(v.value ?? v ?? '');
    return String(v);
  };

  const renderField = (config: ConfiguracionVisual) => {
    const key = config.clave || (config as any).id;
    const value = values[key];
    const tipo = config.tipo;

    if (tipo === 'texto') {
      return (
        <TextInput
          style={styles.input}
          value={displayVal(value)}
          onChangeText={(v) => handleValueChange(key, { value: v })}
          placeholder={config.clave}
        />
      );
    }

    if (tipo === 'color') {
      return (
        <TouchableOpacity
          style={styles.colorRow}
          onPress={() => {
            setColorPickerTarget(key);
            setColorPickerVisible(true);
          }}
        >
          <View style={[styles.colorDot, { backgroundColor: displayVal(value) || '#FFF' }]} />
          <View style={styles.colorInput}>
            <Text style={styles.colorValueText}>{displayVal(value) || '#FFFFFF'}</Text>
          </View>
          <Text style={styles.colorEditIcon}>✏️</Text>
        </TouchableOpacity>
      );
    }

    if (tipo === 'numero') {
      return (
        <TextInput
          style={styles.input}
          value={displayVal(value)}
          onChangeText={(v) => handleValueChange(key, { value: v })}
          keyboardType="numeric"
          placeholder="0"
        />
      );
    }

    if (tipo === 'booleano') {
      const boolVal = typeof value === 'object' ? !!value?.value : !!value;
      return (
        <Switch
          value={boolVal}
          onValueChange={(v) => handleValueChange(key, { value: v })}
          trackColor={{ false: Colors.disabledBackground, true: Colors.success + '60' }}
          thumbColor={boolVal ? Colors.success : Colors.disabled}
        />
      );
    }

    if (tipo === 'recurso') {
      const recurso = (value?.id ? value : config.recurso) || value;
      return (
        <View>
          <TouchableOpacity
            style={styles.resourceBtn}
            onPress={() => {
              setPickerTargetKey(key);
              setPickerVisible(true);
            }}
          >
            <MediaPreview recurso={recurso} size={36} />
            <Text style={styles.resourceBtnText}>
              {recurso?.nombre || 'Seleccionar recurso'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (tipo === 'json') {
      const isRaw = jsonRawKeys.has(key);
      let parsed: Record<string, any> = {};
      const raw = typeof value === 'object' ? value?.value ?? value : value;
      if (typeof raw === 'string') {
        try { parsed = JSON.parse(raw); } catch { parsed = {}; }
      } else if (raw && typeof raw === 'object') {
        parsed = raw;
      }

      const toggleRaw = () => {
        setJsonRawKeys((prev) => {
          const next = new Set(prev);
          if (next.has(key)) next.delete(key); else next.add(key);
          return next;
        });
      };

      return (
        <View>
          {isRaw ? (
            <TextInput
              style={[styles.input, styles.jsonRawInput]}
              value={(() => {
                const inner = value?.value ?? value;
                return typeof inner === 'string' ? inner : JSON.stringify(inner, null, 2);
              })()}
              onChangeText={(v) => handleValueChange(key, { value: v })}
              multiline
              autoCapitalize="none"
            />
          ) : (
            Object.entries(parsed).map(([subKey, subVal]) => (
              <View key={subKey} style={styles.jsonRow}>
                <Text style={styles.jsonLabel}>{subKey}</Text>
                <TextInput
                  style={styles.input}
                  value={String(subVal ?? '')}
                  onChangeText={(v) => {
                    const updated = { ...parsed, [subKey]: v };
                    handleValueChange(key, { value: updated });
                  }}
                  placeholder={subKey}
                />
              </View>
            ))
          )}
          <TouchableOpacity style={styles.updateJsonBtn} onPress={toggleRaw}>
            <Text style={styles.updateJsonBtnText}>
              {isRaw ? 'Volver a campos' : 'Editar como JSON'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <TextInput style={styles.input} value={displayVal(value)} onChangeText={(v) => handleValueChange(key, { value: v })} />
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sectionBar}>
        {SECTIONS.map((s) => (
          <TouchableOpacity
            key={s.key}
            style={[styles.sectionTab, activeSection === s.key && styles.sectionTabActive]}
            onPress={() => setActiveSection(s.key)}
          >
            <Text style={[styles.sectionTabText, activeSection === s.key && styles.sectionTabTextActive]}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.admin} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {configs.length === 0 ? (
            (() => {
              const emptyCfg = apariencia?.empty_states?.configuraciones_vacio || {};
              return (
                <View style={styles.centerContent}>
                  <Text style={styles.emptyText}>{emptyCfg.descripcion || 'No hay configuraciones en esta sección'}</Text>
                </View>
              );
            })()
          ) : (
            configs.map((config) => (
              <View key={config.clave || (config as any).id} style={styles.fieldCard}>
                <Text style={styles.fieldLabel}>{config.clave}</Text>
                <Text style={styles.fieldTipo}>{config.tipo}</Text>
                {renderField(config)}
              </View>
            ))
          )}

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
        </ScrollView>
      )}

      <ResourcePicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={handleResourceSelect}
      />
      <ColorPickerModal
        visible={colorPickerVisible}
        currentColor={displayVal(values[colorPickerTarget])}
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
    // Color de fondo de la pantalla de configuración
    backgroundColor: Colors.background,
  },
  sectionBar: {
    // Color de fondo de la barra de pestañas de secciones
    backgroundColor: Colors.surface,
    // Línea inferior de la barra de secciones
    borderBottomWidth: 1,
    // Color de la línea divisoria inferior
    borderBottomColor: Colors.divider,
  },
  sectionTab: {
    // Espaciado horizontal interno de cada pestaña
    paddingHorizontal: Spacing.lg,
    // Espaciado vertical interno de cada pestaña
    paddingVertical: Spacing.md,
    // Ancho del borde inferior indicador de pestaña activa
    borderBottomWidth: 2,
    // Borde inferior transparente por defecto
    borderBottomColor: 'transparent',
  },
  sectionTabActive: {
    // Color del borde inferior cuando la pestaña está activa
    borderBottomColor: Colors.admin,
  },
  sectionTabText: {
    // Tamaño del texto de las pestañas de sección
    fontSize: 14,
    // Color del texto de las pestañas no activas
    color: Colors.textSecondary,
    // Grosor mediano del texto de pestaña
    fontWeight: '500',
  },
  sectionTabTextActive: {
    // Color del texto de la pestaña activa
    color: Colors.admin,
    // Grosor seminegrita para la pestaña activa
    fontWeight: '600',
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
  emptyText: {
    // Tamaño del texto de estado vacío
    fontSize: 16,
    // Color del mensaje cuando no hay configuraciones
    color: Colors.textSecondary,
  },
  fieldCard: {
    // Color de fondo de cada tarjeta de campo
    backgroundColor: Colors.surface,
    // Bordes redondeados grandes de la tarjeta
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
    // Grosor seminegrita de la etiqueta del campo
    fontWeight: '600',
    // Color del texto del nombre del campo
    color: Colors.text,
    // Margen inferior para separar del tipo
    marginBottom: 2,
  },
  fieldTipo: {
    // Tamaño pequeño para el tipo del campo
    fontSize: 11,
    // Color claro para el texto del tipo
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
    // Muestra el círculo, texto y valor en fila horizontal
    flexDirection: 'row',
    // Centra verticalmente los elementos del color
    alignItems: 'center',
    // Espacio entre los elementos de la fila de color
    gap: Spacing.sm,
    // Ancho del borde alrededor del selector de color
    borderWidth: 1,
    // Color del borde del selector de color
    borderColor: Colors.border,
    // Bordes redondeados del contenedor de color
    borderRadius: BorderRadius.md,
    // Espaciado interno del contenedor de color
    padding: Spacing.sm + 4,
    // Color de fondo del selector de color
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
    // Color del borde del círculo de color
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
    // Ancho del borde del selector de recurso
    borderWidth: 1,
    // Color del borde del selector de recurso
    borderColor: Colors.border,
    // Color de fondo del botón de selección de recurso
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
  updateJsonBtn: {
    // Fondo semitransparente azul informativo
    backgroundColor: Colors.info + '20',
    // Espaciado interno del botón JSON
    padding: Spacing.sm,
    // Bordes redondeados del botón de JSON
    borderRadius: BorderRadius.md,
    // Centra el texto del botón
    alignItems: 'center',
  },
  updateJsonBtnText: {
    // Tamaño del texto del botón de editar JSON
    fontSize: 13,
    // Color azul informativo del texto JSON
    color: Colors.info,
    // Grosor mediano del texto del botón JSON
    fontWeight: '500',
  },
  jsonRawInput: {
    // Altura mínima del editor JSON en bruto
    minHeight: 100,
    // Ancla el texto en la parte superior
    textAlignVertical: 'top',
    // Fuente monoespaciada para código JSON
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    // Tamaño de letra del editor JSON
    fontSize: 13,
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
