// ===========================================================
// services/ordenes.ts — API de ÓRDENES (reservas) en Spring Boot
//   POST   /api/ordenes             -> crearOrden: reserva + pago simulado (usuario con sesión)
//   GET    /api/ordenes/mias        -> obtenerMisOrdenes (las del token)
//   GET    /api/ordenes/:id         -> obtenerOrdenPorId (dueño o admin)
//   GET    /api/ordenes             -> obtenerOrdenes (ADMIN)
//   PATCH  /api/ordenes/:id/estado  -> actualizarEstadoOrden (ADMIN)
//   DELETE /api/ordenes/:id         -> eliminarOrden (ADMIN)
// ===========================================================
import type { EstadoOrden, Orden, SolicitudOrden } from '../types/Orden';
import { peticion } from './http';

// GET: todas las órdenes (panel admin). El backend ya las entrega de la más reciente a la más antigua
export function obtenerOrdenes(): Promise<Orden[]> {
  return peticion<Orden[]>('/ordenes', 'obtener las órdenes');
}

// GET por id (findById): para la vista "Compra exitosa"
export function obtenerOrdenPorId(id: number): Promise<Orden> {
  return peticion<Orden>(`/ordenes/${id}`, 'obtener la orden');
}

// GET: las órdenes del usuario conectado ("Mis reservas"). El dueño sale del token
export function obtenerMisOrdenes(): Promise<Orden[]> {
  return peticion<Orden[]>('/ordenes/mias', 'obtener tus reservas');
}

// POST: el backend calcula el total, procesa el pago simulado y guarda la orden.
// Devuelve la orden con estado "pagada" o "rechazada" (ambas con 201).
export function crearOrden(solicitud: SolicitudOrden): Promise<Orden> {
  return peticion<Orden>('/ordenes', 'registrar la reserva', { method: 'POST', body: solicitud });
}

// PATCH: el admin cambia solo el estado (ej: pagada -> cancelada)
export function actualizarEstadoOrden(id: number, estado: EstadoOrden): Promise<Orden> {
  return peticion<Orden>(`/ordenes/${id}/estado`, 'actualizar el estado de la orden', {
    method: 'PATCH',
    body: { estado },
  });
}

// DELETE: eliminar
export function eliminarOrden(id: number): Promise<void> {
  return peticion<void>(`/ordenes/${id}`, 'eliminar la orden', { method: 'DELETE' });
}
