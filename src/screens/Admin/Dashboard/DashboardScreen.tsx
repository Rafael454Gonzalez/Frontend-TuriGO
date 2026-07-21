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
  container: { flex: 1, backgroundColor: Colors.background }, // Ocupa toda la pantalla; fondo del contenedor principal
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }, // Centra el spinner; fondo de la pantalla de carga
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: Spacing.md }, // Tamaño del texto de carga; color secundario; separación superior respecto al spinner
  header: {
    backgroundColor: Colors.admin, // Fondo del encabezado del panel
    padding: Spacing.lg, // Relleno interno general del encabezado
    paddingTop: Spacing.xl, // Relleno superior extra del encabezado
    alignItems: 'center', // Centra horizontalmente los hijos del encabezado
  },
  headerIcon: { fontSize: 40, marginBottom: Spacing.sm }, // Tamaño del icono del encabezado; margen inferior respecto al título
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.textOnPrimary }, // Tamaño del título del panel; grosor negrita; color sobre fondo admin
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 }, // Tamaño del subtítulo; color blanco semitransparente; separación superior
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.sm, marginTop: -Spacing.lg }, // Distribuye las tarjetas en fila; permite envolver a múltiples filas; relleno interno; desplazamiento negativo para superponer al encabezado
  statCard: {
    backgroundColor: Colors.surface, // Fondo de cada tarjeta de estadística
    borderRadius: BorderRadius.xl, // Esquinas redondeadas de la tarjeta
    padding: Spacing.md, // Relleno interno de la tarjeta
    margin: Spacing.sm, // Margen exterior entre tarjetas
    width: '45%', // Ancho de cada tarjeta (dos por fila)
    alignItems: 'center', // Centra horizontalmente el contenido de la tarjeta
    ...Shadow.md,
  },
  statIconWrap: {
    width: 44, // Ancho del círculo contenedor del icono
    height: 44, // Alto del círculo contenedor del icono
    borderRadius: 22, // Mitad del ancho/alto para hacer un círculo perfecto
    justifyContent: 'center', // Centra verticalmente el icono dentro del círculo
    alignItems: 'center', // Centra horizontalmente el icono dentro del círculo
    marginBottom: Spacing.sm, // Margen inferior entre el icono y el valor
  },
  statIcon: { fontSize: 22 }, // Tamaño del icono de estadística
  statValue: { fontSize: 28, fontWeight: 'bold', color: Colors.text }, // Tamaño del valor numérico; grosor negrita; color del texto principal
  statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 2, textAlign: 'center' }, // Tamaño de la etiqueta; color secundario; separación superior; alineación centrada
  menuSection: { padding: Spacing.md }, // Relleno interno de la sección de menú de gestión
  sectionTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: Spacing.md }, // Tamaño del título "Gestión"; grosor seminegrita; color principal; margen inferior
  menuItem: {
    backgroundColor: Colors.surface, // Fondo de cada elemento del menú
    borderRadius: BorderRadius.xl, // Esquinas redondeadas del elemento
    padding: Spacing.md, // Relleno interno del elemento
    flexDirection: 'row', // Distribuye icono, texto y flecha en fila horizontal
    alignItems: 'center', // Centra verticalmente los hijos
    borderLeftWidth: 4, // Grosor de la barra lateral izquierda de color
    marginBottom: Spacing.sm, // Margen inferior entre elementos del menú
    ...Shadow.sm,
  },
  menuIconWrap: {
    width: 44, // Ancho del círculo contenedor del icono del menú
    height: 44, // Alto del círculo contenedor del icono del menú
    borderRadius: 22, // Mitad del ancho/alto para forma circular
    justifyContent: 'center', // Centra verticalmente el icono
    alignItems: 'center', // Centra horizontalmente el icono
    marginRight: Spacing.md, // Margen derecho para separar del texto
  },
  menuIcon: { fontSize: 22 }, // Tamaño del icono del menú
  menuInfo: { flex: 1 }, // Ocupa el espacio restante para el texto del menú
  menuLabel: { fontSize: 16, fontWeight: '600', color: Colors.text }, // Tamaño del nombre del ítem; grosor seminegrita; color principal
  menuDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 }, // Tamaño de la descripción; color secundario; separación superior
  menuArrow: { fontSize: 24, color: Colors.textLight, fontWeight: '300' }, // Tamaño de la flecha indicadora; color claro; grosor ligero
});
