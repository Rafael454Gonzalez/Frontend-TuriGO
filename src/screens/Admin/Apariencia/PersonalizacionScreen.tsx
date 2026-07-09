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
  container: { flex: 1, backgroundColor: Colors.background },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xxl },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.md },
  headerInfo: {
    alignItems: 'center',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  headerIcon: { fontSize: 40, marginBottom: Spacing.sm },
  headerTitle: { fontSize: 20, fontWeight: '600', color: Colors.text },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  fieldCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  fieldLabel: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  fieldTipo: { fontSize: 11, color: Colors.textLight, marginBottom: Spacing.sm, textTransform: 'uppercase' },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    backgroundColor: Colors.background,
  },
  colorDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: Colors.border },
  colorInput: { flex: 1 },
  colorValueText: { fontSize: 15, color: Colors.text, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  colorEditIcon: { fontSize: 16, color: Colors.textSecondary },
  resourceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  resourceBtnText: { fontSize: 14, color: Colors.text, flex: 1 },
  jsonRow: { marginBottom: Spacing.sm },
  jsonLabel: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, marginBottom: 2, textTransform: 'capitalize' },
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
