// ===========================================================
// utils/constantes.ts — Valores fijos compartidos por varios componentes
// (separados de los componentes para respetar la regla de ESLint
//  "react-refresh/only-export-components")
// ===========================================================
import type { EstadoOrden, MetodoPago } from '../types/Orden';

// Nombre legible de cada método de pago
export const NOMBRE_METODO: Record<MetodoPago, string> = {
  credito: 'Crédito',
  debito: 'Débito',
  transferencia: 'Transferencia',
};

// Clase de Bootstrap (color) para cada estado de orden
export const COLOR_ESTADO: Record<EstadoOrden, string> = {
  pagada: 'text-bg-success',
  rechazada: 'text-bg-danger',
  cancelada: 'text-bg-secondary',
};

// Íconos de Bootstrap Icons sugeridos para las categorías
export const ICONOS_SUGERIDOS = [
  'bi-water', 'bi-cup-straw', 'bi-balloon-heart', 'bi-mortarboard', 'bi-soundwave',
  'bi-stars', 'bi-music-note-beamed', 'bi-gift', 'bi-heart', 'bi-sun', 'bi-camera', 'bi-trophy',
];
