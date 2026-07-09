/**
 * ===========================================================
 * Archivo: api.ts
 * ===========================================================
 *
 * Descripción:
 *   Configuración global de la aplicación. Define constantes
 *   de conexión y valores por defecto utilizados en toda la app.
 *
 * Responsabilidad interna:
 *   Proveer la URL base de la API, el nombre de la aplicación
 *   y valores predeterminados (coordenadas, longitud mínima
 *   de contraseña).
 *
 * Otros archivos que lo utilizan:
 *   - src/services/api/apiClient.ts (importa API_URL)
 *   - src/screens/Cliente/ExploreScreen.tsx (importa DEFAULT_LAT, DEFAULT_LNG)
 *
 * En qué momento entra en funcionamiento:
 *   Al iniciar la app, cuando los módulos importan estas
 *   constantes para configurar peticiones HTTP o establecer
 *   valores iniciales.
 * ===========================================================
 */
import { Platform } from 'react-native';

const HOST = Platform.OS === 'android' ? '172.30.103.40' : 'localhost';
export const API_URL = `http://${HOST}:8000/api`;
export const APP_NAME = 'TuriGo';
export const DEFAULT_LAT = -0.9677;
export const DEFAULT_LNG = -80.7089;
export const PASSWORD_MIN_LENGTH = 9;
