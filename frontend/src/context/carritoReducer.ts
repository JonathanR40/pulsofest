// ===========================================================
// context/carritoReducer.ts — Lógica del carrito con useReducer
//
// useReducer (glosario): maneja estado complejo con ACCIONES.
// En vez de muchos setX, se "despacha" una acción y el reducer
// decide cómo queda el nuevo estado:
//   dispatch({ tipo: 'AGREGAR', productoId: 3, cantidad: 1 })
//
// Regla de oro (inmutabilidad): el reducer NUNCA modifica el estado
// anterior; siempre devuelve un objeto/arreglo NUEVO.
// Reemplaza a pfAgregarAlCarrito / pfCambiarCantidad / pfEliminarDelCarrito.
// ===========================================================
import type { ItemCarrito } from '../types/Carrito';

// Máximo de días que se puede reservar un salón en una sola orden
export const MAX_DIAS = 30;

export interface EstadoCarrito {
  clave: string; // clave de localStorage: cada usuario tiene su propio carrito
  items: ItemCarrito[];
}

// Unión de tipos: cada acción tiene su forma propia
export type AccionCarrito =
  | { tipo: 'AGREGAR'; productoId: number; cantidad?: number }
  | { tipo: 'QUITAR'; productoId: number }
  | { tipo: 'CAMBIAR_CANTIDAD'; productoId: number; cantidad: number }
  | { tipo: 'VACIAR' }
  | { tipo: 'CARGAR'; clave: string; items: ItemCarrito[] };

// Mantiene la cantidad entre 1 y MAX_DIAS
function limitar(cantidad: number): number {
  return Math.min(MAX_DIAS, Math.max(1, Math.floor(cantidad)));
}

export function carritoReducer(estado: EstadoCarrito, accion: AccionCarrito): EstadoCarrito {
  switch (accion.tipo) {
    case 'AGREGAR': {
      const cantidad = accion.cantidad ?? 1;
      const existe = estado.items.find((item) => item.productoId === accion.productoId);
      if (existe) {
        // Ya estaba: map crea un arreglo NUEVO sumando la cantidad
        return {
          ...estado,
          items: estado.items.map((item) =>
            item.productoId === accion.productoId ? { ...item, cantidad: limitar(item.cantidad + cantidad) } : item,
          ),
        };
      }
      // No estaba: spread [...] agrega al final sin tocar el arreglo original
      return { ...estado, items: [...estado.items, { productoId: accion.productoId, cantidad: limitar(cantidad) }] };
    }

    case 'QUITAR':
      // filter devuelve un arreglo nuevo sin el salón eliminado
      return { ...estado, items: estado.items.filter((item) => item.productoId !== accion.productoId) };

    case 'CAMBIAR_CANTIDAD':
      // Si la cantidad llega a 0 o menos, el salón sale del carrito
      if (accion.cantidad <= 0) {
        return { ...estado, items: estado.items.filter((item) => item.productoId !== accion.productoId) };
      }
      return {
        ...estado,
        items: estado.items.map((item) =>
          item.productoId === accion.productoId ? { ...item, cantidad: limitar(accion.cantidad) } : item,
        ),
      };

    case 'VACIAR':
      return { ...estado, items: [] };

    case 'CARGAR':
      // Se usa al cambiar de usuario: carga el carrito guardado de esa persona
      return { clave: accion.clave, items: accion.items };

    default:
      return estado;
  }
}
