// ===========================================================
// Pruebas de RENDERIZADO DE LISTAS: components/productos/ListaSalones.tsx
// Tarea de la pauta: "Asegúrate de que los componentes de lista rendericen
// todos los elementos de un conjunto de datos".
// ===========================================================
import { MemoryRouter } from 'react-router';
import { ListaSalones } from '../../src/components/productos/ListaSalones';
import { CATEGORIAS, PRODUCTOS } from '../utilidades/api';
import { renderizar } from '../utilidades/render';

describe('<ListaSalones />', () => {
  const sinAccion = () => {};

  it('dibuja una tarjeta por cada salón del arreglo', async () => {
    const pantalla = await renderizar(
      <MemoryRouter>
        <ListaSalones productos={PRODUCTOS} categorias={CATEGORIAS} puedeAgregar onAgregar={sinAccion} />
      </MemoryRouter>,
    );
    const tarjetas = pantalla.querySelectorAll('.card-producto');
    expect(tarjetas.length).toBe(PRODUCTOS.length);
    PRODUCTOS.forEach((p) => expect(pantalla.textContent).toContain(p.nombre));
  });

  it('con un arreglo vacío muestra el mensaje en vez de la grilla', async () => {
    const pantalla = await renderizar(
      <MemoryRouter>
        <ListaSalones productos={[]} categorias={CATEGORIAS} puedeAgregar onAgregar={sinAccion} mensajeVacio="Sin resultados" />
      </MemoryRouter>,
    );
    expect(pantalla.querySelector('.card-producto')).toBeNull();
    expect(pantalla.querySelector('.alerta-vacio')?.textContent).toContain('Sin resultados');
  });
});
