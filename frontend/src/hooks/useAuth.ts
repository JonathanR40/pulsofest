// ===========================================================
// hooks/useAuth.ts — Hook personalizado para leer la sesión
// Uso: const { sesion, iniciarSesion, cerrarSesion } = useAuth();
// ===========================================================
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import type { AuthContexto } from '../context/AuthContext';

export function useAuth(): AuthContexto {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    // Error de programación: el componente quedó fuera de <AuthProvider>
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return contexto;
}
