// ===========================================================
// types/Carrito.ts — Elementos del carrito de reservas
// ===========================================================
import type { Producto } from './Producto';

// Lo que se guarda en el carrito: solo el id y la cantidad de días.
// (Los datos del salón se buscan en la API, así siempre están actualizados)
export interface ItemCarrito {
  productoId: number; // id numérico generado por MySQL
  cantidad: number; // días reservados
}

// El item ya "armado" para mostrarlo en pantalla
export interface ItemCarritoDetalle {
  producto: Producto;
  cantidad: number;
  precioUnitario: number; // precio de oferta si existe, si no el normal
  subtotal: number;
}
