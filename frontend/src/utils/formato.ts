// ===========================================================
// utils/formato.ts — Funciones puras para mostrar datos
// "Puras" = misma entrada, misma salida; no tocan la API ni el estado.
// Por eso son las más fáciles de probar (tests/utils/formato.spec.ts).
// ===========================================================
import type { Producto } from '../types/Producto';

// 19990 -> "$19.990" (formato chileno). Reemplaza a pfFormatoPrecio de data.js
export function formatoPrecio(valor: number): string {
  return '$' + Math.round(valor).toLocaleString('es-CL');
}

// "2026-12-12" -> "12-12-2026"  /  "2026-11-02T18:30:00Z" -> fecha local
export function formatoFecha(fecha: string): string {
  // Una fecha "AAAA-MM-DD" se arma a mano para que no se corra un día por la zona horaria
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (soloFecha) {
    const [, anio, mes, dia] = soloFecha;
    return `${dia}-${mes}-${anio}`;
  }
  const fechaObj = new Date(fecha);
  if (Number.isNaN(fechaObj.getTime())) return fecha; // si no es una fecha válida, se muestra tal cual
  return fechaObj.toLocaleDateString('es-CL');
}

// ¿El salón tiene una oferta válida? (precioOferta existe y es menor al precio normal)
export function tieneOferta(producto: Producto): boolean {
  return producto.precioOferta !== undefined && producto.precioOferta > 0 && producto.precioOferta < producto.precio;
}

// Precio que realmente se cobra: el de oferta si existe, si no el normal
export function precioFinal(producto: Producto): number {
  return tieneOferta(producto) ? (producto.precioOferta as number) : producto.precio;
}

// Porcentaje de descuento redondeado: 620000 -> 540000 = 13
export function porcentajeDescuento(producto: Producto): number {
  if (!tieneOferta(producto)) return 0;
  return Math.round((1 - precioFinal(producto) / producto.precio) * 100);
}

// Decide si el texto sobre un color de fondo debe ser oscuro o blanco (legibilidad).
// Usa la "luminancia" del color: los colores claros (amarillo) llevan texto oscuro.
export function colorTextoSobre(colorHex: string): string {
  const hex = colorHex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return '#ffffff';
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminancia > 0.6 ? '#241335' : '#ffffff';
}

// Imagen por defecto cuando un salón no tiene foto.
// Se usa || (y no ??) porque también queremos cubrir el texto vacío "".
export function imagenDe(producto: Producto): string {
  return producto.imagen || '/img/sin-imagen.svg';
}
