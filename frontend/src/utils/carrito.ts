// ===========================================================
// utils/carrito.ts — Cálculos del carrito (funciones puras)
// ===========================================================
import type { ItemCarrito, ItemCarritoDetalle } from '../types/Carrito';
import type { Producto } from '../types/Producto';
import { precioFinal } from './formato';

// Junta los items del carrito (id + cantidad) con los datos del salón.
// Si un salón ya no existe en la API (lo borró el admin), se omite.
export function armarDetalle(items: ItemCarrito[], productos: Producto[]): ItemCarritoDetalle[] {
  const detalle: ItemCarritoDetalle[] = [];
  for (const item of items) {
    const producto = productos.find((p) => p.id === item.productoId);
    if (!producto) continue;
    const precioUnitario = precioFinal(producto);
    detalle.push({ producto, cantidad: item.cantidad, precioUnitario, subtotal: precioUnitario * item.cantidad });
  }
  return detalle;
}

// reduce: suma todos los subtotales en un solo número
export function calcularTotal(detalle: ItemCarritoDetalle[]): number {
  return detalle.reduce((total, item) => total + item.subtotal, 0);
}

// Convierte el carrito en lo que se envía a POST /api/ordenes: solo id y cantidad.
// El precio NO se envía: el backend lo toma de la BD.
export function aItemsSolicitud(detalle: ItemCarritoDetalle[]): { productoId: number; cantidad: number }[] {
  return detalle.map((item) => ({ productoId: item.producto.id, cantidad: item.cantidad }));
}
