import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { PantallaConFondo } from '../../components/common/PantallaConFondo';
import { useApariencia } from '../../hooks/useApariencia';
import { getAbsoluteUrl } from '../../utils/urlUtils';

export const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();
  const { getBranding } = useApariencia();
  const logoUrl = getAbsoluteUrl(getBranding('logo_principal')?.url);
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!correo || !password) {
      setError('Todos los campos son obligatorios');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(correo.toLowerCase().trim(), password);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PantallaConFondo fondoUrl={getAbsoluteUrl(getBranding('fondo_login')?.url)}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.header}>
            <Image
              source={logoUrl ? { uri: logoUrl } : require('../../../assets/logo_turigo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.subtitle}>Descubre nuevos destinos</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Iniciar Sesión</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={styles.input}
                value={correo}
                onChangeText={setCorreo}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={Colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Contraseña"
                  placeholderTextColor={Colors.textLight}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.textOnPrimary} />
              ) : (
                <Text style={styles.buttonText}>Iniciar Sesión</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.linkText}>
                ¿No tienes cuenta?{' '}
                <Text style={styles.linkHighlight}>Regístrate</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </PantallaConFondo>
  );
};

const styles = StyleSheet.create({
  // Expansión del contenedor para ocupar toda la pantalla
  container: { flex: 1 },
  // Permite scroll y centra el contenido verticalmente
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  header: {
    // Centra horizontalmente los elementos del encabezado
    alignItems: 'center',
    // Espaciado superior del encabezado
    paddingTop: Spacing.xxl,
    // Espaciado inferior del encabezado
    paddingBottom: Spacing.xl,
  },
  // Ancho, alto y margen inferior del logo
  logo: { width: 140, height: 140, marginBottom: Spacing.sm },
  // Tamaño, color y peso de la fuente del subtítulo
  subtitle: { fontSize: 16, color: '#FFFFFF', marginTop: Spacing.xs, fontWeight: '600' },
  form: {
    // Fondo semitransparente del formulario de login
    backgroundColor: 'rgba(255,255,255,0.65)',
    // Márgenes laterales del formulario
    marginHorizontal: Spacing.md,
    // Esquinas redondeadas del formulario
    borderRadius: BorderRadius.xl,
    // Relleno interno del formulario
    padding: Spacing.lg,
    // Sombra del formulario
    ...Shadow.lg,
  },
  // Tamaño, peso, color y margen inferior del título del formulario
  formTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: Spacing.lg },
  errorBox: {
    // Dirección horizontal para ícono y texto de error
    flexDirection: 'row',
    // Centra verticalmente el ícono y texto de error
    alignItems: 'center',
    // Fondo del cuadro de error
    backgroundColor: '#FFEBEE',
    // Relleno interno del cuadro de error
    padding: Spacing.sm + 2,
    // Esquinas redondeadas del cuadro de error
    borderRadius: BorderRadius.md,
    // Margen inferior del cuadro de error
    marginBottom: Spacing.md,
  },
  // Tamaño del ícono de error
  errorIcon: { fontSize: 16, marginRight: Spacing.sm },
  // Color, tamaño y expansión del texto de error
  errorText: { color: Colors.error, fontSize: 14, flex: 1 },
  // Margen inferior de cada grupo de input
  inputGroup: { marginBottom: Spacing.md },
  // Tamaño, peso, color, mayúsculas y espaciado de la etiqueta del input
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    // Ancho del borde del input
    borderWidth: 1,
    // Color del borde del input
    borderColor: Colors.border,
    // Esquinas redondeadas del input
    borderRadius: BorderRadius.md,
    // Relleno interno del input
    padding: Spacing.sm + 4,
    // Tamaño de fuente del input
    fontSize: 16,
    // Color del texto del input
    color: Colors.text,
    // Fondo del input
    backgroundColor: Colors.background,
  },
  // Posicionamiento relativo del contenedor de contraseña
  passwordContainer: { position: 'relative' },
  // Espacio derecho para el botón de visibilidad de contraseña
  passwordInput: { paddingRight: 50 },
  // Posición absoluta del botón de mostrar/ocultar contraseña
  eyeButton: { position: 'absolute', right: 12, top: 12 },
  // Tamaño del ícono del ojo
  eyeIcon: { fontSize: 20 },
  button: {
    // Color de fondo del botón de iniciar sesión
    backgroundColor: Colors.primary,
    // Esquinas redondeadas del botón de iniciar sesión
    borderRadius: BorderRadius.lg,
    // Relleno interno del botón de iniciar sesión
    padding: Spacing.sm + 4,
    // Centra el texto horizontalmente en el botón
    alignItems: 'center',
    // Margen superior del botón de iniciar sesión
    marginTop: Spacing.md,
    // Sombra del botón de iniciar sesión
    ...Shadow.md,
  },
  // Opacidad reducida cuando el botón está deshabilitado
  buttonDisabled: { opacity: 0.6 },
  // Color, tamaño y peso del texto del botón de iniciar sesión
  buttonText: { color: Colors.textOnPrimary, fontSize: 17, fontWeight: '700' },
  // Centrado y espaciado vertical del botón de enlace a registro
  linkButton: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.sm },
  // Tamaño y color del texto del enlace
  linkText: { fontSize: 14, color: Colors.textSecondary },
  // Color y peso del texto resaltado del enlace de registro
  linkHighlight: { color: Colors.primary, fontWeight: '600' },
  // Posición absoluta del botón de cerrar modal
  closeButton: { position: 'absolute', top: 10, right: 10, zIndex: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  // Tamaño, color y peso del texto del botón de cerrar
  closeButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
