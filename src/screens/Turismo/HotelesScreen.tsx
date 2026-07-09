/**
 * ===========================================================
 * Archivo: HotelesScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de listado de hoteles. Es una envoltura
 *   simple sobre LugarListScreen con el tipo "hoteles"
 *   predefinido.
 *
 * Responsabilidad:
 *   Configurar LugarListScreen para mostrar hoteles.
 *
 * Ubicación en la aplicación:
 *   - HomeStack, accesible desde HomeScreen (opción
 *     "Hoteles").
 *
 * Funcionalidades:
 *   - Listado completo de hoteles con búsqueda y filtros.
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

export const HotelesScreen = ({ navigation }: any) => (
  <LugarListScreen tipo="hoteles" titulo="Hoteles" navigation={navigation} />
);
