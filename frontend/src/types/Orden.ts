// ===========================================================
// types/Orden.ts — Órdenes de compra (reservas pagadas o rechazadas)
// La orden la arma y la guarda el BACKEND (Spring Boot): el frontend solo
// envía qué salones quiere, los datos del cliente y el medio de pago.
// ===========================================================
import type { DatosPago } from './Pago';

export type EstadoOrden = 'pagada' | 'rechazada' | 'cancelada';

export type MetodoPago = 'credito' | 'debito' | 'transferencia';

// Copia del salón al momento de comprar (si después cambia el precio, la orden no cambia)
export interface ItemOrden {
  productoId: number;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

// Datos que el cliente escribe en el checkout
export interface DatosCliente {
  nombre: string;
  email: string;
  telefono: string;
  fechaEvento: string; // formato "AAAA-MM-DD"
  comentarios?: string;
}

export interface Orden {
  id: number;
  codigo: string; // código legible para el cliente, ej: "PF-LZ3K9A" (lo genera el backend)
  usuarioId: number;
  cliente: DatosCliente;
  items: ItemOrden[];
  total: number; // calculado por el backend con los precios de la BD
  metodoPago: MetodoPago;
  ultimos4?: string; // solo los últimos 4 dígitos de la tarjeta (nunca la tarjeta completa)
  estado: EstadoOrden;
  motivoRechazo?: string;
  fecha: string; // fecha de compra en formato ISO
}

// Lo que el frontend ENVÍA a POST /api/ordenes.
// No va el precio ni el total: el servidor los calcula (nadie puede "rebajarse" el precio).
export interface SolicitudOrden {
  cliente: DatosCliente;
  items: { productoId: number; cantidad: number }[];
  pago: DatosPago;
}
