// ===========================================================
// services/usuarios.ts — API de USUARIOS (solo ADMIN) en Spring Boot
//   GET /api/usuarios · GET /api/usuarios/:id · POST · PUT /:id · DELETE /:id
//
// La contraseña se envía en texto plano dentro de la petición y el BACKEND
// la convierte a hash BCrypt. La API nunca devuelve la contraseña ni el hash.
// ===========================================================
import type { DatosUsuarioFormulario, Usuario } from '../types/Usuario';
import { peticion } from './http';

// Lo que espera UsuarioRequest.java
function aSolicitud(datos: DatosUsuarioFormulario) {
  return {
    nombre: datos.nombre.trim(),
    email: datos.email.trim().toLowerCase(),
    password: datos.password ? datos.password : null, // null al editar = mantener la actual
    rol: datos.rol,
    telefono: datos.telefono?.trim() || null,
  };
}

// GET: todos los usuarios
export function obtenerUsuarios(): Promise<Usuario[]> {
  return peticion<Usuario[]>('/usuarios', 'obtener los usuarios');
}

// GET por id (findById)
export function obtenerUsuarioPorId(id: number): Promise<Usuario> {
  return peticion<Usuario>(`/usuarios/${id}`, 'obtener el usuario');
}

// POST: crea un usuario (409 si el correo ya existe)
export function crearUsuario(datos: DatosUsuarioFormulario): Promise<Usuario> {
  return peticion<Usuario>('/usuarios', 'crear el usuario', { method: 'POST', body: aSolicitud(datos) });
}

// PUT: actualiza un usuario. Si la contraseña viene vacía, el backend mantiene la anterior
export function actualizarUsuario(id: number, datos: DatosUsuarioFormulario): Promise<Usuario> {
  return peticion<Usuario>(`/usuarios/${id}`, 'actualizar el usuario', { method: 'PUT', body: aSolicitud(datos) });
}

// DELETE: eliminar (el backend impide borrarse a sí mismo o borrar usuarios con reservas)
export function eliminarUsuario(id: number): Promise<void> {
  return peticion<void>(`/usuarios/${id}`, 'eliminar el usuario', { method: 'DELETE' });
}
