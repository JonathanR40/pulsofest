// ===========================================================
// Pruebas de una PÁGINA completa con la API simulada (mock de fetch)
// pages/tienda/Catalogo.tsx: carga, filtros, búsqueda y manejo de error.
// ===========================================================
import { Catalogo } from '../../src/pages/tienda/Catalogo';
import { API } from '../../src/services/http';
import { CATEGORIAS, PRODUCTOS, simularApi } from '../utilidades/api';
import { clic, conProveedores, escribir, esperarQue, porTexto, renderizar } from '../utilidades/render';

describe('Página <Catalogo />', () => {
  const tarjetas = (p: HTMLElement) => p.querySelectorAll('.card-producto').length;

  it('pide los salones a la API y los muestra', async () => {
    const espia = simularApi({ '/api/productos': PRODUCTOS, '/api/categorias': CATEGORIAS });
    const pantalla = await renderizar(conProveedores(<Catalogo />, '/catalogo'));
    await esperarQue(() => tarjetas(pantalla) === 3);
    expect(espia.calls.allArgs().some(([url]) => url === `${API}/productos`)).toBeTrue();
    expect(pantalla.textContent).toContain('3 salones encontrados');
  });

  it('el filtro de categoría deja solo los salones de esa temática', async () => {
    simularApi({ '/api/productos': PRODUCTOS, '/api/categorias': CATEGORIAS });
    const pantalla = await renderizar(conProveedores(<Catalogo />, '/catalogo'));
    await esperarQue(() => porTexto(pantalla, '.filtros-catalogo button', 'Fiesta Electrónica') !== null && tarjetas(pantalla) === 3);
    await clic(porTexto(pantalla, '.filtros-catalogo button', 'Fiesta Electrónica'));
    expect(tarjetas(pantalla)).toBe(1);
    expect(pantalla.textContent).toContain('Neon Bass Warehouse');
  });

  it('la búsqueda filtra por nombre mientras se escribe', async () => {
    simularApi({ '/api/productos': PRODUCTOS, '/api/categorias': CATEGORIAS });
    const pantalla = await renderizar(conProveedores(<Catalogo />, '/catalogo'));
    await esperarQue(() => tarjetas(pantalla) === 3);
    await escribir(pantalla.querySelector('input[type="search"]'), 'lagoon');
    expect(tarjetas(pantalla)).toBe(1);
    await escribir(pantalla.querySelector('input[type="search"]'), 'no-existe');
    expect(pantalla.textContent).toContain('No hay salones que coincidan');
  });

  it('respeta el filtro que viene en la URL (?categoria=1)', async () => {
    simularApi({ '/api/productos': PRODUCTOS, '/api/categorias': CATEGORIAS });
    const pantalla = await renderizar(conProveedores(<Catalogo />, '/catalogo?categoria=1'));
    await esperarQue(() => tarjetas(pantalla) > 0);
    expect(tarjetas(pantalla)).toBe(2);
  });

  it('si la API falla muestra un mensaje de error amigable', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
    const pantalla = await renderizar(conProveedores(<Catalogo />, '/catalogo'));
    await esperarQue(() => pantalla.querySelector('[role="alert"]') !== null);
    expect(pantalla.textContent).toContain('¿Está encendida la API (Spring Boot)?');
    expect(tarjetas(pantalla)).toBe(0);
  });
});
