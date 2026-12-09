// ===========================================================
// services/auth.ts — Login, registro, renovación y usuario actual (JWT)
//
//   POST /api/auth/login     -> { accessToken, refreshToken, usuario }
//   POST /api/auth/register  -> igual que login (crea rol "usuario")
//   POST /api/auth/refresh   -> lo usa http.ts cuando el token de acceso vence
//   GET  /api/auth/me        -> valida el token al recargar la página (F5)
//
// La comparación de la contraseña con el hash BCrypt la hace el BACKEND.
// ===========================================================
import type { AuthRespuesta, SesionUsuario } from '../types/Usuario';
import { guardarTokens, peticion } from './http';

// Mismo mensaje que AuthService.java: no revela si el correo existe
export const MENSAJE_CREDENCIALES = 'Correo o contraseña incorrectos.';

export async function iniciarSesion(email: string, password: string): Promise<SesionUsuario> {
  const respuesta = await peticion<AuthRespuesta>('/auth/login', 'iniciar sesión', {
    method: 'POST',
    body: { email: email.trim().toLowerCase(), password },
    conSesion: false,
  });
  guardarTokens(respuesta);
  return respuesta.usuario;
}

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
}

// Registro público: el backend siempre crea cuentas con rol "usuario" (409 si el correo existe)
export async function registrarUsuario(datos: DatosRegistro): Promise<SesionUsuario> {
  const respuesta = await peticion<AuthRespuesta>('/auth/register', 'crear la cuenta', {
    method: 'POST',
    body: {
      nombre: datos.nombre.trim(),
      email: datos.email.trim().toLowerCase(),
      password: datos.password,
      telefono: datos.telefono?.trim() || null,
    },
    conSesion: false,
  });
  guardarTokens(respuesta);
  return respuesta.usuario;
}

// Usuario dueño del token (si el token venció, http.ts lo renueva antes)
export function obtenerUsuarioActual(): Promise<SesionUsuario> {
  return peticion<SesionUsuario>('/auth/me', 'validar la sesión');
}
