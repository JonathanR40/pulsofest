// ===========================================================
// Pruebas de los mantenedores del panel admin:
// categorías, usuarios y órdenes (con la API falsa en memoria)
// ===========================================================
import { AppRouter } from '../../src/routes/AppRouter';
import { CATEGORIAS, crearApiFalsa, iniciarSesionPrueba, ORDENES, PRODUCTOS, SESION_ADMIN, USUARIOS } from '../utilidades/api';
import { clic, conProveedores, enviar, escribir, esperarQue, porTexto, renderizar } from '../utilidades/render';

describe('Panel admin: mantenedores', () => {
  beforeEach(() => {
    iniciarSesionPrueba(SESION_ADMIN);
  });

  function api() {
    return crearApiFalsa({ productos: PRODUCTOS, categorias: CATEGORIAS, usuarios: USUARIOS, ordenes: ORDENES });
  }
  const filas = (p: HTMLElement) => p.querySelectorAll('tbody tr').length;

  // ---------- Categorías ----------
  it('Categorías: muestra cuántos salones tiene cada una', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/categorias'));
    await esperarQue(() => filas(pantalla) === 2);
    expect(porTexto(pantalla, 'tbody tr', 'Piscina')?.textContent).toContain('2');
  });

  it('Categorías: NO permite eliminar una categoría con salones', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/categorias'));
    await esperarQue(() => porTexto(pantalla, 'tbody tr', 'Piscina')?.textContent?.includes('2') === true);
    await clic(pantalla.querySelector('[aria-label="Eliminar Piscina de Verano"]'));
    expect(pantalla.textContent).toContain('tiene salones asociados');
    expect(db['categorias'].length).toBe(2);
  });

  it('Categorías: crear una nueva (POST) y eliminarla (DELETE)', async () => {
    const { db } = api();
    spyOn(window, 'confirm').and.returnValue(true);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/categorias'));
    await esperarQue(() => filas(pantalla) === 2);

    await clic(porTexto(pantalla, 'button', 'Nueva categoría'));
    await escribir(pantalla.querySelector('#fc-nombre'), 'Halloween');
    await escribir(pantalla.querySelector('#fc-descripcion'), 'Disfraces y terror');
    await escribir(pantalla.querySelector('#fc-color'), '#ff6600');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de categoría"]'));
    await esperarQue(() => filas(pantalla) === 3);
    expect(db['categorias'].some((c) => c['nombre'] === 'Halloween')).toBeTrue();

    await clic(pantalla.querySelector('[aria-label="Eliminar Halloween"]'));
    await esperarQue(() => filas(pantalla) === 2);
  });

  it('Categorías: editar (PUT) cambia el nombre', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/categorias'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(pantalla.querySelector('[aria-label="Editar Fiesta Electrónica"]'));
    await escribir(pantalla.querySelector('#fc-nombre'), 'Techno Night');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de categoría"]'));
    await esperarQue(() => pantalla.textContent!.includes('Techno Night'));
    expect(db['categorias'].find((c) => c.id === 5)!['nombre']).toBe('Techno Night');
  });

  // ---------- Usuarios ----------
  it('Usuarios: el admin no puede eliminar su propia cuenta', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/usuarios'));
    await esperarQue(() => filas(pantalla) === 2);
    expect(pantalla.querySelector<HTMLButtonElement>('[aria-label="Eliminar Administrador"]')!.disabled).toBeTrue();
    expect(pantalla.querySelector<HTMLButtonElement>('[aria-label="Eliminar Fernandito Torres"]')!.disabled).toBeFalse();
  });

  it('Usuarios: crear envía la clave al backend y la tabla nunca la muestra', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/usuarios'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(porTexto(pantalla, 'button', 'Nuevo usuario'));
    await escribir(pantalla.querySelector('#fu-nombre'), 'Pedro Soto');
    await escribir(pantalla.querySelector('#fu-email'), 'pedro@correo.cl');
    await escribir(pantalla.querySelector('#fu-password'), 'pedro123');
    await escribir(pantalla.querySelector('#fu-rol'), 'admin');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de usuario"]'));
    await esperarQue(() => filas(pantalla) === 3);
    const pedro = db['usuarios'].find((u) => u['email'] === 'pedro@correo.cl')!;
    expect(pedro['rol']).toBe('admin');
    expect(pantalla.textContent).not.toContain('pedro123');
    expect(porTexto(pantalla, 'th', 'Contraseña')).toBeNull(); // ya no hay columna de hash
  });

  it('Usuarios: editar (PUT) sin escribir clave mantiene la contraseña actual', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/usuarios'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(pantalla.querySelector('[aria-label="Editar Fernandito Torres"]'));
    await escribir(pantalla.querySelector('#fu-nombre'), 'Fernando Torres');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de usuario"]'));
    await esperarQue(() => pantalla.textContent!.includes('Fernando Torres'));
    expect(db['usuarios'][1]['nombre']).toBe('Fernando Torres');
    expect(db['usuarios'][1]['password']).toBe('usuario123');
  });

  it('Usuarios: no permite un correo repetido', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/usuarios'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(porTexto(pantalla, 'button', 'Nuevo usuario'));
    await escribir(pantalla.querySelector('#fu-nombre'), 'Copia');
    await escribir(pantalla.querySelector('#fu-email'), 'usuario@pulsofest.com');
    await escribir(pantalla.querySelector('#fu-password'), 'copia123');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de usuario"]'));
    await esperarQue(() => pantalla.textContent!.includes('Ya existe un usuario con ese correo'));
    expect(db['usuarios'].length).toBe(2);
  });

  it('Usuarios: eliminar (DELETE) con confirmación', async () => {
    const { db } = api();
    spyOn(window, 'confirm').and.returnValue(true);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/usuarios'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(pantalla.querySelector('[aria-label="Eliminar Fernandito Torres"]'));
    await esperarQue(() => filas(pantalla) === 1);
    expect(db['usuarios'].length).toBe(1);
  });

  // ---------- Órdenes ----------
  it('Órdenes: cambiar estado hace PATCH y filtrar por estado', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/ordenes'));
    await esperarQue(() => filas(pantalla) === 2);
    await escribir(pantalla.querySelector('[aria-label="Estado de la orden PF-DEMO01"]'), 'cancelada');
    await esperarQue(() => db['ordenes'][0]['estado'] === 'cancelada');

    await escribir(pantalla.querySelector('[aria-label="Filtrar por estado"]'), 'rechazada');
    expect(filas(pantalla)).toBe(1);
    expect(pantalla.textContent).toContain('PF-DEMO02');
  });

  it('Órdenes: eliminar (DELETE)', async () => {
    const { db } = api();
    spyOn(window, 'confirm').and.returnValue(true);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/ordenes'));
    await esperarQue(() => filas(pantalla) === 2);
    await clic(pantalla.querySelector('[aria-label="Eliminar orden PF-DEMO01"]'));
    await esperarQue(() => filas(pantalla) === 1);
    expect(db['ordenes'].length).toBe(1);
  });

  it('Salones: editar (PUT) desde el modal actualiza la fila', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/admin/productos'));
    await esperarQue(() => filas(pantalla) === 3);
    await clic(pantalla.querySelector('[aria-label="Editar Splash Rooftop"]'));
    await escribir(pantalla.querySelector('#fp-nombre'), 'Splash Rooftop 2.0');
    await enviar(pantalla.querySelector('form[aria-label="Formulario de salón"]'));
    await esperarQue(() => pantalla.textContent!.includes('Splash Rooftop 2.0'));
    expect(db['productos'][0]['nombre']).toBe('Splash Rooftop 2.0');
  });
});
