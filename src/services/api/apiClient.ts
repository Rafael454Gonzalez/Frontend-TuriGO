/**
 * ===========================================================
 * Archivo: apiClient.ts
 * ===========================================================
 *
 * Descripción:
 *   Cliente HTTP base para toda la comunicación con el
 *   backend. Configura Axios con la URL base, timeout,
 *   interceptores de autenticación y manejo de errores 401.
 *
 * Responsabilidad interna:
 *   - Crear una instancia de Axios con configuración común.
 *   - Interceptor de request: agregar token Bearer desde
 *     AsyncStorage a cada petición.
 *   - Interceptor de response: limpiar almacenamiento si se
 *     recibe un error 401 (no autorizado).
 *
 * Otros archivos que lo utilizan:
 *   - src/services/api/authApi.ts
 *   - src/services/api/turismoApi.ts
 *   - src/services/api/favoritosApi.ts
 *   - src/services/api/adminApi.ts
 *
 * En qué momento entra en funcionamiento:
 *   Desde el inicio de la app, cada vez que cualquier
 *   servicio realiza una petición HTTP al backend.
 * ===========================================================
 */
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config/api';
import { StorageKeys } from '../../constants/storage';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(StorageKeys.AUTH_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove([StorageKeys.AUTH_TOKEN, StorageKeys.USER_DATA]);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
