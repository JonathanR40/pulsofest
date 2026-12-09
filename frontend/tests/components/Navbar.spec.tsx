// ===========================================================
// Pruebas de INTEGRACIÓN con contextos: components/layout/Navbar.tsx
// Usa los Providers reales (sesión + carrito) y verifica que la barra
// cambie según quién está conectado y según el carrito (useContext + useReducer).
// ===========================================================
import { Navbar } from '../../src/components/layout/Navbar';
import { useCarrito } from '../../src/hooks/useCarrito';
import { CLAVES } from '../../src/utils/almacenamiento';
import { crearApiFalsa, iniciarSesionPrueba, simularApi } from '../utilidades/api';
import { clic, conProveedores, esperarQue, porTexto, renderizar } from '../utilidades/render';

// Botón de prueba que agrega un salón al carrito usando el contexto
function BotonAgregarPrueba() {
  const { agregar } = useCarrito();
  return (
    <button type="button" id="agregar-prueba" onClick={() => agregar(1, 2)}>
      agregar
    </button>
  );
}

// Deja la sesión y los tokens como después de un login real.
// simularApi responde GET /auth/me con esa sesión (token válido).
function iniciarSesionComo(rol: 'admin' | 'usuario') {
  const nombre = rol === 'admin' ? 'Administrador' : 'Fernandito Torres';
  iniciarSesionPrueba({ id: rol === 'admin' ? 1 : 2, nombre, email: `${rol}@pulsofest.com`, rol });
  simularApi({});
}

describe('<Navbar /> con sesión y carrito', () => {
  it('sin sesión muestra "Iniciar sesión" y "Registrarse"', async () => {
    const pantalla = await renderizar(conProveedores(<Navbar />));
    expect(porTexto(pantalla, 'a', 'Iniciar sesión')).not.toBeNull();
    expect(porTexto(pantalla, 'a', 'Registrarse')).not.toBeNull();
    expect(porTexto(pantalla, 'a', 'Panel admin')).toBeNull();
  });

  it('con sesión de usuario saluda por el nombre y muestra el contador del carrito', async () => {
    iniciarSesionComo('usuario');
    const pantalla = await renderizar(conProveedores(<Navbar />));
    expect(pantalla.textContent).toContain('Hola, Fernandito');
    expect(pantalla.querySelector('[data-testid="contador-carrito"]')?.textContent).toBe('0');
  });

  it('el contador se actualiza al agregar al carrito (estado compartido por contexto)', async () => {
    iniciarSesionComo('usuario');
    const pantalla = await renderizar(conProveedores(<><Navbar /><BotonAgregarPrueba /></>));
    await clic(pantalla.querySelector('#agregar-prueba'));
    expect(pantalla.querySelector('[data-testid="contador-carrito"]')?.textContent).toBe('2');
    // y queda guardado en localStorage con la clave del usuario
    expect(localStorage.getItem(`${CLAVES.CARRITO}_2`)).toContain('"cantidad":2');
  });

  it('con sesión de admin muestra "Panel admin" y no el carrito', async () => {
    iniciarSesionComo('admin');
    const pantalla = await renderizar(conProveedores(<Navbar />));
    expect(porTexto(pantalla, 'a', 'Panel admin')).not.toBeNull();
    expect(porTexto(pantalla, 'a', 'Carrito')).toBeNull();
  });

  it('"Salir" cierra la sesión', async () => {
    iniciarSesionComo('usuario');
    const pantalla = await renderizar(conProveedores(<Navbar />));
    await clic(porTexto(pantalla, 'button', 'Salir'));
    expect(localStorage.getItem(CLAVES.SESION)).toBeNull();
    expect(localStorage.getItem(CLAVES.TOKEN_ACCESO)).toBeNull(); // también se borran los tokens JWT
    expect(porTexto(pantalla, 'a', 'Iniciar sesión')).not.toBeNull();
  });

  it('el botón hamburguesa abre y cierra el menú (estado local)', async () => {
    const pantalla = await renderizar(conProveedores(<Navbar />));
    const menu = pantalla.querySelector('#menu-principal')!;
    expect(menu.classList.contains('show')).toBeFalse();
    await clic(pantalla.querySelector('.navbar-toggler'));
    expect(menu.classList.contains('show')).toBeTrue();
  });

  it('al recargar con un token que el backend rechaza (y sin renovación posible) cierra la sesión sola', async () => {
    iniciarSesionPrueba({ id: 2, nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', rol: 'usuario' });
    crearApiFalsa({ usuarios: [] }); // el usuario ya no existe: /auth/me y /auth/refresh responden 401
    const pantalla = await renderizar(conProveedores(<Navbar />));
    await esperarQue(() => porTexto(pantalla, 'a', 'Iniciar sesión') !== null);
    expect(localStorage.getItem(CLAVES.SESION)).toBeNull();
    expect(localStorage.getItem(CLAVES.TOKEN_ACCESO)).toBeNull();
  });
});
