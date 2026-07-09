/**
 * ===========================================================
 * Archivo: storage.ts
 * ===========================================================
 *
 * Descripción:
 *   Servicio de almacenamiento local. Encapsula las
 *   operaciones de AsyncStorage para token y datos de
 *   usuario.
 *
 * Responsabilidad interna:
 *   Proveer métodos get/set/remove para el token JWT y
 *   los datos del usuario, además de un método clear
 *   que elimina ambos.
 *
 * Otros archivos que lo utilizan:
 *   - src/context/AuthContext.tsx
 *
 * En qué momento entra en funcionamiento:
 *   Durante la autenticación (login, registro, logout)
 *   y al cargar la sesión almacenada al iniciar la app.
 * ===========================================================
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../../constants/storage';

export const storage = {
  getToken: async () => AsyncStorage.getItem(StorageKeys.AUTH_TOKEN),

  setToken: async (token: string) =>
    AsyncStorage.setItem(StorageKeys.AUTH_TOKEN, token),

  removeToken: async () =>
    AsyncStorage.removeItem(StorageKeys.AUTH_TOKEN),

  getUser: async () => {
    const data = await AsyncStorage.getItem(StorageKeys.USER_DATA);
    return data ? JSON.parse(data) : null;
  },

  setUser: async (user: any) =>
    AsyncStorage.setItem(StorageKeys.USER_DATA, JSON.stringify(user)),

  removeUser: async () =>
    AsyncStorage.removeItem(StorageKeys.USER_DATA),

  clear: async () =>
    AsyncStorage.multiRemove([StorageKeys.AUTH_TOKEN, StorageKeys.USER_DATA]),
};
