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
  container: {
    // Ocupa todo el espacio vertical disponible
    flex: 1,
    // Color de fondo de la pantalla de temas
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
    // Espaciado interno del scroll
    padding: Spacing.md,
    // Espacio extra al final del scroll
    paddingBottom: Spacing.xxl,
  },
  section: {
    // Color de fondo de cada tarjeta de sección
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
    // Grosor seminegrita del título
    fontWeight: '600',
    // Color del texto del título
    color: Colors.text,
    // Margen inferior para separar título del contenido
    marginBottom: Spacing.md,
  },
  modeRow: {
    // Muestra los botones de modo claro/oscuro en fila
    flexDirection: 'row',
    // Espacio entre los dos botones de modo
    gap: Spacing.sm,
  },
  modeBtn: {
    // Cada botón ocupa la mitad del ancho disponible
    flex: 1,
    // Espaciado interno de los botones de modo
    padding: Spacing.sm + 4,
    // Bordes redondeados de los botones de modo
    borderRadius: BorderRadius.md,
    // Ancho del borde del botón de modo
    borderWidth: 1,
    // Color del borde del botón de modo
    borderColor: Colors.border,
    // Centra el texto dentro del botón
    alignItems: 'center',
  },
  modeBtnActive: {
    // Color de fondo del botón de modo seleccionado
    backgroundColor: Colors.admin,
    // Color del borde del botón activo
    borderColor: Colors.admin,
  },
  modeBtnText: {
    // Tamaño del texto de los botones de modo
    fontSize: 15,
    // Color del texto del botón no seleccionado
    color: Colors.textSecondary,
  },
  modeBtnTextActive: {
    // Color del texto del botón de modo activo
    color: Colors.textOnPrimary,
    // Grosor seminegrita para el modo activo
    fontWeight: '600',
  },
  colorRow: {
    // Muestra el círculo, nombre e input en fila
    flexDirection: 'row',
    // Centra verticalmente los elementos de color
    alignItems: 'center',
    // Espacio entre los elementos de la fila
    gap: Spacing.sm,
    // Margen inferior entre filas de colores
    marginBottom: Spacing.sm,
    // Espaciado inferior interno de cada fila
    paddingBottom: Spacing.sm,
    // Línea divisoria entre filas de colores
    borderBottomWidth: 1,
    // Color de la línea entre colores
    borderBottomColor: Colors.divider,
  },
  colorDot: {
    // Ancho del círculo de muestra de color
    width: 24,
    // Alto del círculo de muestra de color
    height: 24,
    // Hace el círculo perfectamente redondo
    borderRadius: 12,
    // Borde alrededor del círculo de color
    borderWidth: 1,
    // Color del borde del círculo
    borderColor: Colors.border,
  },
  colorLabel: {
    // Tamaño del nombre del color
    fontSize: 14,
    // Color del texto del nombre del color
    color: Colors.text,
    // Ocupa el espacio restante en la fila
    flex: 1,
  },
  colorInput: {
    // Ancho del borde del input de color
    borderWidth: 1,
    // Color del borde del input de color
    borderColor: Colors.border,
    // Bordes redondeados del input de color
    borderRadius: BorderRadius.md,
    // Espaciado interno del input de color
    padding: Spacing.sm,
    // Tamaño de la fuente del valor hexadecimal
    fontSize: 14,
    // Color del texto del código de color
    color: Colors.text,
    // Ancho fijo para el input de color
    width: 100,
    // Centra el texto del código hexadecimal
    textAlign: 'center',
    // Color de fondo del input de color
    backgroundColor: Colors.background,
  },
  previewCard: {
    // Bordes redondeados de la tarjeta de previsualización
    borderRadius: BorderRadius.lg,
    // Oculta el contenido que sobresalga de las esquinas
    overflow: 'hidden',
    // Borde alrededor de la tarjeta de previsualización
    borderWidth: 1,
    // Color del borde de la tarjeta de previsualización
    borderColor: Colors.border,
  },
  previewHeader: {
    // Espaciado interno del header de previsualización
    padding: Spacing.md,
    // Centra el texto del header horizontalmente
    alignItems: 'center',
  },
  previewHeaderText: {
    // Color del texto del header en la previsualización
    color: Colors.textOnPrimary,
    // Tamaño del texto del header de previsualización
    fontSize: 18,
    // Grosor negrita del texto del header
    fontWeight: 'bold',
  },
  previewBody: {
    // Espaciado interno del cuerpo de la previsualización
    padding: Spacing.md,
    // Color de fondo del cuerpo de la previsualización
    backgroundColor: Colors.background,
  },
  previewCardItem: {
    // Color de fondo de la tarjeta de ejemplo
    backgroundColor: Colors.surface,
    // Espaciado interno de la tarjeta de ejemplo
    padding: Spacing.md,
    // Bordes redondeados de la tarjeta de ejemplo
    borderRadius: BorderRadius.md,
    // Borde izquierdo de color para la tarjeta
    borderLeftWidth: 4,
    // Margen inferior entre elementos de previsualización
    marginBottom: Spacing.sm,
  },
  previewCardTitle: {
    // Tamaño del título de la tarjeta de ejemplo
    fontSize: 15,
    // Grosor seminegrita del título de la tarjeta
    fontWeight: '600',
    // Color del título de la tarjeta de ejemplo
    color: Colors.text,
  },
  previewCardDesc: {
    // Tamaño de la descripción de la tarjeta
    fontSize: 12,
    // Color secundario de la descripción
    color: Colors.textSecondary,
    // Margen superior para separar descripción del título
    marginTop: 2,
  },
  previewButton: {
    // Espaciado interno de los botones de previsualización
    padding: Spacing.sm + 2,
    // Bordes redondeados de los botones de ejemplo
    borderRadius: BorderRadius.md,
    // Centra el texto dentro del botón
    alignItems: 'center',
    // Margen inferior entre botones de ejemplo
    marginBottom: Spacing.sm,
  },
  previewButtonText: {
    // Color del texto de los botones de previsualización
    color: Colors.textOnPrimary,
    // Grosor seminegrita del texto del botón
    fontWeight: '600',
    // Tamaño de la fuente del botón de ejemplo
    fontSize: 14,
  },
  previewTab: {
    // Espaciado interno de la barra de pestañas
    padding: Spacing.sm,
    // Centra el texto de las pestañas
    alignItems: 'center',
    // Línea superior separadora de la barra de pestañas
    borderTopWidth: 1,
    // Color de la línea superior de la barra
    borderTopColor: Colors.divider,
  },
  previewTabText: {
    // Tamaño pequeño del texto de las pestañas
    fontSize: 11,
    // Color secundario del texto de pestañas
    color: Colors.textSecondary,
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
    // Margen superior para separar de la previsualización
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
