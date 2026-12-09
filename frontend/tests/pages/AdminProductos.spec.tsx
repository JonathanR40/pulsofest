// ===========================================================
// Prueba de INTEGRACIÓN del mantenedor de salones (CRUD con mocks)
// Comprueba la regla "primero la API, después el estado".
// ===========================================================
import { AdminProductos } from '../../src/pages/admin/AdminProductos';
import { API } from '../../src/services/http';
import { CATEGORIAS, PRODUCTOS, respuestaJson } from '../utilidades/api';
import { clic, conProveedores, enviar, escribir, esperarQue, porTexto, renderizar } from '../utilidades/render';

describe('Página <AdminProductos /> (CRUD)', () => {
  // Mock de la API que responde según el método HTTP
  function apiConCrud() {
    return spyOn(window, 'fetch').and.callFake((entrada: RequestInfo | URL, opciones?: RequestInit) => {
      const url = String(entrada);
      const metodo = opciones?.method ?? 'GET';
      if (url.endsWith('/api/categorias')) return respuestaJson(CATEGORIAS);
      if (metodo === 'GET') return respuestaJson(PRODUCTOS);
      if (metodo === 'POST') return respuestaJson({ ...JSON.parse(String(opciones?.body)), id: 50 }, 201);
      if (metodo === 'DELETE') return Promise.resolve(new Response(null, { status: 204 }));
      return respuestaJson({}, 500);
    });
  }
  const filas = (p: HTMLElement) => p.querySelectorAll('tbody tr').length;

  it('lista los salones de la API en la tabla', async () => {
    apiConCrud();
    const pantalla = await renderizar(conProveedores(<AdminProductos />, '/admin/productos'));
    await esperarQue(() => filas(pantalla) === 3);
    expect(pantalla.textContent).toContain('Blue Lagoon Pool Club');
  });

  it('CREAR: hace POST y agrega la fila nueva sin recargar', async () => {
    const espia = apiConCrud();
    const pantalla = await renderizar(conProveedores(<AdminProductos />, '/admin/productos'));
    await esperarQue(() => filas(pantalla) === 3);

    await clic(porTexto(pantalla, 'button', 'Nuevo salón')); // abre el modal
    await escribir(pantalla.querySelector('#fp-nombre'), 'Galáctico Rooftop');
    await escribir(pantalla.querySelector('#fp-descripcion'), 'Domo de luces');
    await escribir(pantalla.querySelector('#fp-precio'), '500000');
    await escribir(pantalla.querySelector('#fp-capacidad'), '80');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de salón"]'));
    await esperarQue(() => filas(pantalla) === 4);

    const post = espia.calls.all().find((c) => (c.args[1] as RequestInit | undefined)?.method === 'POST');
    expect(post).toBeDefined();
    expect(pantalla.textContent).toContain('Galáctico Rooftop');
    expect(pantalla.querySelector('.modal')).toBeNull(); // el modal se cerró
  });

  it('ELIMINAR: pide confirmación, hace DELETE y quita la fila', async () => {
    const espia = apiConCrud();
    spyOn(window, 'confirm').and.returnValue(true); // mock del cuadro "¿Eliminar?"
    const pantalla = await renderizar(conProveedores(<AdminProductos />, '/admin/productos'));
    await esperarQue(() => filas(pantalla) === 3);

    await clic(pantalla.querySelector('[aria-label="Eliminar Neon Bass Warehouse"]'));
    await esperarQue(() => filas(pantalla) === 2);
    expect(window.confirm).toHaveBeenCalled();
    expect(espia).toHaveBeenCalledWith(`${API}/productos/9`, jasmine.objectContaining({ method: 'DELETE' }));
  });

  it('si el usuario cancela la confirmación, NO se elimina nada', async () => {
    const espia = apiConCrud();
    spyOn(window, 'confirm').and.returnValue(false);
    const pantalla = await renderizar(conProveedores(<AdminProductos />, '/admin/productos'));
    await esperarQue(() => filas(pantalla) === 3);
    await clic(pantalla.querySelector('[aria-label="Eliminar Neon Bass Warehouse"]'));
    expect(filas(pantalla)).toBe(3);
    expect(espia.calls.all().some((c) => (c.args[1] as RequestInit | undefined)?.method === 'DELETE')).toBeFalse();
  });
});
