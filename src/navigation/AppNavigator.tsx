/**
 * ===========================================================
 * Archivo: AppNavigator.tsx
 * ===========================================================
 *
 * Descripción:
 *   Configuración principal de navegación. Define los
 *   flujos de autenticación, tabs del cliente y stack
 *   de administración.
 *
 * Responsabilidad:
 *   - Mostrar AuthNavigator (Login/Register) o MainNavigator
 *     (tabs) según isAuthenticated.
 *   - Anidar stacks de Home (con subpantallas de turismo),
 *     Favoritos y Perfil (con panel admin).
 *
 * Ubicación en la aplicación:
 *   - Punto de entrada de navegación, usado en App.js.
 *
 * Funcionalidades:
 *   - Navegación por tabs: Inicio, Explorar, Favoritos, Perfil.
 *   - Navegación auth: Login, Register.
 *   - Navegación admin: Dashboard, Categorías, Subcategorías, Lugares.
 *
 * Componentes hijos que utiliza:
 *   - LoginScreen, RegisterScreen, HomeScreen, ExploreScreen,
 *     FavoritesScreen, ProfileScreen, ZonasScreen, HotelesScreen,
 *     RestaurantesScreen, DashboardScreen, AdminCategoriasScreen,
 *     AdminSubcategoriasScreen, AdminLugaresScreen.
 *
 * APIs que consume:
 *   - useAuth (contexto) para isAuthenticated e isAdmin.
 *
 * Estados que administra:
 *   - isAuthenticated (vía AuthContext): decide flujo auth vs main.
 *
 * Acciones del usuario:
 *   - Navegar entre tabs y stacks mediante gestos y toques.
 * ===========================================================
 */
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { useApariencia } from '../hooks/useApariencia';

import { LoginScreen } from '../screens/Auth/LoginScreen';
import { RegisterScreen } from '../screens/Auth/RegisterScreen';
import { HomeScreen } from '../screens/Cliente/HomeScreen';
import { ExploreScreen } from '../screens/Cliente/ExploreScreen';
import { FavoritesScreen } from '../screens/Cliente/FavoritesScreen';
import { ProfileScreen } from '../screens/Cliente/ProfileScreen';
import { ZonasScreen } from '../screens/Turismo/ZonasScreen';
import { HotelesScreen } from '../screens/Turismo/HotelesScreen';
import { RestaurantesScreen } from '../screens/Turismo/RestaurantesScreen';
import { PlaceDetailScreen } from '../screens/Turismo/PlaceDetailScreen';
import { DashboardScreen } from '../screens/Admin/Dashboard/DashboardScreen';
import { AdminCategoriasScreen } from '../screens/Admin/Categorias/AdminCategoriasScreen';
import { AdminSubcategoriasScreen } from '../screens/Admin/Categorias/AdminSubcategoriasScreen';
import { AdminLugaresScreen } from '../screens/Admin/Lugares/AdminLugaresScreen';
import { AdminComentariosScreen } from '../screens/Admin/Comentarios/AdminComentariosScreen';
// === BIBLIOTECA MULTIMEDIA ===
import { BibliotecaListScreen } from '../screens/Admin/Biblioteca/BibliotecaListScreen';
import { BibliotecaFormScreen } from '../screens/Admin/Biblioteca/BibliotecaFormScreen';
// === CONFIGURACIÓN ===
import { ConfiguracionScreen } from '../screens/Admin/Configuracion/ConfiguracionScreen';
import { HistorialScreen } from '../screens/Admin/Configuracion/HistorialScreen';
// === APARIENCIA ===
import { BrandingScreen } from '../screens/Admin/Apariencia/BrandingScreen';
import { TemasScreen } from '../screens/Admin/Apariencia/TemasScreen';
import { PersonalizacionScreen } from '../screens/Admin/Apariencia/PersonalizacionScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const AuthStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

const TabIcon = ({ label, focused }: { label: string; focused: boolean }) => {
  const { getBranding } = useApariencia();
  const iconMap: Record<string, string> = {
    Inicio: getBranding('icon_home', '🏠'),
    Populares: getBranding('icon_rating', '⭐'),
    Favoritos: getBranding('icon_favorites_empty', '❤️'),
    Perfil: getBranding('icon_profile', '👤'),
  };
  return (
    <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>
      {iconMap[label] || '📌'}
    </Text>
  );
};

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const AdminNavigator = () => (
  <AdminStack.Navigator screenOptions={{
    headerStyle: { backgroundColor: Colors.admin },
    headerTintColor: Colors.textOnPrimary,
  }}>
    <AdminStack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Admin' }} />
    <AdminStack.Screen name="AdminCategorias" component={AdminCategoriasScreen} options={{ title: 'Categorías' }} />
    <AdminStack.Screen name="AdminSubcategorias" component={AdminSubcategoriasScreen} options={{ title: 'Subcategorías' }} />
    <AdminStack.Screen name="AdminLugares" component={AdminLugaresScreen} options={{ title: 'Lugares' }} />
    <AdminStack.Screen name="AdminComentarios" component={AdminComentariosScreen} options={{ title: 'Comentarios' }} />
    <AdminStack.Screen name="BibliotecaList" component={BibliotecaListScreen} options={{ title: 'Biblioteca Multimedia' }} />
    <AdminStack.Screen name="BibliotecaForm" component={BibliotecaFormScreen} options={{ title: 'Recurso' }} />
    <AdminStack.Screen name="Configuracion" component={ConfiguracionScreen} options={{ title: 'Configuración' }} />
    <AdminStack.Screen name="ConfigHistorial" component={HistorialScreen} options={{ title: 'Historial' }} />
    <AdminStack.Screen name="Branding" component={BrandingScreen} options={{ title: 'Branding' }} />
    <AdminStack.Screen name="Temas" component={TemasScreen} options={{ title: 'Temas' }} />
    <AdminStack.Screen name="Personalizacion" component={PersonalizacionScreen} options={{ title: 'Personalización' }} />
  </AdminStack.Navigator>
);

const MainNavigator = () => {
  const { isAdmin } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        headerShown: false,
        tabBarStyle: {
          paddingBottom: Platform.OS === 'android' ? insets.bottom || 8 : insets.bottom,
          paddingTop: 6,
          height: (Platform.OS === 'android' ? 56 : 50) + (insets.bottom || 0),
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeStackScreen} />
      <Tab.Screen name="Populares" component={ExploreStackScreen} />
      <Tab.Screen name="Favoritos" component={FavoritesStackScreen} />
      <Tab.Screen name="Perfil" component={ProfileStackScreen} />
    </Tab.Navigator>
  );
};

const HomeStack = createNativeStackNavigator();
const HomeStackScreen = () => (
  <HomeStack.Navigator>
    <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
    <HomeStack.Screen name="Zonas" component={ZonasScreen} options={{ title: 'Zonas Turísticas' }} />
    <HomeStack.Screen name="Hoteles" component={HotelesScreen} options={{ title: 'Hoteles' }} />
    <HomeStack.Screen name="Restaurantes" component={RestaurantesScreen} options={{ title: 'Restaurantes' }} />
    <HomeStack.Screen name="LugarDetalle" component={PlaceDetailScreen} options={{ title: 'Detalle' }} />
  </HomeStack.Navigator>
);

const ExploreStack = createNativeStackNavigator();
const ExploreStackScreen = () => (
  <ExploreStack.Navigator>
    <ExploreStack.Screen name="ExploreMain" component={ExploreScreen} options={{ headerShown: false }} />
    <ExploreStack.Screen name="LugarDetalle" component={PlaceDetailScreen} options={{ title: 'Detalle' }} />
  </ExploreStack.Navigator>
);

const FavoritesStack = createNativeStackNavigator();
const FavoritesStackScreen = () => (
  <FavoritesStack.Navigator>
    <FavoritesStack.Screen name="FavoritesMain" component={FavoritesScreen} options={{ title: 'Favoritos' }} />
    <FavoritesStack.Screen name="LugarDetalle" component={PlaceDetailScreen} options={{ title: 'Detalle' }} />
  </FavoritesStack.Navigator>
);

const ProfileStackNav = createNativeStackNavigator();
const ProfileStackScreen = () => (
  <ProfileStackNav.Navigator>
    <ProfileStackNav.Screen name="ProfileMain" component={ProfileScreen} options={{ title: 'Perfil' }} />
    <ProfileStackNav.Screen name="AdminPanel" component={AdminNavigator} options={{ headerShown: false }} />
  </ProfileStackNav.Navigator>
);

export const AppNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={MainNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};
