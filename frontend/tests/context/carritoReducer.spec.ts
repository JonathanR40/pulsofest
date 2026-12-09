// ===========================================================
// Pruebas de ESTADO: context/carritoReducer.ts (useReducer del carrito)
// Se prueban las acciones y la INMUTABILIDAD (nunca modificar el estado anterior).
// ===========================================================
import { carritoReducer, MAX_DIAS } from '../../src/context/carritoReducer';
import type { EstadoCarrito } from '../../src/context/carritoReducer';
import { armarDetalle, calcularTotal } from '../../src/utils/carrito';
import { PRODUCTOS } from '../utilidades/api';

describe('carritoReducer', () => {
  const vacio: EstadoCarrito = { clave: 'pf_carrito_2', items: [] };

  it('AGREGAR suma un salón nuevo con 1 día', () => {
    const estado = carritoReducer(vacio, { tipo: 'AGREGAR', productoId: 1 });
    expect(estado.items).toEqual([{ productoId: 1, cantidad: 1 }]);
  });

  it('AGREGAR un salón que ya estaba suma los días en vez de duplicarlo', () => {
    const uno = carritoReducer(vacio, { tipo: 'AGREGAR', productoId: 1 });
    const dos = carritoReducer(uno, { tipo: 'AGREGAR', productoId: 1, cantidad: 2 });
    expect(dos.items.length).toBe(1);
    expect(dos.items[0].cantidad).toBe(3);
  });

  it('no modifica el estado anterior (inmutabilidad)', () => {
    const antes = carritoReducer(vacio, { tipo: 'AGREGAR', productoId: 1 });
    const despues = carritoReducer(antes, { tipo: 'AGREGAR', productoId: 9 });
    expect(antes.items.length).toBe(1); // el anterior sigue igual
    expect(despues.items.length).toBe(2);
    expect(despues).not.toBe(antes); // es un objeto NUEVO
  });

  it('CAMBIAR_CANTIDAD respeta el máximo de días y quita el salón si llega a 0', () => {
    const base = carritoReducer(vacio, { tipo: 'AGREGAR', productoId: 1 });
    expect(carritoReducer(base, { tipo: 'CAMBIAR_CANTIDAD', productoId: 1, cantidad: 99 }).items[0].cantidad).toBe(MAX_DIAS);
    expect(carritoReducer(base, { tipo: 'CAMBIAR_CANTIDAD', productoId: 1, cantidad: 0 }).items).toEqual([]);
  });

  it('QUITAR y VACIAR eliminan salones', () => {
    let estado = carritoReducer(vacio, { tipo: 'AGREGAR', productoId: 1 });
    estado = carritoReducer(estado, { tipo: 'AGREGAR', productoId: 9 });
    expect(carritoReducer(estado, { tipo: 'QUITAR', productoId: 1 }).items).toEqual([{ productoId: 9, cantidad: 1 }]);
    expect(carritoReducer(estado, { tipo: 'VACIAR' }).items).toEqual([]);
  });

  it('CARGAR reemplaza el carrito al cambiar de usuario', () => {
    const estado = carritoReducer(vacio, { tipo: 'CARGAR', clave: 'pf_carrito_5', items: [{ productoId: 9, cantidad: 2 }] });
    expect(estado.clave).toBe('pf_carrito_5');
    expect(estado.items[0].cantidad).toBe(2);
  });

  it('armarDetalle + calcularTotal usan el precio de oferta e ignoran salones borrados', () => {
    const items = [
      { productoId: 2, cantidad: 2 }, // oferta 540.000 x 2
      { productoId: 9, cantidad: 1 }, // 700.000
      { productoId: 999, cantidad: 1 }, // ya no existe en la API
    ];
    const detalle = armarDetalle(items, PRODUCTOS);
    expect(detalle.length).toBe(2);
    expect(detalle[0].subtotal).toBe(1080000);
    expect(calcularTotal(detalle)).toBe(1780000);
  });
});
