// ===========================================================
// context/AuthProvider.tsx — Componente que maneja la sesión con JWT
//
// - Al iniciar sesión guarda los tokens (http.ts) y los datos públicos del usuario.
// - Al recargar la página (F5) la sesión se recupera de localStorage y se
//   VALIDA contra el backend con GET /api/auth/me (si el token de acceso venció,
//   http.ts lo renueva solo con el refresh token).
// - Si ya no se puede renovar (refresh vencido), la sesión se cierra sola.
// ===========================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import type { AuthContexto } from './AuthContext';
import { iniciarSesion as iniciarSesionApi, obtenerUsuarioActual, registrarUsuario } from '../services/auth';
import type { DatosRegistro } from '../services/auth';
import { borrarTokens, ErrorApi, obtenerTokenAcceso, registrarAlNoAutorizado } from '../services/http';
import type { SesionUsuario } from '../types/Usuario';
import { CLAVES, eliminar, guardar, leer } from '../utils/almacenamiento';

interface Props {
  children: ReactNode;
}

// Sesión inicial: solo se recupera si además existe el token (sin token no sirve)
function sesionGuardada(): SesionUsuario | null {
  return obtenerTokenAcceso() ? leer<SesionUsuario | null>(CLAVES.SESION, null) : null;
}

export function AuthProvider({ children }: Props) {
  // La función () => ... hace que localStorage se lea solo la primera vez.
  const [sesion, setSesion] = useState<SesionUsuario | null>(sesionGuardada);

  const cerrarSesion = useCallback(() => {
    borrarTokens();
    eliminar(CLAVES.SESION);
    setSesion(null);
  }, []);

  // Si http.ts no logra renovar el token, avisa aquí y se cierra la sesión en pantalla
  useEffect(() => {
    registrarAlNoAutorizado(() => {
      eliminar(CLAVES.SESION);
      setSesion(null);
    });
    return () => registrarAlNoAutorizado(null);
  }, []);

  // Al montar (F5): confirma con el backend que el token sigue siendo válido
  // y actualiza nombre/rol por si el admin los cambió.
  useEffect(() => {
    if (!obtenerTokenAcceso()) return;
    let activo = true;
    obtenerUsuarioActual()
      .then((usuario) => {
        // Si mientras tanto se cerró la sesión (ya no hay token), no se vuelve a guardar
        if (!activo || !obtenerTokenAcceso()) return;
        guardar(CLAVES.SESION, usuario);
        setSesion(usuario);
      })
      .catch((error: unknown) => {
        // 401/404 = token inválido o usuario eliminado -> fuera.
        // Si la API no responde (status 0) se mantiene la sesión guardada.
        if (activo && error instanceof ErrorApi && error.status !== 0) {
          borrarTokens();
          eliminar(CLAVES.SESION);
          setSesion(null);
        }
      });
    return () => {
      activo = false;
    };
  }, []);

  // useCallback: recuerda la función entre renders (no se crea una nueva cada vez)
  const iniciarSesion = useCallback(async (email: string, password: string) => {
    const nuevaSesion = await iniciarSesionApi(email, password); // 1. la API valida y entrega tokens
    guardar(CLAVES.SESION, nuevaSesion); // 2. se guarda en el navegador
    setSesion(nuevaSesion); // 3. después el estado (redibuja el navbar, etc.)
    return nuevaSesion;
  }, []);

  const registrar = useCallback(async (datos: DatosRegistro) => {
    const nuevaSesion = await registrarUsuario(datos);
    guardar(CLAVES.SESION, nuevaSesion);
    setSesion(nuevaSesion);
    return nuevaSesion;
  }, []);

  const valor = useMemo<AuthContexto>(
    () => ({ sesion, iniciarSesion, registrar, cerrarSesion }),
    [sesion, iniciarSesion, registrar, cerrarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
