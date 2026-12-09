// ===========================================================
// Pruebas de PROPS y EVENTOS: components/ui/Boton.tsx
// Tarea de la pauta: "Asegúrate de que un componente de botón recibe
// correctamente la etiqueta y la función de evento onClick".
// ===========================================================
import { Boton } from '../../src/components/ui/Boton';
import { clic, renderizar } from '../utilidades/render';

describe('<Boton />', () => {
  it('muestra la etiqueta recibida por props', async () => {
    const pantalla = await renderizar(<Boton etiqueta="Guardar" />);
    expect(pantalla.querySelector('button')?.textContent).toBe('Guardar');
  });

  it('ejecuta la función onClick al hacer clic (mock con jasmine.createSpy)', async () => {
    const onClick = jasmine.createSpy('onClick');
    const pantalla = await renderizar(<Boton etiqueta="Agregar" onClick={onClick} />);
    await clic(pantalla.querySelector('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('aplica la clase según la variante y el tipo de botón', async () => {
    const pantalla = await renderizar(<Boton etiqueta="Borrar" variante="peligro" tipo="submit" />);
    const boton = pantalla.querySelector('button')!;
    expect(boton.className).toContain('btn-outline-danger');
    expect(boton.getAttribute('type')).toBe('submit');
  });

  it('cuando está cargando se deshabilita y no ejecuta onClick', async () => {
    const onClick = jasmine.createSpy('onClick');
    const pantalla = await renderizar(<Boton etiqueta="Pagar" onClick={onClick} cargando />);
    const boton = pantalla.querySelector('button')!;
    expect(boton.disabled).toBeTrue();
    expect(pantalla.querySelector('.spinner-border')).not.toBeNull();
    await clic(boton);
    expect(onClick).not.toHaveBeenCalled();
  });
});
