// ===========================================================
// Pruebas de RENDERIZADO + PROPS + EVENTOS: components/productos/TarjetaSalon.tsx
// ===========================================================
import { MemoryRouter } from 'react-router';
import { TarjetaSalon } from '../../src/components/productos/TarjetaSalon';
import { CATEGORIAS, PRODUCTOS } from '../utilidades/api';
import { clic, renderizar } from '../utilidades/render';

describe('<TarjetaSalon />', () => {
  // TarjetaSalon usa <Link>, por eso se envuelve en un router de memoria
  function dibujar(indice: number, puedeAgregar = true, onAgregar = jasmine.createSpy('onAgregar')) {
    return renderizar(
      <MemoryRouter>
        <TarjetaSalon producto={PRODUCTOS[indice]} categoria={CATEGORIAS[0]} puedeAgregar={puedeAgregar} onAgregar={onAgregar} />
      </MemoryRouter>,
    );
  }

  it('muestra nombre, capacidad, precio y categoría del salón recibido', async () => {
    const pantalla = await dibujar(0);
    expect(pantalla.querySelector('h3')?.textContent).toBe('Splash Rooftop');
    expect(pantalla.textContent).toContain('Capacidad: 60 personas');
    expect(pantalla.textContent).toContain('$450.000');
    expect(pantalla.textContent).toContain('Piscina de Verano');
  });

  it('con oferta muestra la cinta, el precio tachado y el descuento', async () => {
    const pantalla = await dibujar(1);
    expect(pantalla.querySelector('.cinta-oferta')).not.toBeNull();
    expect(pantalla.querySelector('.precio-original')?.textContent).toBe('$620.000');
    expect(pantalla.textContent).toContain('$540.000');
    expect(pantalla.textContent).toContain('-13%');
  });

  it('el título enlaza al detalle /salon/:id', async () => {
    const pantalla = await dibujar(0);
    expect(pantalla.querySelector('h3 a')?.getAttribute('href')).toBe('/salon/1');
  });

  it('al hacer clic en "Agregar" avisa al padre con el id del salón', async () => {
    const onAgregar = jasmine.createSpy('onAgregar');
    const pantalla = await dibujar(0, true, onAgregar);
    await clic(pantalla.querySelector('.btn-agregar'));
    expect(onAgregar).toHaveBeenCalledOnceWith(1);
  });

  it('si puedeAgregar es false (admin) oculta el botón', async () => {
    const pantalla = await dibujar(0, false);
    expect(pantalla.querySelector('.btn-agregar')).toBeNull();
    expect(pantalla.textContent).toContain('Inicia sesión como usuario');
  });
});
