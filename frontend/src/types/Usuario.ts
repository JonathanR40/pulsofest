// ===========================================================
// types/Usuario.ts — Usuarios y sesión
// ===========================================================

// Unión (|): el rol solo puede ser uno de estos dos textos
export type Rol = 'admin' | 'usuario';

// Así llega un usuario desde la API (Spring Boot).
// La contraseña NUNCA viaja de vuelta: el hash BCrypt se queda en MySQL.
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  telefono?: string;
}

// La sesión guardada en el navegador es el mismo usuario (sin datos secretos)
export type SesionUsuario = Usuario;

// Datos que escribe una persona en un formulario (registro o admin).
// La contraseña viaja en texto plano SOLO dentro de la petición HTTPS/HTTP a la API,
// que la convierte a hash BCrypt antes de guardarla.
export interface DatosUsuarioFormulario {
  nombre: string;
  email: string;
  password: string; // vacío al editar = mantener la contraseña actual
  rol: Rol;
  telefono?: string;
}

// Respuesta de /api/auth/login, /register y /refresh
export interface AuthRespuesta {
  accessToken: string; // va en cada petición (30 min)
  refreshToken: string; // solo sirve para pedir tokens nuevos (7 días)
  expiraEnSegundos: number;
  usuario: Usuario;
}
