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
  container: {
    // Ocupa todo el espacio vertical disponible
    flex: 1,
    // Color de fondo de la pantalla de branding
    backgroundColor: Colors.background,
  },
  centerContent: {
    // Ocupa todo el espacio disponible
    flex: 1,
    // Centra verticalmente el contenido
    justifyContent: 'center',
    // Centra horizontalmente el contenido
    alignItems: 'center',
  },
  content: {
    // Espaciado interno del contenido del scroll
    padding: Spacing.md,
    // Espacio extra al final del scroll
    paddingBottom: Spacing.xxl,
  },
  section: {
    // Color de fondo de cada sección de branding
    backgroundColor: Colors.surface,
    // Bordes redondeados grandes de la sección
    borderRadius: BorderRadius.lg,
    // Espaciado interno de la sección
    padding: Spacing.md,
    // Margen inferior entre secciones
    marginBottom: Spacing.md,
    // Sombra suave alrededor de la sección
    ...Shadow.sm,
  },
  sectionTitle: {
    // Tamaño del título de cada sección
    fontSize: 18,
    // Grosor seminegrita del título de sección
    fontWeight: '600',
    // Color del texto del título
    color: Colors.text,
    // Margen inferior para separar título del contenido
    marginBottom: Spacing.md,
  },
  label: {
    // Tamaño de las etiquetas de los campos de texto
    fontSize: 14,
    // Grosor mediano de las etiquetas
    fontWeight: '500',
    // Color de las etiquetas de formulario
    color: Colors.textSecondary,
    // Margen inferior para separar etiqueta del input
    marginBottom: Spacing.xs,
    // Margen superior para separar grupos de campos
    marginTop: Spacing.sm,
  },
  input: {
    // Ancho del borde de los campos de texto
    borderWidth: 1,
    // Color del borde de los inputs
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
  brandingRow: {
    // Muestra etiqueta y valor en fila horizontal
    flexDirection: 'row',
    // Empuja el valor al extremo derecho
    justifyContent: 'space-between',
    // Centra verticalmente etiqueta y selector
    alignItems: 'center',
    // Espaciado vertical interno de cada fila
    paddingVertical: Spacing.sm,
    // Línea divisoria inferior entre filas
    borderBottomWidth: 1,
    // Color de la línea divisoria
    borderBottomColor: Colors.divider,
  },
  brandingLabel: {
    // Tamaño del texto del nombre del recurso
    fontSize: 14,
    // Color del texto de la etiqueta de branding
    color: Colors.text,
    // Ocupa el espacio disponible a la izquierda
    flex: 1,
  },
  brandingValue: {
    // Color de fondo del selector de recurso
    backgroundColor: Colors.background,
    // Bordes redondeados del área de valor
    borderRadius: BorderRadius.md,
    // Espaciado interno del área de valor
    padding: Spacing.sm,
    // Ancho mínimo para el área seleccionable
    minWidth: 120,
    // Centra el contenido horizontalmente
    alignItems: 'center',
  },
  brandingPreview: {
    // Muestra la vista previa y el nombre en fila
    flexDirection: 'row',
    // Centra verticalmente el recurso y su nombre
    alignItems: 'center',
    // Espacio entre la previsualización y el nombre
    gap: Spacing.sm,
  },
  brandingName: {
    // Tamaño pequeño del nombre del recurso
    fontSize: 12,
    // Color del nombre del recurso seleccionado
    color: Colors.text,
    // Ancho máximo para truncar nombres largos
    maxWidth: 80,
  },
  brandingPlaceholder: {
    // Tamaño del texto placeholder "Seleccionar"
    fontSize: 13,
    // Color claro del placeholder
    color: Colors.textLight,
  },
  preview: {
    // Color de fondo primario de la vista previa
    backgroundColor: Colors.primary,
    // Bordes redondeados de la vista previa
    borderRadius: BorderRadius.lg,
    // Espaciado interno grande de la vista previa
    padding: Spacing.lg,
    // Centra el contenido de la vista previa
    alignItems: 'center',
  },
  previewAppName: {
    // Tamaño grande del nombre de la app en previsualización
    fontSize: 24,
    // Grosor negrita del nombre de la app
    fontWeight: 'bold',
    // Color blanco del texto sobre fondo primario
    color: Colors.textOnPrimary,
  },
  previewSlogan: {
    // Tamaño del eslogan en la vista previa
    fontSize: 14,
    // Color blanco semitransparente del eslogan
    color: 'rgba(255,255,255,0.8)',
    // Margen superior para separar del nombre de la app
    marginTop: Spacing.xs,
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
    // Margen superior para separar de la última sección
    marginTop: Spacing.md,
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
