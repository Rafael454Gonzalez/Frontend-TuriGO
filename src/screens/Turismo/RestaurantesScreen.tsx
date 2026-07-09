/**
 * ===========================================================
 * Archivo: RestaurantesScreen.tsx
 * ===========================================================
 *
 * Descripción:
 *   Pantalla de listado de restaurantes. Es una envoltura
 *   simple sobre LugarListScreen con el tipo "restaurantes"
 *   predefinido.
 *
 * Responsabilidad:
 *   Configurar LugarListScreen para mostrar restaurantes.
 *
 * Ubicación en la aplicación:
 *   - HomeStack, accesible desde HomeScreen (opción
 *     "Restaurantes").
 *
 * Funcionalidades:
 *   - Listado completo de restaurantes con búsqueda y filtros.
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

export const RestaurantesScreen = ({ navigation }: any) => (
  <LugarListScreen tipo="restaurantes" titulo="Restaurantes" navigation={navigation} />
);
