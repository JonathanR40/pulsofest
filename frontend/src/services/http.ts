// ===========================================================
// services/http.ts — Cliente HTTP compartido por todos los services
//
// Todos los services hablan con la API de Spring Boot:
//   - Desarrollo: http://localhost:8080/api       (valor por defecto)
//   - Producción: VITE_API_URL de .env.production (ej: http://IP-ELASTICA/api)
//
// Se encarga de:
//   1. Agregar el token JWT (Authorization: Bearer ...) a cada petición.
//   2. RENOVAR el token automáticamente: si la API responde 401 (token de acceso
//      vencido), pide un par nuevo en /auth/refresh y repite la petición UNA vez.
//   3. Convertir los errores del backend ({status, message, errors}) en ErrorApi.
// ===========================================================
import type { AuthRespuesta } from '../types/Usuario';
import { CLAVES, eliminar, guardar, leer } from '../utils/almacenamiento';

// import.meta.env lo completa Vite al compilar. El "?." evita un error cuando el
// código corre fuera de Vite (las pruebas con Karma/webpack), donde env no existe.
export const API: string = import.meta.env?.VITE_API_URL ?? 'http://localhost:8080/api';

// ---------- Error con la información que manda el backend ----------
export class ErrorApi extends Error {
  readonly status: number; // código HTTP: 400, 401, 403, 404, 409...
  readonly errores: Record<string, string>; // errores por campo (validaciones de @Valid)

  constructor(status: number, mensaje: string, errores: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.errores = errores;
  }
}

// ---------- Tokens en localStorage (para que la sesión sobreviva a F5) ----------
export function obtenerTokenAcceso(): string | null {
  return leer<string | null>(CLAVES.TOKEN_ACCESO, null);
}

export function obtenerTokenRenovacion(): string | null {
  return leer<string | null>(CLAVES.TOKEN_RENOVACION, null);
}

export function guardarTokens(respuesta: Pick<AuthRespuesta, 'accessToken' | 'refreshToken'>): void {
  guardar(CLAVES.TOKEN_ACCESO, respuesta.accessToken);
  guardar(CLAVES.TOKEN_RENOVACION, respuesta.refreshToken);
}

export function borrarTokens(): void {
  eliminar(CLAVES.TOKEN_ACCESO);
  eliminar(CLAVES.TOKEN_RENOVACION);
}

// ---------- Aviso de "sesión expirada" ----------
// AuthProvider registra aquí qué hacer cuando ya no se puede renovar
// (cerrar la sesión en pantalla). Se guarda en una variable para no crear
// una dependencia circular entre services y context.
let alNoAutorizado: (() => void) | null = null;

export function registrarAlNoAutorizado(funcion: (() => void) | null): void {
  alNoAutorizado = funcion;
}

// ---------- Renovación del token ----------
// Si varias peticiones reciben 401 a la vez, todas esperan la MISMA renovación
// (el backend rota el refresh token: usarlo dos veces fallaría).
let renovacionEnCurso: Promise<boolean> | null = null;

export function renovarTokens(): Promise<boolean> {
  if (!renovacionEnCurso) {
    renovacionEnCurso = (async () => {
      const refreshToken = obtenerTokenRenovacion();
      if (!refreshToken) return false;
      try {
        const res = await fetch(`${API}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) return false;
        const datos = (await res.json()) as AuthRespuesta;
        guardarTokens(datos);
        guardar(CLAVES.SESION, datos.usuario); // por si cambió el nombre o el rol
        return true;
      } catch {
        return false;
      }
    })().finally(() => {
      renovacionEnCurso = null;
    });
  }
  return renovacionEnCurso;
}

// ---------- Petición genérica ----------
export interface OpcionesPeticion {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown; // se envía como JSON
  // false en login/registro/refresh: un 401 ahí significa "credenciales malas",
  // no "token vencido", así que no se intenta renovar.
  conSesion?: boolean;
}

// accion se usa para armar un mensaje si el backend no manda uno (ej: "obtener los salones")
export async function peticion<T>(ruta: string, accion: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const { method = 'GET', body, conSesion = true } = opciones;

  const ejecutar = (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = conSesion ? obtenerTokenAcceso() : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`${API}${ruta}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  };

  let res: Response;
  try {
    res = await ejecutar();
    // 401 con sesión = token vencido: se renueva y se repite la petición una sola vez
    if (res.status === 401 && conSesion && obtenerTokenRenovacion()) {
      if (await renovarTokens()) {
        res = await ejecutar();
      }
    }
  } catch {
    // fetch solo lanza error cuando NO hay respuesta (API apagada, sin internet, CORS)
    throw new ErrorApi(0, `No se pudo conectar con el servidor al ${accion}. Revisa que la API esté encendida.`);
  }

  if (res.status === 401 && conSesion && obtenerTokenAcceso()) {
    // No se pudo renovar: la sesión terminó
    borrarTokens();
    alNoAutorizado?.();
  }

  if (!res.ok) {
    throw await crearError(res, accion);
  }

  // 204 No Content (DELETE): no hay cuerpo que leer
  if (res.status === 204) return undefined as T;
  const texto = await res.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

// Convierte la respuesta de error del backend en ErrorApi
async function crearError(res: Response, accion: string): Promise<ErrorApi> {
  let mensaje = `Error ${res.status} al ${accion}`;
  let errores: Record<string, string> = {};
  try {
    const datos = (await res.json()) as { message?: string; errors?: Record<string, string> };
    if (datos.message) mensaje = datos.message;
    if (datos.errors) errores = datos.errors;
  } catch {
    // respuesta sin JSON: se mantiene el mensaje genérico
  }
  return new ErrorApi(res.status, mensaje, errores);
}

// Devuelve un texto apto para mostrar al usuario a partir de cualquier error
export function mensajeDeError(error: unknown, porDefecto = 'Ocurrió un error inesperado.'): string {
  return error instanceof Error && error.message ? error.message : porDefecto;
}
