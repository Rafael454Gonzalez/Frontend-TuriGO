/**
 * ===========================================================
 * Archivo: ZonasScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de listado de zonas turísticas. Es una
 *   envoltura simple sobre LugarListScreen con el tipo
 *   "zonas" predefinido.
 *
 * Responsabilidad:
 *   Configurar LugarListScreen para mostrar zonas.
 *
 * Ubicación en la aplicación:
 *   - HomeStack, accesible desde HomeScreen (opción
 *     "Zonas Turísticas").
 *
 * Funcionalidades:
 *   - Listado completo de zonas con búsqueda y filtros.
 *
 * Componentes hijos que utiliza:
 *   - LugarListScreen
 *
 * Estados que administra:
 *   - Ninguno (delega todo a LugarListScreen).
 * ===========================================================
 */
import React from 'react';
import { LugarListScreen } from '../Turismo/LugarListScreen';

export const ZonasScreen = ({ navigation }: any) => (
  <LugarListScreen tipo="zonas" titulo="Zonas Turísticas" navigation={navigation} />
);
