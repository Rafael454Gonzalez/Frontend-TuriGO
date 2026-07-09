/**
 * ===========================================================
 * Archivo: AuthContext.tsx
 * ===========================================================
 *
 * Descripción:
 *   Contexto de autenticación global. Administra el estado
 *   del usuario, token y sesión en toda la aplicación.
 *
 * Responsabilidad interna:
 *   - Proveer estado global de autenticación (user, token,
 *     isLoading, isAuthenticated, isAdmin).
 *   - Exponer funciones login, register, logout, updateUser.
 *   - Cargar sesión persistida desde AsyncStorage al iniciar.
 *
 * Componentes hijos que utiliza:
 *   - AuthContext.Provider (envuelve toda la app en App.js)
 *
 * Estados que administra:
 *   - user: datos del usuario autenticado o null.
 *   - token: JWT actual o null.
 *   - isLoading: true mientras se restaura la sesión.
 *
 * Acciones del usuario:
 *   - Iniciar sesión (login)
 *   - Registrarse (register)
 *   - Cerrar sesión (logout)
 *
 * Otros archivos que lo utilizan:
 *   - src/navigation/AppNavigator.tsx (useAuth)
 *   - src/screens/Auth/LoginScreen.tsx
 *   - src/screens/Auth/RegisterScreen.tsx
 *   - src/screens/Cliente/HomeScreen.tsx
 *   - src/screens/Cliente/FavoritesScreen.tsx
 *   - src/screens/Cliente/ProfileScreen.tsx
 *   - App.js (AuthProvider)
 *
 * En qué momento entra en funcionamiento:
 *   Desde el arranque de la app, montado en App.js.
 *   Inmediatamente restaura la sesión previa del usuario.
 * ===========================================================
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authApi } from '../services/api/authApi';
import { storage } from '../services/storage/storage';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (correo: string, password: string) => Promise<void>;
  register: (data: {
    nombres: string;
    usuario: string;
    correo: string;
    password: string;
    telefono?: string;
    latitud?: number;
    longitud?: number;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await storage.getToken();
      const storedUser = await storage.getUser();
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      }
    } catch (error) {
      await storage.clear();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (correo: string, password: string) => {
    const response = await authApi.login(correo, password);
    const { user: userData, token: newToken } = response.data;
    await storage.setToken(newToken);
    await storage.setUser(userData);
    setToken(newToken);
    setUser(userData);
  };

  const register = async (data: {
    nombres: string;
    usuario: string;
    correo: string;
    password: string;
    telefono?: string;
    latitud?: number;
    longitud?: number;
  }) => {
    const response = await authApi.register(data);
    const { user: userData, token: newToken } = response.data;
    await storage.setToken(newToken);
    await storage.setUser(userData);
    setToken(newToken);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
    } finally {
      await storage.clear();
      setToken(null);
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    storage.setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.rol === 'admin',
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
