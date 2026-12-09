// ===========================================================
// Pruebas de PROPS + EVENTOS: components/productos/FiltroCategorias.tsx
// ===========================================================
import { FiltroCategorias, TODAS } from '../../src/components/productos/FiltroCategorias';
import { CATEGORIAS } from '../utilidades/api';
import { clic, porTexto, renderizar } from '../utilidades/render';

describe('<FiltroCategorias />', () => {
  it('muestra "Todas" + un botón por categoría', async () => {
    const pantalla = await renderizar(<FiltroCategorias categorias={CATEGORIAS} seleccionada={TODAS} onSeleccionar={() => {}} />);
    const botones = pantalla.querySelectorAll('button');
    expect(botones.length).toBe(CATEGORIAS.length + 1);
    expect(botones[0].textContent).toBe('Todas');
  });

  it('marca como activo el botón seleccionado', async () => {
    const pantalla = await renderizar(<FiltroCategorias categorias={CATEGORIAS} seleccionada={5} onSeleccionar={() => {}} />);
    const activo = porTexto(pantalla, 'button', 'Fiesta Electrónica');
    expect(activo?.className).toContain('btn-pulso');
    expect(activo?.getAttribute('aria-pressed')).toBe('true');
  });

  it('al hacer clic avisa al padre con el id de la categoría', async () => {
    const onSeleccionar = jasmine.createSpy('onSeleccionar');
    const pantalla = await renderizar(<FiltroCategorias categorias={CATEGORIAS} seleccionada={TODAS} onSeleccionar={onSeleccionar} />);
    await clic(porTexto(pantalla, 'button', 'Piscina'));
    expect(onSeleccionar).toHaveBeenCalledWith(1);
  });
});
