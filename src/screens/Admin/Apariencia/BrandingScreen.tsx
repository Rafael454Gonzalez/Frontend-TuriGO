import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  Alert, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { MediaPreview } from '../../../components/resources/MediaPreview';
import { ResourcePicker } from '../../../components/resources/ResourcePicker';
import { aparienciaApi } from '../../../services/api/aparienciaApi';

const BRANDING_SECTIONS = [
  { key: 'logo_principal', label: 'Logo principal', icon: '🏢' },
  { key: 'logo_blanco', label: 'Logo blanco', icon: '⬜' },
  { key: 'logo_oscuro', label: 'Logo oscuro', icon: '⬛' },
  { key: 'logo_admin', label: 'Logo admin', icon: '⚙️' },
  { key: 'logo_splash', label: 'Logo splash', icon: '📱' },
  { key: 'favicon', label: 'Favicon', icon: '🔖' },
  { key: 'icono_app', label: 'Icono App', icon: '📲' },
];

export const BrandingScreen = () => {
  const [branding, setBranding] = useState<Record<string, any>>({});
  const [nombreApp, setNombreApp] = useState('');
  const [slogan, setSlogan] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState('');

  useEffect(() => {
    loadBranding();
  }, []);

  const loadBranding = async () => {
    setLoading(true);
    try {
      const res = await aparienciaApi.getPublica();
      const data = res.data?.branding || {};
      setBranding(data);
      setNombreApp(data.nombre_app || '');
      setSlogan(data.slogan || '');
    } catch {
      Alert.alert('Error', 'No se pudo cargar la configuración de marca');
    } finally {
      setLoading(false);
    }
  };

  const handleResourceSelect = (recurso: any) => {
    setBranding((prev) => ({ ...prev, [pickerTarget]: recurso }));
    setPickerVisible(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await aparienciaApi.updateBranding({
        branding: {
          ...branding,
          nombre_app: nombreApp,
          slogan,
        },
      });
      Alert.alert('Éxito', 'Branding actualizado correctamente');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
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
          <Text style={styles.sectionTitle}>Información de la app</Text>

          <Text style={styles.label}>Nombre de la app</Text>
          <TextInput
            style={styles.input}
            value={nombreApp}
            onChangeText={setNombreApp}
            placeholder="TuriGo"
          />

          <Text style={styles.label}>Slogan</Text>
          <TextInput
            style={styles.input}
            value={slogan}
            onChangeText={setSlogan}
            placeholder="Descubre nuevos destinos"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recursos visuales</Text>
          {BRANDING_SECTIONS.map((section) => {
            const recurso = branding[section.key];
            return (
              <View key={section.key} style={styles.brandingRow}>
                <Text style={styles.brandingLabel}>
                  {section.icon} {section.label}
                </Text>
                <TouchableOpacity
                  style={styles.brandingValue}
                  onPress={() => {
                    setPickerTarget(section.key);
                    setPickerVisible(true);
                  }}
                >
                  {recurso ? (
                    <View style={styles.brandingPreview}>
                      <MediaPreview recurso={recurso} size={40} />
                      <Text style={styles.brandingName} numberOfLines={1}>
                        {recurso.nombre}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.brandingPlaceholder}>Seleccionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vista previa</Text>
          <View style={styles.preview}>
            <Text style={styles.previewAppName}>{nombreApp || 'TuriGo'}</Text>
            <Text style={styles.previewSlogan}>{slogan || 'Descubre nuevos destinos'}</Text>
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
            <Text style={styles.saveBtnText}>Guardar Cambios</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <ResourcePicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={handleResourceSelect}
      />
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
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 4,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  brandingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  brandingLabel: { fontSize: 14, color: Colors.text, flex: 1 },
  brandingValue: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    minWidth: 120,
    alignItems: 'center',
  },
  brandingPreview: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  brandingName: { fontSize: 12, color: Colors.text, maxWidth: 80 },
  brandingPlaceholder: { fontSize: 13, color: Colors.textLight },
  preview: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  previewAppName: { fontSize: 24, fontWeight: 'bold', color: Colors.textOnPrimary },
  previewSlogan: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: Spacing.xs },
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
