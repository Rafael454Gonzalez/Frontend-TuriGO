import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { useAuth } from '../../context/AuthContext';
import { PantallaConFondo } from '../../components/common/PantallaConFondo';
import { authApi } from '../../services/api/authApi';
import { useApariencia } from '../../hooks/useApariencia';
import { getAbsoluteUrl } from '../../utils/urlUtils';
import * as Location from 'expo-location';

interface PasswordRule {
  label: string;
  test: (pass: string) => boolean;
}

const PASSWORD_RULES: PasswordRule[] = [
  { label: 'Mínimo 9 caracteres', test: (p) => p.length >= 9 },
  { label: 'Una mayúscula', test: (p) => /[A-Z]/.test(p) },
  { label: 'Una minúscula', test: (p) => /[a-z]/.test(p) },
  { label: 'Un número', test: (p) => /[0-9]/.test(p) },
];

export const RegisterScreen = ({ navigation }: any) => {
  const { register } = useAuth();
  const { getBranding } = useApariencia();
  const logoUrl = getAbsoluteUrl(getBranding('logo_principal')?.url);
  const [nombres, setNombres] = useState('');
  const [usuario, setUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ubicacion, setUbicacion] = useState<{ lat: number; lng: number } | null>(null);
  const [usuarioDisponible, setUsuarioDisponible] = useState<boolean | null>(null);
  const [checkingUsuario, setCheckingUsuario] = useState(false);
  const abortRef = useRef<AbortController>();

  const usuarioValido = /^[a-zA-Z0-9_-]+$/.test(usuario);

  useEffect(() => {
    if (abortRef.current) abortRef.current.abort();
    if (!usuario || !usuarioValido) {
      setUsuarioDisponible(null);
      setCheckingUsuario(false);
      return;
    }
    setCheckingUsuario(true);
    const controller = new AbortController();
    abortRef.current = controller;
    authApi.checkUsername(usuario, controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setUsuarioDisponible(res.data.disponible);
        setCheckingUsuario(false);
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        setUsuarioDisponible(null);
        setCheckingUsuario(false);
      }
    });
    return () => controller.abort();
  }, [usuario, usuarioValido]);

  const passwordChecks = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ label: rule.label, passed: rule.test(password) })),
    [password]
  );
  const passwordsMatch = password && confirmPassword && password === confirmPassword;
  const passwordsDontMatch = confirmPassword.length > 0 && password !== confirmPassword;
  const allRulesPass = password && passwordChecks.every((c) => c.passed);

  const correoTieneArroba = correo.includes('@');
  const correoDominioValido =
    correo.endsWith('@gmail.com') ||
    correo.endsWith('@hotmail.com') ||
    correo.endsWith('@outlook.com');
  const correoValido = correo.length > 0 && correoTieneArroba && correoDominioValido;

  const telefonoValido = /^\d{10}$/.test(telefono);

  const alphaDashChecks = useMemo(() => {
    if (!usuario) return [];
    const checks = [
      { label: 'Solo letras, números, guiones y guión bajo', passed: usuarioValido },
    ];
    if (usuarioValido) {
      if (checkingUsuario) {
        checks.push({ label: 'Verificando disponibilidad...', passed: false });
      } else if (usuarioDisponible === true) {
        checks.push({ label: 'Usuario disponible', passed: true });
      } else if (usuarioDisponible === false) {
        checks.push({ label: 'Este usuario ya está registrado', passed: false });
      }
    }
    return checks;
  }, [usuario, usuarioValido, usuarioDisponible, checkingUsuario]);

  const emailChecks = useMemo(() => {
    if (!correo) return [];
    return [
      { label: 'Contiene @', passed: correoTieneArroba },
      { label: 'Dominio permitido: gmail, hotmail u outlook', passed: correoDominioValido },
    ];
  }, [correo, correoTieneArroba, correoDominioValido]);

  const telefonoChecks = useMemo(() => {
    if (!telefono) return [];
    return [
      { label: 'Exactamente 10 dígitos', passed: telefonoValido },
    ];
  }, [telefono, telefonoValido]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permiso de ubicación denegado');
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setUbicacion({ lat: location.coords.latitude, lng: location.coords.longitude });
    } catch {
      setError('Error al obtener ubicación');
    }
  };

  const handleRegister = async () => {
    setError('');
    if (!nombres || !usuario || !correo || !password || !confirmPassword) {
      setError('Todos los campos obligatorios están vacíos');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (!allRulesPass) {
      setError('La contraseña no cumple los requisitos');
      return;
    }
    if (!correoValido) {
      setError('Correo inválido');
      return;
    }
    if (!usuarioValido) {
      setError('Usuario solo acepta letras, números, guiones y guión bajo');
      return;
    }
    if (usuarioDisponible === false) {
      setError('Este nombre de usuario ya está registrado');
      return;
    }

    setLoading(true);
    try {
      await register({
        nombres,
        usuario,
        correo: correo.toLowerCase().trim(),
        password,
        telefono,
        latitud: ubicacion?.lat,
        longitud: ubicacion?.lng,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al registrarse');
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
          <View style={styles.header}>
            <Image
              source={logoUrl ? { uri: logoUrl } : require('../../../assets/logo_turigo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.subtitle}>Crear tu cuenta</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Registro</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombres completos</Text>
              <TextInput
                style={styles.input}
                value={nombres}
                onChangeText={setNombres}
                placeholder="Nombres"
                placeholderTextColor={Colors.textLight}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: Spacing.sm }]}>
                <Text style={styles.label}>Usuario</Text>
                <TextInput
                  style={[
                    styles.input,
                    usuario.length > 0 && usuarioValido && usuarioDisponible !== false && styles.inputSuccess,
                    usuario.length > 0 && (usuarioDisponible === false || !usuarioValido) && styles.inputError,
                  ]}
                  value={usuario}
                  onChangeText={setUsuario}
                  placeholder="Usuario"
                  placeholderTextColor={Colors.textLight}
                  autoCapitalize="none"
                />
                {usuario.length > 0 && (
                  <View style={styles.validationCard}>
                    {alphaDashChecks.map((check, i) => (
                      <View key={i} style={styles.checkItem}>
                        <Text style={styles.checkIcon}>{check.passed ? '✅' : '❌'}</Text>
                        <Text style={[styles.checkText, check.passed && styles.checkTextPass]}>
                          {check.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: Spacing.sm }]}>
                <Text style={styles.label}>Teléfono</Text>
                <TextInput
                  style={[
                    styles.input,
                    telefono.length > 0 && telefonoValido && styles.inputSuccess,
                    telefono.length > 0 && !telefonoValido && styles.inputError,
                  ]}
                  value={telefono}
                  onChangeText={(t) => setTelefono(t.replace(/[^0-9]/g, ''))}
                  placeholder="Teléfono"
                  placeholderTextColor={Colors.textLight}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
                {telefono.length > 0 && !telefonoValido && (
                  <View style={styles.validationCard}>
                    {telefonoChecks.map((check, i) => (
                      <View key={i} style={styles.checkItem}>
                        <Text style={styles.checkIcon}>{check.passed ? '✅' : '❌'}</Text>
                        <Text style={[styles.checkText, check.passed && styles.checkTextPass]}>
                          {check.label}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Correo electrónico</Text>
              <TextInput
                style={[
                  styles.input,
                  correo.length > 0 && correoValido && styles.inputSuccess,
                  correo.length > 0 && !correoValido && styles.inputError,
                ]}
                value={correo}
                onChangeText={setCorreo}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={Colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {correo.length > 0 && !correoValido && (
                <View style={styles.validationCard}>
                  {emailChecks.map((check, i) => (
                    <View key={i} style={styles.checkItem}>
                      <Text style={styles.checkIcon}>{check.passed ? '✅' : '❌'}</Text>
                      <Text style={[styles.checkText, check.passed && styles.checkTextPass]}>
                        {check.label}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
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
                <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(!showPassword)}>
                  <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
              {password.length > 0 && (
                <View style={styles.validationCard}>
                  {passwordChecks.map((check, i) => (
                    <View key={i} style={styles.checkItem}>
                      <Text style={styles.checkIcon}>{check.passed ? '✅' : '❌'}</Text>
                      <Text style={[styles.checkText, check.passed && styles.checkTextPass]}>{check.label}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmar contraseña</Text>
              <TextInput
                style={[styles.input, passwordsMatch && styles.inputSuccess, passwordsDontMatch && styles.inputError]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Repetir contraseña"
                placeholderTextColor={Colors.textLight}
                secureTextEntry
              />
              {passwordsMatch && <Text style={styles.matchText}>✅ Las contraseñas coinciden</Text>}
              {passwordsDontMatch && <Text style={styles.noMatchText}>❌ Las contraseñas no coinciden</Text>}
            </View>

            <TouchableOpacity
              style={[styles.locationButton, ubicacion && styles.locationButtonActive]}
              onPress={getLocation}
            >
              <Text style={styles.locationIcon}>{ubicacion ? '✅' : '📍'}</Text>
              <Text style={[styles.locationText, ubicacion && styles.locationTextActive]}>
                {ubicacion ? `Ubicación: ${ubicacion.lat.toFixed(4)}, ${ubicacion.lng.toFixed(4)}` : 'Capturar ubicación (opcional)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.textOnPrimary} />
              ) : (
                <Text style={styles.buttonText}>Crear Cuenta</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkButton} onPress={() => navigation.goBack()}>
              <Text style={styles.linkText}>
                ¿Ya tienes cuenta? <Text style={styles.linkHighlight}>Inicia sesión</Text>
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
  // Permite scroll y añade relleno inferior
  scrollContent: { flexGrow: 1, paddingBottom: Spacing.xl },
  // Centrado y espaciado del encabezado
  header: { alignItems: 'center', paddingTop: Spacing.xxl, paddingBottom: Spacing.md },
  // Ancho, alto y margen inferior del logo
  logo: { width: 120, height: 120, marginBottom: Spacing.sm },
  // Tamaño, color y peso de la fuente del subtítulo
  subtitle: { fontSize: 16, color: '#FFFFFF', marginTop: Spacing.xs, fontWeight: '600' },
  form: {
    // Fondo semitransparente del formulario de registro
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
    // Centra verticalmente ícono y texto de error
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
  // Dirección horizontal de la fila de inputs
  row: { flexDirection: 'row', marginBottom: 0 },
  // Tamaño, peso, color, mayúsculas y espaciado de la etiqueta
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
  // Color del borde cuando el input es válido
  inputSuccess: { borderColor: Colors.success },
  // Color del borde cuando el input tiene error
  inputError: { borderColor: Colors.error },
  // Posicionamiento relativo del contenedor de contraseña
  passwordContainer: { position: 'relative' },
  // Espacio derecho para el botón de visibilidad
  passwordInput: { paddingRight: 50 },
  // Posición absoluta del botón de mostrar/ocultar
  eyeButton: { position: 'absolute', right: 12, top: 12 },
  // Tamaño del ícono del ojo
  eyeIcon: { fontSize: 20 },
  validationCard: {
    // Fondo de la tarjeta de validación
    backgroundColor: '#F5F5F5',
    // Esquinas redondeadas de la tarjeta de validación
    borderRadius: BorderRadius.md,
    // Relleno interno de la tarjeta de validación
    padding: Spacing.sm,
    // Margen superior de la tarjeta de validación
    marginTop: Spacing.sm,
  },
  // Dirección y espaciado de cada elemento de verificación
  checkItem: { flexDirection: 'row', alignItems: 'center', marginVertical: 2 },
  // Tamaño y margen del ícono de verificación
  checkIcon: { fontSize: 13, marginRight: Spacing.sm },
  // Tamaño y color del texto de verificación
  checkText: { fontSize: 13, color: Colors.textSecondary },
  // Color del texto cuando la verificación es exitosa
  checkTextPass: { color: Colors.success },
  // Tamaño, color y margen del texto de coincidencia
  matchText: { fontSize: 13, color: Colors.success, marginTop: 4 },
  // Tamaño, color y margen del texto de no coincidencia
  noMatchText: { fontSize: 13, color: Colors.error, marginTop: 4 },
  locationButton: {
    // Dirección horizontal del botón de ubicación
    flexDirection: 'row',
    // Centra verticalmente el contenido del botón de ubicación
    alignItems: 'center',
    // Fondo del botón de ubicación
    backgroundColor: '#E3F2FD',
    // Esquinas redondeadas del botón de ubicación
    borderRadius: BorderRadius.md,
    // Relleno interno del botón de ubicación
    padding: Spacing.sm + 4,
    // Margen inferior del botón de ubicación
    marginBottom: Spacing.md,
  },
  // Fondo del botón cuando la ubicación está capturada
  locationButtonActive: { backgroundColor: '#E8F5E9' },
  // Tamaño y margen del ícono de ubicación
  locationIcon: { fontSize: 16, marginRight: Spacing.sm },
  // Tamaño, color y expansión del texto de ubicación
  locationText: { fontSize: 14, color: Colors.primary, flex: 1 },
  // Color del texto cuando la ubicación está capturada
  locationTextActive: { color: Colors.success },
  button: {
    // Color de fondo del botón de crear cuenta
    backgroundColor: Colors.primary,
    // Esquinas redondeadas del botón de crear cuenta
    borderRadius: BorderRadius.lg,
    // Relleno interno del botón de crear cuenta
    padding: Spacing.sm + 4,
    // Centra el texto horizontalmente en el botón
    alignItems: 'center',
    // Sombra del botón de crear cuenta
    ...Shadow.md,
  },
  // Opacidad reducida cuando el botón está deshabilitado
  buttonDisabled: { opacity: 0.6 },
  // Color, tamaño y peso del texto del botón de crear cuenta
  buttonText: { color: Colors.textOnPrimary, fontSize: 17, fontWeight: '700' },
  // Centrado y espaciado del botón de enlace a login
  linkButton: { alignItems: 'center', marginTop: Spacing.lg, paddingVertical: Spacing.sm },
  // Tamaño y color del texto del enlace
  linkText: { fontSize: 14, color: Colors.textSecondary },
  // Color y peso del texto resaltado del enlace a login
  linkHighlight: { color: Colors.primary, fontWeight: '600' },
});
