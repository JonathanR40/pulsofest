// ===========================================================
// Pruebas de NAVEGACIÓN: routes/RutaProtegida.tsx (React Router)
// Verifica las redirecciones según la sesión y el rol.
// ===========================================================
import { Route, Routes } from 'react-router';
import { RutaProtegida } from '../../src/routes/RutaProtegida';
import { iniciarSesionPrueba, simularApi } from '../utilidades/api';
import { conProveedores, renderizar } from '../utilidades/render';

// Mini aplicación con 3 rutas para la prueba
function AppPrueba() {
  return (
    <Routes>
      <Route path="/" element={<p>Portada</p>} />
      <Route path="/login" element={<p>Pantalla de login</p>} />
      <Route path="/admin" element={<RutaProtegida rol="admin"><p>Panel secreto</p></RutaProtegida>} />
    </Routes>
  );
}

function sesion(rol: 'admin' | 'usuario') {
  iniciarSesionPrueba({ id: 1, nombre: 'Prueba', email: 'p@p.cl', rol });
  simularApi({}); // GET /auth/me confirma el token
}

describe('<RutaProtegida />', () => {
  it('sin sesión redirige al login', async () => {
    const pantalla = await renderizar(conProveedores(<AppPrueba />, '/admin'));
    expect(pantalla.textContent).toContain('Pantalla de login');
    expect(pantalla.textContent).not.toContain('Panel secreto');
  });

  it('con rol equivocado (usuario) redirige a la portada', async () => {
    sesion('usuario');
    const pantalla = await renderizar(conProveedores(<AppPrueba />, '/admin'));
    expect(pantalla.textContent).toContain('Portada');
  });

  it('con el rol correcto (admin) muestra la página', async () => {
    sesion('admin');
    const pantalla = await renderizar(conProveedores(<AppPrueba />, '/admin'));
    expect(pantalla.textContent).toContain('Panel secreto');
  });
});
