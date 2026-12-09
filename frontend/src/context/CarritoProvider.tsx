// ===========================================================
// context/CarritoProvider.tsx — Componente que guarda el carrito
//
// - Usa useReducer con carritoReducer (agregar, quitar, vaciar...).
// - Cada usuario tiene su propio carrito en localStorage: pf_carrito_<id>.
// - Envuelve a la app en App.tsx, así cualquier componente puede usar useCarrito().
// ===========================================================
import { useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import { CarritoContext } from './CarritoContext';
import type { CarritoContexto } from './CarritoContext';
import { carritoReducer } from './carritoReducer';
import type { EstadoCarrito } from './carritoReducer';
import { useAuth } from '../hooks/useAuth';
import { CLAVES, guardar, leer } from '../utils/almacenamiento';
import type { ItemCarrito } from '../types/Carrito';

interface Props {
  children: ReactNode;
}

// Lee de localStorage el carrito guardado para una clave.
// Number(): los carritos guardados con la versión json-server tenían ids de texto ("3");
// se convierten al id numérico de MySQL y se descartan los que no sean números.
function leerItems(clave: string): ItemCarrito[] {
  return leer<ItemCarrito[]>(clave, [])
    .map((item) => ({ productoId: Number(item.productoId), cantidad: Number(item.cantidad) }))
    .filter((item) => Number.isInteger(item.productoId) && item.cantidad > 0);
}

function cargarEstado(clave: string): EstadoCarrito {
  return { clave, items: leerItems(clave) };
}

export function CarritoProvider({ children }: Props) {
  const { sesion } = useAuth();
  // Clave según quién está conectado: pf_carrito_2, pf_carrito_invitado...
  const clave = `${CLAVES.CARRITO}_${sesion?.id ?? 'invitado'}`;

  // useReducer(reducer, argumento, funciónInicial): el estado inicial se lee UNA vez
  const [estado, dispatch] = useReducer(carritoReducer, clave, cargarEstado);

  // Si cambió el usuario (login / logout), cargamos SU carrito.
  // Ajustar el estado durante el render es el patrón recomendado por React
  // para "reiniciar" un estado cuando cambia una prop.
  if (estado.clave !== clave) {
    dispatch({ tipo: 'CARGAR', clave, items: leerItems(clave) });
  }

  // Cada vez que el carrito cambia, se guarda en localStorage (sobrevive al F5)
  useEffect(() => {
    guardar(estado.clave, estado.items);
  }, [estado]);

  // useMemo: recalcula el total solo cuando cambian los items
  const cantidadTotal = useMemo(
    () => estado.items.reduce((acumulado, item) => acumulado + item.cantidad, 0),
    [estado.items],
  );

  // Objeto que se comparte con toda la app
  const valor = useMemo<CarritoContexto>(
    () => ({
      items: estado.items,
      cantidadTotal,
      agregar: (productoId, cantidad = 1) => dispatch({ tipo: 'AGREGAR', productoId, cantidad }),
      quitar: (productoId) => dispatch({ tipo: 'QUITAR', productoId }),
      cambiarCantidad: (productoId, cantidad) => dispatch({ tipo: 'CAMBIAR_CANTIDAD', productoId, cantidad }),
      vaciar: () => dispatch({ tipo: 'VACIAR' }),
    }),
    [estado.items, cantidadTotal],
  );

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}
