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
    return <RequireLogin onLoginPress={() => navigation.navigate('Auth', { screen: 'Login' })} />;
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
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
    backgroundColor: Colors.primary,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: Colors.textOnPrimary },
  name: { fontSize: 24, fontWeight: '700', color: Colors.textOnPrimary },
  username: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  adminBadge: {
    backgroundColor: Colors.admin,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    marginTop: Spacing.sm,
  },
  adminBadgeText: { color: Colors.textOnPrimary, fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: Colors.surface,
    margin: Spacing.md,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    ...Shadow.md,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  field: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm },
  fieldBorder: { borderBottomWidth: 1, borderBottomColor: Colors.divider },
  fieldIcon: { fontSize: 20, marginRight: Spacing.md, width: 28, textAlign: 'center' },
  fieldContent: { flex: 1 },
  fieldLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  fieldValue: { fontSize: 16, color: Colors.text },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.admin,
    margin: Spacing.md,
    marginTop: 0,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    ...Shadow.md,
  },
  adminButtonIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  adminButtonIcon: { fontSize: 22 },
  adminButtonContent: { flex: 1 },
  adminButtonTitle: { color: Colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
  adminButtonDesc: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  adminButtonArrow: { fontSize: 24, color: 'rgba(255,255,255,0.5)', fontWeight: '300' },
  logoutButton: {
    flexDirection: 'row',
    margin: Spacing.md,
    marginTop: 0,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.error,
  },
  logoutIcon: { fontSize: 18, marginRight: Spacing.sm },
  logoutText: { color: Colors.error, fontSize: 16, fontWeight: '600' },
});
