// ===========================================================
// Pruebas de las páginas Login y Registro (login JWT contra la API falsa)
// ===========================================================
import { AppRouter } from '../../src/routes/AppRouter';
import { CLAVES } from '../../src/utils/almacenamiento';
import { CATEGORIAS, crearApiFalsa, ORDENES, PRODUCTOS, USUARIOS } from '../utilidades/api';
import { conProveedores, enviar, escribir, esperarQue, renderizar } from '../utilidades/render';

describe('Páginas de Login y Registro', () => {
  function api() {
    return crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, categorias: CATEGORIAS, ordenes: ORDENES });
  }

  async function ingresar(pantalla: HTMLElement, email: string, password: string) {
    await escribir(pantalla.querySelector('#login-email'), email);
    await escribir(pantalla.querySelector('#login-password'), password);
    await enviar(pantalla.querySelector('form'));
  }

  it('Login con clave incorrecta muestra el error de la API', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/login'));
    await ingresar(pantalla, 'usuario@pulsofest.com', 'mala-clave');
    await esperarQue(() => pantalla.textContent!.includes('Correo o contraseña incorrectos'));
    expect(localStorage.getItem(CLAVES.SESION)).toBeNull();
    expect(localStorage.getItem(CLAVES.TOKEN_ACCESO)).toBeNull();
  });

  it('Login de admin guarda la sesión y los tokens JWT y abre el panel con estadísticas', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/login'));
    await ingresar(pantalla, 'admin@pulsofest.com', 'admin123');
    await esperarQue(() => pantalla.textContent!.includes('Panel de administración'));
    await esperarQue(() => pantalla.textContent!.includes('Salones activos'));
    expect(localStorage.getItem(CLAVES.SESION)).not.toContain('password'); // la clave nunca vuelve al navegador
    expect(localStorage.getItem(CLAVES.TOKEN_ACCESO)).toContain('acceso-1');
    expect(localStorage.getItem(CLAVES.TOKEN_RENOVACION)).toContain('renovacion-1');
    expect(pantalla.textContent).toContain('PF-DEMO02'); // últimas órdenes
  });

  it('Login de usuario vuelve a la portada', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/login'));
    await ingresar(pantalla, 'usuario@pulsofest.com', 'usuario123');
    await esperarQue(() => pantalla.textContent!.includes('Elige tu temática'));
    expect(pantalla.textContent).toContain('Hola, Fernandito');
  });

  it('Registro valida que las contraseñas coincidan', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/registro'));
    await escribir(pantalla.querySelector('#reg-password'), 'clave123');
    await escribir(pantalla.querySelector('#reg-confirmar'), 'otra123');
    await enviar(pantalla.querySelector('form'));
    expect(pantalla.textContent).toContain('Las contraseñas no coinciden');
  });

  it('Registro crea la cuenta (rol usuario), inicia sesión y avisa', async () => {
    const { db } = api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/registro'));
    await escribir(pantalla.querySelector('#reg-nombre'), 'Camila Rojas');
    await escribir(pantalla.querySelector('#reg-email'), 'camila@correo.cl');
    await escribir(pantalla.querySelector('#reg-telefono'), '+56 9 8765 4321');
    await escribir(pantalla.querySelector('#reg-password'), 'camila123');
    await escribir(pantalla.querySelector('#reg-confirmar'), 'camila123');
    await enviar(pantalla.querySelector('form'));
    await esperarQue(() => pantalla.textContent!.includes('Hola, Camila'));

    const camila = db['usuarios'].find((u) => u['email'] === 'camila@correo.cl')!;
    expect(camila['rol']).toBe('usuario');
    expect(localStorage.getItem(CLAVES.SESION)).not.toContain('camila123');
    expect(localStorage.getItem(CLAVES.TOKEN_ACCESO)).toContain(`acceso-${camila.id}`);
    expect(pantalla.textContent).toContain('Tu cuenta fue creada');
  });

  it('Registro con correo existente muestra el error', async () => {
    api();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/registro'));
    await escribir(pantalla.querySelector('#reg-nombre'), 'Otro');
    await escribir(pantalla.querySelector('#reg-email'), 'usuario@pulsofest.com');
    await escribir(pantalla.querySelector('#reg-telefono'), '912345678');
    await escribir(pantalla.querySelector('#reg-password'), 'otro123');
    await escribir(pantalla.querySelector('#reg-confirmar'), 'otro123');
    await enviar(pantalla.querySelector('form'));
    await esperarQue(() => pantalla.textContent!.includes('Ya existe una cuenta'));
  });
});
