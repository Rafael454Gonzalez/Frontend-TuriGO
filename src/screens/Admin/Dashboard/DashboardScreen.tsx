/**
 * ===========================================================
 * Archivo: DashboardScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Panel de administración principal. Muestra estadísticas
 *   generales (usuarios, lugares, categorías, subcategorías,
 *   comentarios pendientes) y acceso a secciones de gestión.
 *
 * Responsabilidad:
 *   Proveer una vista general del estado del sistema al
 *   administrador.
 *
 * Ubicación en la aplicación:
 *   - AdminStack, pantalla raíz del panel admin.
 *   - Se accede desde ProfileScreen (botón "Panel de
 *     Administración").
 *
 * Funcionalidades:
 *   - Tarjetas de estadísticas con iconos y conteos.
 *   - Menú de gestión: Categorías, Subcategorías, Lugares.
 *   - Pull-to-refresh.
 *
 * APIs que consume:
 *   - adminApi.getDashboard()
 *
 * Componentes hijos que utiliza:
 *   - ScrollView, RefreshControl (RN).
 *
 * Estados que administra:
 *   - data (respuesta del dashboard), refreshing.
 *
 * Acciones del usuario:
 *   - Pull-to-refresh.
 *   - Tocar ítems del menú de gestión (navegación).
 * ===========================================================
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { Colors } from '../../../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../../theme/spacing';
import { adminApi } from '../../../services/api/adminApi';
import { useApariencia } from '../../../hooks/useApariencia';

export const DashboardScreen = ({ navigation }: any) => {
  const { getBranding } = useApariencia();
  const [data, setData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await adminApi.getDashboard();
      setData(res.data);
    } catch {
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  if (!data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.admin} />
        <Text style={styles.loadingText}>Cargando panel...</Text>
      </View>
    );
  }

  const stats = [
    { label: 'Usuarios', value: data.total_usuarios, icon: getBranding('icon_users', '👥'), color: '#2196F3' },
    { label: 'Lugares', value: data.total_lugares, icon: getBranding('icon_place', '📍'), color: '#FF9800' },
    { label: 'Categorías', value: data.total_categorias, icon: getBranding('icon_category', '📁'), color: '#4CAF50' },
    { label: 'Subcategorías', value: data.total_subcategorias, icon: getBranding('icon_subcategory', '📂'), color: '#9C27B0' },
    { label: 'Comentarios Pend.', value: data.comentarios_pendientes, icon: getBranding('icon_comentarios', '💬'), color: '#F44336', screen: 'AdminComentarios' },
  ];

  const menuItems = [
    { label: 'Categorías', icon: getBranding('icon_category', '📁'), screen: 'AdminCategorias', color: '#2196F3', desc: 'Gestionar categorías de lugares' },
    { label: 'Subcategorías', icon: getBranding('icon_subcategory', '📂'), screen: 'AdminSubcategorias', color: '#9C27B0', desc: 'Subcategorías por tipo' },
    { label: 'Lugares', icon: getBranding('icon_place', '📍'), screen: 'AdminLugares', color: '#FF9800', desc: 'Zonas, hoteles y restaurantes' },
    { label: 'Comentarios', icon: getBranding('icon_comentarios', '💬'), screen: 'AdminComentarios', color: '#F44336', desc: 'Aprobar/rechazar comentarios' },
    { label: 'Biblioteca Multimedia', icon: getBranding('icon_biblioteca', '🖼️'), screen: 'BibliotecaList', color: '#4CAF50', desc: 'Iconos, imágenes y recursos visuales' },
    { label: 'Configuración', icon: getBranding('icon_settings', '⚙️'), screen: 'Configuracion', color: '#607D8B', desc: 'General, contacto, sistema y estados vacíos' },
    { label: 'Apariencia', icon: getBranding('icon_theme', '🎨'), screen: 'Branding', color: '#E91E63', desc: 'Branding, temas y fondos' },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerIcon}>{getBranding('icon_admin', '⚙️')}</Text>
        <Text style={styles.headerTitle}>Panel de Administración</Text>
        <Text style={styles.headerSub}>Gestiona el contenido de {getBranding('nombre_app', 'TuriGo')}</Text>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat, index) => {
          const Wrapper = stat.screen ? TouchableOpacity : View;
          return (
            <Wrapper
              key={index}
              style={styles.statCard}
              {...(stat.screen ? { onPress: () => navigation.navigate(stat.screen) } : {})}
            >
              <View style={[styles.statIconWrap, { backgroundColor: stat.color + '20' }]}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Wrapper>
          );
        })}
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Gestión</Text>
        {menuItems.map((item, index) => (
          <View
            key={index}
            style={[styles.menuItem, { borderLeftColor: item.color }]}
            onTouchEnd={() => navigation.navigate(item.screen)}
          >
            <View style={[styles.menuIconWrap, { backgroundColor: item.color + '20' }]}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.md },
  header: {
    backgroundColor: Colors.admin,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  headerIcon: { fontSize: 40, marginBottom: Spacing.sm },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.textOnPrimary },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.sm, marginTop: -Spacing.lg },
  statCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    margin: Spacing.sm,
    width: '45%',
    alignItems: 'center',
    ...Shadow.md,
  },
  statIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statIcon: { fontSize: 22 },
  statValue: { fontSize: 28, fontWeight: 'bold', color: Colors.text },
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2, textAlign: 'center' },
  menuSection: { padding: Spacing.md },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: Spacing.md },
  menuItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  menuIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  menuIcon: { fontSize: 22 },
  menuInfo: { flex: 1 },
  menuLabel: { fontSize: 16, fontWeight: '600', color: Colors.text },
  menuDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  menuArrow: { fontSize: 24, color: Colors.textLight, fontWeight: '300' },
});
