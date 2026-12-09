// ===========================================================
// types/Pago.ts — Datos del pago simulado
// El pago lo procesa el BACKEND (PagoService.java). El número completo
// y el CVV viajan solo en esa petición: la BD guarda únicamente los últimos 4.
// ===========================================================
import type { MetodoPago } from './Orden';

export interface DatosPago {
  metodo: MetodoPago;
  titular?: string; // los campos de tarjeta son opcionales:
  numeroTarjeta?: string; // con transferencia no se piden
  vencimiento?: string; // formato "MM/AA"
  cvv?: string;
}
