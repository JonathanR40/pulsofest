// ===========================================================
// context/CarritoContext.ts — Contexto del carrito (qué se comparte)
// El componente que lo llena está en CarritoProvider.tsx
// y se lee con el hook useCarrito() (hooks/useCarrito.ts).
// ===========================================================
import { createContext } from 'react';
import type { ItemCarrito } from '../types/Carrito';

export interface CarritoContexto {
  items: ItemCarrito[];
  cantidadTotal: number; // suma de días de todos los salones (para el contador del navbar)
  agregar: (productoId: number, cantidad?: number) => void;
  quitar: (productoId: number) => void;
  cambiarCantidad: (productoId: number, cantidad: number) => void;
  vaciar: () => void;
}

// null = todavía no hay Provider (useCarrito avisa con un error claro)
export const CarritoContext = createContext<CarritoContexto | null>(null);
