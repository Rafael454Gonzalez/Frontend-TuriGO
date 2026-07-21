/**
 * ===========================================================
 * Archivo: ProfileScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de perfil del usuario autenticado. Muestra
 *   información personal, rol y acciones disponibles.
 *
 * Responsabilidad:
 *   Presentar los datos del usuario, permitir acceso al
 *   panel de administración (si es admin) y cerrar sesión.
 *
 * Ubicación en la aplicación:
 *   - Cuarto tab del MainNavigator (Perfil).
 *   - Stack con ProfileMain y AdminPanel (para admins).
 *
 * Funcionalidades:
 *   - Avatar con inicial del nombre.
 *   - Datos: correo, teléfono, rol, fecha de registro.
 *   - Badge de administrador (si aplica).
 *   - Botón "Panel de Administración" (solo admin).
 *   - Botón "Cerrar Sesión".
 *
 * APIs que consume:
 *   - useAuth().logout (AuthContext -> authApi.logout)
 *
 * Componentes hijos que utiliza:
 *   - RequireLogin (si no autenticado).
 *
 * Estados que administra:
 *   - Depende completamente del AuthContext.
 *
 * Acciones del usuario:
 *   - Cerrar sesión.
 *   - Navegar al panel admin (si es admin).
 * ===========================================================
 */
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { Colors } from '../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../theme/spacing';
import { RequireLogin } from '../../components/common/RequireLogin';
import { useAuth } from '../../context/AuthContext';
import { useApariencia } from '../../hooks/useApariencia';

export const ProfileScreen = ({ navigation }: any) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { getColor, getBranding } = useApariencia();

  if (!isAuthenticated || !user) {
    return <RequireLogin onLoginPress={() => navigation.navigate('Login')} />;
  }

  const handleLogout = () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar Sesión', style: 'destructive', onPress: logout },
    ]);
  };

  const infoItems = [
    { label: 'Correo', value: user.correo, icon: getBranding('icon_email', '📧') },
    { label: 'Teléfono', value: user.telefono || 'No registrado', icon: getBranding('icon_phone', '📞') },
    { label: 'Rol', value: isAdmin ? 'Administrador' : 'Usuario', icon: getBranding('icon_role', isAdmin ? '🛡️' : '👤') },
    { label: 'Miembro desde', value: user.fecha_registro ? new Date(user.fecha_registro).toLocaleDateString('es-EC', { year: 'numeric', month: 'long', day: 'numeric' }) : '—', icon: getBranding('icon_calendar', '📅') },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.nombres?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </View>
        <Text style={styles.name}>{user.nombres}</Text>
        <Text style={styles.username}>@{user.usuario}</Text>
        {isAdmin && (
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>Administrador</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Información Personal</Text>
        {infoItems.map((item, i) => (
          <View key={i} style={[styles.field, i < infoItems.length - 1 && styles.fieldBorder]}>
            <Text style={styles.fieldIcon}>{item.icon}</Text>
            <View style={styles.fieldContent}>
              <Text style={styles.fieldLabel}>{item.label}</Text>
              <Text style={styles.fieldValue}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>

      {isAdmin && (
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => navigation.navigate('AdminPanel')}
        >
          <View style={styles.adminButtonIconWrap}>
            <Text style={styles.adminButtonIcon}>{getBranding('icon_admin', '⚙️')}</Text>
          </View>
          <View style={styles.adminButtonContent}>
            <Text style={styles.adminButtonTitle}>Panel de Administración</Text>
            <Text style={styles.adminButtonDesc}>Gestionar categorías, lugares y comentarios</Text>
          </View>
          <Text style={styles.adminButtonArrow}>›</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutIcon}>{getBranding('icon_logout', '🚪')}</Text>
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  // Expansión y fondo del contenedor principal de Perfil
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    // Centra horizontalmente los elementos del encabezado de perfil
    alignItems: 'center',
    // Relleno interno del encabezado de perfil
    padding: Spacing.xl,
    // Relleno superior del encabezado de perfil
    paddingTop: Spacing.xxl,
    // Fondo del encabezado de perfil
    backgroundColor: Colors.primary,
  },
  avatar: {
    // Ancho del avatar circular
    width: 88,
    // Alto del avatar circular
    height: 88,
    // Esquinas redondeadas del avatar (círculo)
    borderRadius: 44,
    // Fondo semitransparente del avatar
    backgroundColor: 'rgba(255,255,255,0.2)',
    // Centra verticalmente la inicial en el avatar
    justifyContent: 'center',
    // Centra horizontalmente la inicial en el avatar
    alignItems: 'center',
    // Margen inferior del avatar
    marginBottom: Spacing.md,
    // Ancho del borde del avatar
    borderWidth: 3,
    // Color del borde semitransparente del avatar
    borderColor: 'rgba(255,255,255,0.4)',
  },
  // Tamaño, peso y color del texto de la inicial del avatar
  avatarText: { fontSize: 40, fontWeight: 'bold', color: Colors.textOnPrimary },
  // Tamaño, peso y color del nombre del usuario
  name: { fontSize: 24, fontWeight: '700', color: Colors.textOnPrimary },
  // Tamaño, color y margen del nombre de usuario
  username: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  adminBadge: {
    // Fondo del badge de administrador
    backgroundColor: Colors.admin,
    // Relleno horizontal del badge de admin
    paddingHorizontal: Spacing.md,
    // Relleno vertical del badge de admin
    paddingVertical: 4,
    // Esquinas redondeadas del badge de admin
    borderRadius: BorderRadius.round,
    // Margen superior del badge de admin
    marginTop: Spacing.sm,
  },
  // Color, tamaño y peso del texto del badge de admin
  adminBadgeText: { color: Colors.textOnPrimary, fontSize: 12, fontWeight: '600' },
  card: {
    // Fondo de la tarjeta de información personal
    backgroundColor: Colors.surface,
    // Márgenes externos de la tarjeta
    margin: Spacing.md,
    // Esquinas redondeadas de la tarjeta
    borderRadius: BorderRadius.xl,
    // Relleno interno de la tarjeta
    padding: Spacing.md,
    // Sombra de la tarjeta
    ...Shadow.md,
  },
  // Tamaño, peso, color y margen del título de la tarjeta
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  // Dirección, alineación y espaciado de cada campo de información
  field: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm },
  // Línea divisoria inferior entre campos
  fieldBorder: { borderBottomWidth: 1, borderBottomColor: Colors.divider },
  // Tamaño, margen, ancho y alineación del ícono de campo
  fieldIcon: { fontSize: 20, marginRight: Spacing.md, width: 28, textAlign: 'center' },
  // Expansión del contenido del campo
  fieldContent: { flex: 1 },
  // Tamaño, color y margen de la etiqueta del campo
  fieldLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  // Tamaño y color del valor del campo
  fieldValue: { fontSize: 16, color: Colors.text },
  adminButton: {
    // Dirección horizontal del botón de admin
    flexDirection: 'row',
    // Centra verticalmente el contenido del botón de admin
    alignItems: 'center',
    // Fondo del botón de admin
    backgroundColor: Colors.admin,
    // Márgenes externos del botón de admin
    margin: Spacing.md,
    // Elimina el margen superior del botón de admin
    marginTop: 0,
    // Esquinas redondeadas del botón de admin
    borderRadius: BorderRadius.xl,
    // Relleno interno del botón de admin
    padding: Spacing.md,
    // Sombra del botón de admin
    ...Shadow.md,
  },
  adminButtonIconWrap: {
    // Ancho del contenedor del ícono de admin
    width: 44,
    // Alto del contenedor del ícono de admin
    height: 44,
    // Esquinas redondeadas del contenedor del ícono
    borderRadius: 22,
    // Fondo semitransparente del contenedor del ícono
    backgroundColor: 'rgba(255,255,255,0.2)',
    // Centra verticalmente el ícono de admin
    justifyContent: 'center',
    // Centra horizontalmente el ícono de admin
    alignItems: 'center',
    // Margen derecho del contenedor del ícono
    marginRight: Spacing.md,
  },
  // Tamaño del ícono de admin
  adminButtonIcon: { fontSize: 22 },
  // Expansión del contenido del botón de admin
  adminButtonContent: { flex: 1 },
  // Color, tamaño y peso del título del botón de admin
  adminButtonTitle: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
  // Color, tamaño y margen de la descripción del botón de admin
  adminButtonDesc: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  // Tamaño, color y peso de la flecha del botón de admin
  adminButtonArrow: { fontSize: 24, color: 'rgba(255,255,255,0.5)', fontWeight: '300' },
  logoutButton: {
    // Dirección horizontal del botón de cerrar sesión
    flexDirection: 'row',
    // Márgenes externos del botón de cerrar sesión
    margin: Spacing.md,
    // Elimina el margen superior del botón de cerrar sesión
    marginTop: 0,
    // Esquinas redondeadas del botón de cerrar sesión
    borderRadius: BorderRadius.xl,
    // Relleno interno del botón de cerrar sesión
    padding: Spacing.md,
    // Centra verticalmente el contenido del botón
    alignItems: 'center',
    // Centra horizontalmente el contenido del botón
    justifyContent: 'center',
    // Ancho del borde del botón de cerrar sesión
    borderWidth: 1.5,
    // Color del borde del botón de cerrar sesión
    borderColor: Colors.error,
  },
  // Tamaño y margen del ícono de cerrar sesión
  logoutIcon: { fontSize: 18, marginRight: Spacing.sm },
  // Color, tamaño y peso del texto de cerrar sesión
  logoutText: { color: Colors.error, fontSize: 16, fontWeight: '600' },
});
