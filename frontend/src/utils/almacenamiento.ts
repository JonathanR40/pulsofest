// ===========================================================
// utils/almacenamiento.ts — Lectura y escritura en localStorage
//
// Los DATOS del negocio (salones, usuarios, órdenes) viven en MySQL (API Spring Boot).
// En localStorage solo guardamos cosas del navegador: la sesión, los tokens JWT y el carrito.
// Equivale a pfLeer / pfGuardar del antiguo data.js.
// ===========================================================

// Claves usadas en localStorage (prefijo pf_ = PulsoFest)
export const CLAVES = {
  SESION: 'pf_sesion', // datos públicos del usuario conectado
  TOKEN_ACCESO: 'pf_token_acceso', // JWT corto (30 min) que va en cada petición
  TOKEN_RENOVACION: 'pf_token_renovacion', // JWT largo (7 días) para pedir uno nuevo
  CARRITO: 'pf_carrito', // se completa con el id del usuario: pf_carrito_2
} as const;

// Genérico <T>: el que llama decide qué tipo espera recibir
export function leer<T>(clave: string, porDefecto: T): T {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? (JSON.parse(texto) as T) : porDefecto;
  } catch {
    // JSON dañado o localStorage bloqueado: se usa el valor por defecto
    return porDefecto;
  }
}

export function guardar<T>(clave: string, valor: T): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Si el navegador no permite guardar, la app sigue funcionando en memoria
  }
}

export function eliminar(clave: string): void {
  try {
    localStorage.removeItem(clave);
  } catch {
    // sin acción
  }
}
