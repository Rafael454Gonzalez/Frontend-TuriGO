import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { aparienciaApi } from '../../../services/api/aparienciaApi';
import { useApariencia } from '../../../hooks/useApariencia';

const THEME_KEYS = [
  { key: 'color_primario', label: 'Color primario' },
  { key: 'color_secundario', label: 'Color secundario' },
  { key: 'color_header', label: 'Color header' },
  { key: 'color_bottom_tab', label: 'Color bottom tab' },
  { key: 'color_admin', label: 'Color admin' },
];

export const TemasScreen = () => {
  const { refresh: refreshApariencia } = useApariencia();
  const [themeMode, setThemeMode] = useState<'claro' | 'oscuro'>('claro');
  const [colors, setColors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    setLoading(true);
    try {
      const res = await aparienciaApi.getPublica();
      const tema = res.data?.tema || {};
      setColors(tema);
      setThemeMode(tema.modo || 'claro');
    } catch {
      Alert.alert('Error', 'No se pudo cargar el tema');
    } finally {
      setLoading(false);
    }
  };

  const handleColorChange = (key: string, value: string) => {
    setColors((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await aparienciaApi.updateTema({
        tema: { ...colors, modo: themeMode },
      });
      refreshApariencia();
      Alert.alert('Éxito', 'Tema actualizado correctamente');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const previewColors = {
    color_primario: colors.color_primario || Colors.primary,
    color_secundario: colors.color_secundario || Colors.secondary,
    color_header: colors.color_header || Colors.admin,
    color_bottom_tab: colors.color_bottom_tab || Colors.surface,
    color_admin: colors.color_admin || Colors.admin,
  };

  if (loading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.admin} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modo del tema</Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeBtn, themeMode === 'claro' && styles.modeBtnActive]}
              onPress={() => setThemeMode('claro')}
            >
              <Text style={[styles.modeBtnText, themeMode === 'claro' && styles.modeBtnTextActive]}>
                ☀️ Claro
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, themeMode === 'oscuro' && styles.modeBtnActive]}
              onPress={() => setThemeMode('oscuro')}
            >
              <Text style={[styles.modeBtnText, themeMode === 'oscuro' && styles.modeBtnTextActive]}>
                🌙 Oscuro
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Colores</Text>
          {THEME_KEYS.map((item) => (
            <View key={item.key} style={styles.colorRow}>
              <View style={[styles.colorDot, { backgroundColor: colors[item.key] || '#FFF' }]} />
              <Text style={styles.colorLabel}>{item.label}</Text>
              <TextInput
                style={styles.colorInput}
                value={colors[item.key] || ''}
                onChangeText={(v) => handleColorChange(item.key, v)}
                placeholder="#FFFFFF"
                autoCapitalize="none"
              />
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vista previa</Text>
          <View style={styles.previewCard}>
            <View style={[styles.previewHeader, { backgroundColor: previewColors.color_header }]}>
              <Text style={styles.previewHeaderText}>TuriGo</Text>
            </View>
            <View style={styles.previewBody}>
              <View style={[styles.previewCardItem, { borderLeftColor: previewColors.color_primario }]}>
                <Text style={styles.previewCardTitle}>Tarjeta de ejemplo</Text>
                <Text style={styles.previewCardDesc}>Vista previa del tema</Text>
              </View>
              <View style={[styles.previewButton, { backgroundColor: previewColors.color_primario }]}>
                <Text style={styles.previewButtonText}>Botón primario</Text>
              </View>
              <View style={[styles.previewButton, { backgroundColor: previewColors.color_secundario }]}>
                <Text style={styles.previewButtonText}>Botón secundario</Text>
              </View>
            </View>
            <View style={[styles.previewTab, { backgroundColor: previewColors.color_bottom_tab }]}>
              <Text style={styles.previewTabText}>Inicio  Explorar  Favoritos  Perfil</Text>
            </View>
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
            <Text style={styles.saveBtnText}>Guardar Tema</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.sm,
  },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: Spacing.md },
  modeRow: { flexDirection: 'row', gap: Spacing.sm },
  modeBtn: {
    flex: 1,
    padding: Spacing.sm + 4,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: Colors.admin, borderColor: Colors.admin },
  modeBtnText: { fontSize: 15, color: Colors.textSecondary },
  modeBtnTextActive: { color: Colors.textOnPrimary, fontWeight: '600' },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  colorDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  colorLabel: { fontSize: 14, color: Colors.text, flex: 1 },
  colorInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 14,
    color: Colors.text,
    width: 100,
    textAlign: 'center',
    backgroundColor: Colors.background,
  },
  previewCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewHeader: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  previewHeaderText: { color: Colors.textOnPrimary, fontSize: 18, fontWeight: 'bold' },
  previewBody: { padding: Spacing.md, backgroundColor: Colors.background },
  previewCardItem: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 4,
    marginBottom: Spacing.sm,
  },
  previewCardTitle: { fontSize: 15, fontWeight: '600', color: Colors.text },
  previewCardDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  previewButton: {
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  previewButtonText: { color: Colors.textOnPrimary, fontWeight: '600', fontSize: 14 },
  previewTab: {
    padding: Spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  previewTabText: { fontSize: 11, color: Colors.textSecondary },
  saveBtn: {
    backgroundColor: Colors.success,
    padding: Spacing.sm + 6,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
});
