// ===========================================================
// Pruebas de ESTADO + EVENTOS: components/ui/Carrusel.tsx
// Tarea de la pauta: "Simula un clic en un botón y comprueba que el estado
// del componente cambie".
// ===========================================================
import { Carrusel } from '../../src/components/ui/Carrusel';
import type { Diapositiva } from '../../src/components/ui/Carrusel';
import { clic, renderizar } from '../utilidades/render';

const DIAPOSITIVAS: Diapositiva[] = [
  { imagen: '/a.png', titulo: 'Piscina', texto: 'a' },
  { imagen: '/b.png', titulo: 'Despedida', texto: 'b' },
  { imagen: '/c.png', titulo: 'Electrónica', texto: 'c' },
];

describe('<Carrusel />', () => {
  // Título de la diapositiva visible (la que tiene la clase "active")
  const activa = (pantalla: HTMLElement) => pantalla.querySelector('.carousel-item.active h5')?.textContent;

  it('empieza mostrando la primera diapositiva', async () => {
    const pantalla = await renderizar(<Carrusel diapositivas={DIAPOSITIVAS} intervaloMs={0} />);
    expect(activa(pantalla)).toBe('Piscina');
  });

  it('"Siguiente" avanza y "Anterior" retrocede (cambia el estado indice)', async () => {
    const pantalla = await renderizar(<Carrusel diapositivas={DIAPOSITIVAS} intervaloMs={0} />);
    await clic(pantalla.querySelector('[aria-label="Siguiente"]'));
    expect(activa(pantalla)).toBe('Despedida');
    await clic(pantalla.querySelector('[aria-label="Anterior"]'));
    expect(activa(pantalla)).toBe('Piscina');
  });

  it('desde la primera, "Anterior" vuelve a la última (circular)', async () => {
    const pantalla = await renderizar(<Carrusel diapositivas={DIAPOSITIVAS} intervaloMs={0} />);
    await clic(pantalla.querySelector('[aria-label="Anterior"]'));
    expect(activa(pantalla)).toBe('Electrónica');
  });

  it('los puntos indicadores llevan a una diapositiva específica', async () => {
    const pantalla = await renderizar(<Carrusel diapositivas={DIAPOSITIVAS} intervaloMs={0} />);
    await clic(pantalla.querySelector('[aria-label="Ir a Electrónica"]'));
    expect(activa(pantalla)).toBe('Electrónica');
    expect(pantalla.querySelectorAll('.carrusel-indicadores .activo').length).toBe(1);
  });
});
