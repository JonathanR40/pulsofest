// ===========================================================
// Pruebas de NAVEGACIÓN con React Router: cada URL muestra su vista
// (portada, categorías, ofertas, detalle, 404...)
// ===========================================================
import { AppRouter } from '../../src/routes/AppRouter';
import { CATEGORIAS, crearApiFalsa, iniciarSesionPrueba, PRODUCTOS, SESION_USUARIO } from '../utilidades/api';
import { clic, conProveedores, esperarQue, porTexto, renderizar } from '../utilidades/render';

describe('AppRouter: rutas de la tienda', () => {
  beforeEach(() => {
    crearApiFalsa({ productos: PRODUCTOS, categorias: CATEGORIAS, ordenes: [] });
  });

  it('"/" muestra la portada con temáticas y destacados', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/'));
    await esperarQue(() => pantalla.querySelectorAll('.tematicas .tarjeta-tematica').length === 2);
    await esperarQue(() => pantalla.querySelectorAll('.card-producto').length === 1); // 1 destacado
    expect(pantalla.textContent).toContain('Fiestas Electrónicas');
    expect(pantalla.querySelector('footer')).not.toBeNull();
    // Video promocional embebido con <video> de HTML5 (y el enlace a Electrónica usa el id de la API)
    const video = pantalla.querySelector<HTMLVideoElement>('figure video');
    expect(video?.hasAttribute('controls')).toBeTrue();
    expect(video?.querySelector('source')?.getAttribute('src')).toBe('/video/pulsofest-promo.mp4');
    expect(porTexto(pantalla, 'a', 'Explorar salones electrónicos')?.getAttribute('href')).toBe('/categorias/5');
  });

  it('"/categorias" lista las categorías con su cantidad de salones', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/categorias'));
    await esperarQue(() => pantalla.textContent!.includes('2 salones'));
    expect(pantalla.textContent).toContain('1 salón');
  });

  it('"/categorias/:id" muestra solo los salones de esa categoría', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/categorias/5'));
    await esperarQue(() => pantalla.querySelectorAll('.card-producto').length === 1);
    expect(pantalla.textContent).toContain('Neon Bass Warehouse');
  });

  it('"/categorias/:id" inexistente avisa que no existe', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/categorias/777'));
    await esperarQue(() => pantalla.textContent!.includes('Esa categoría no existe'));
  });

  it('"/ofertas" muestra solo salones con oferta', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/ofertas'));
    await esperarQue(() => pantalla.querySelectorAll('.card-producto').length === 1);
    expect(pantalla.textContent).toContain('Blue Lagoon Pool Club');
  });

  it('"/salon/:id" muestra el detalle; un usuario elige días y agrega al carrito', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/salon/1'));
    await esperarQue(() => pantalla.textContent!.includes('Días a reservar'));
    await clic(pantalla.querySelector('[aria-label="Más días"]'));
    expect(pantalla.textContent).toContain('$900.000'); // 2 días x 450.000
    await clic(porTexto(pantalla, 'button.btn-agregar', 'Agregar al carrito'));
    expect(pantalla.querySelector('[data-testid="contador-carrito"]')?.textContent).toBe('2');
    expect(pantalla.textContent).toContain('Salón agregado al carrito');
  });

  it('"/salon/:id" inexistente muestra aviso', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/salon/999'));
    await esperarQue(() => pantalla.textContent!.includes('no existe o fue eliminado'));
  });

  it('un visitante que agrega al carrito es enviado al login', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/ofertas'));
    await esperarQue(() => pantalla.querySelector('.card-producto .btn-agregar') !== null);
    await clic(pantalla.querySelector('.card-producto .btn-agregar'));
    expect(pantalla.textContent).toContain('Bienvenido de vuelta');
    expect(pantalla.textContent).toContain('Debes iniciar sesión');
  });

  it('"/compra/fallida" sin datos muestra el mensaje por defecto', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/compra/fallida'));
    expect(pantalla.textContent).toContain('El pago fue rechazado.');
  });

  it('una URL que no existe muestra la página 404', async () => {
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/esto-no-existe'));
    expect(pantalla.textContent).toContain('Esta fiesta no existe');
  });
});
