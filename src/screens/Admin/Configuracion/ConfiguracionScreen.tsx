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
  container: { flex: 1, backgroundColor: Colors.background },
  sectionBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  sectionTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  sectionTabActive: {
    borderBottomColor: Colors.admin,
  },
  sectionTabText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  sectionTabTextActive: { color: Colors.admin, fontWeight: '600' },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xxl },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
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
  updateJsonBtn: {
    backgroundColor: Colors.info + '20',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  updateJsonBtnText: { fontSize: 13, color: Colors.info, fontWeight: '500' },
  jsonRawInput: { minHeight: 100, textAlignVertical: 'top', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 13 },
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
