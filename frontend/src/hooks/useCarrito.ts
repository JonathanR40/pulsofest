// ===========================================================
// hooks/useCarrito.ts — Hook personalizado para usar el carrito
// Uso: const { items, agregar, vaciar } = useCarrito();
// ===========================================================
import { useContext } from 'react';
import { CarritoContext } from '../context/CarritoContext';
import type { CarritoContexto } from '../context/CarritoContext';

export function useCarrito(): CarritoContexto {
  const contexto = useContext(CarritoContext);
  if (!contexto) {
    throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
  }
  return contexto;
}
