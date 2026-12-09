// ===========================================================
// Prueba de humo ("smoke test") del componente raíz App.tsx
// Verifica que todos los Providers + el router se monten sin errores.
// ===========================================================
import App from '../src/App';
import { renderizar } from './utilidades/render';

describe('<App />', () => {
  it('monta la aplicación completa (router + providers) y muestra la marca en el navbar', async () => {
    // La URL de Karma no es una ruta de la tienda: se espera la página 404 dentro del layout
    const pantalla = await renderizar(<App />);
    expect(pantalla.querySelector('.navbar-brand')?.textContent).toContain('Eventos-PulsoFest');
    expect(pantalla.querySelector('footer')).not.toBeNull();
  });
});
