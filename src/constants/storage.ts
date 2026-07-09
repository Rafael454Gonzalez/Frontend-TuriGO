/**
 * ===========================================================
 * Archivo: storage.ts
 * ===========================================================
 *
 * Descripción:
 *   Constantes que definen las claves utilizadas para
 *   almacenar datos en AsyncStorage.
 *
 * Responsabilidad interna:
 *   Centralizar los nombres de las claves de almacenamiento
 *   local para evitar errores tipográficos y facilitar el
 *   mantenimiento.
 *
 * Otros archivos que lo utilizan:
 *   - src/services/api/apiClient.ts
 *   - src/services/storage/storage.ts
 *   - Cualquier módulo que lea/escriba datos locales.
 *
 * En qué momento entra en funcionamiento:
 *   Cuando los servicios de almacenamiento o autenticación
 *   necesitan persistir o recuperar información del dispositivo.
 * ===========================================================
 */
export const StorageKeys = {
  AUTH_TOKEN: '@turigo/auth_token',
  USER_DATA: '@turigo/user_data',
  THEME: '@turigo/theme',
};
