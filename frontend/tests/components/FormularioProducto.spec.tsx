// ===========================================================
// Pruebas de FORMULARIO AVANZADO: components/admin/FormularioProducto.tsx
// Validaciones, conversión de texto a número y modo editar.
// ===========================================================
import { FormularioProducto } from '../../src/components/admin/FormularioProducto';
import type { NuevoProducto } from '../../src/types/Producto';
import { CATEGORIAS, PRODUCTOS } from '../utilidades/api';
import { clic, enviar, escribir, porTexto, renderizar } from '../utilidades/render';

describe('<FormularioProducto />', () => {
  it('formulario vacío: muestra errores y NO llama a onGuardar', async () => {
    const onGuardar = jasmine.createSpy('onGuardar');
    const pantalla = await renderizar(<FormularioProducto categorias={CATEGORIAS} onGuardar={onGuardar} onCancelar={() => {}} />);
    await enviar(pantalla.querySelector('form'));
    expect(pantalla.querySelectorAll('.is-invalid').length).toBeGreaterThanOrEqual(4);
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('convierte precio y capacidad a NÚMEROS antes de entregarlos', async () => {
    const onGuardar = jasmine.createSpy<(d: NuevoProducto) => void>('onGuardar');
    const pantalla = await renderizar(<FormularioProducto categorias={CATEGORIAS} onGuardar={onGuardar} onCancelar={() => {}} />);
    await escribir(pantalla.querySelector('#fp-nombre'), '  Galáctico Rooftop ');
    await escribir(pantalla.querySelector('#fp-categoria'), '5');
    await escribir(pantalla.querySelector('#fp-descripcion'), 'Domo de luces');
    await escribir(pantalla.querySelector('#fp-precio'), '500000');
    await escribir(pantalla.querySelector('#fp-capacidad'), '80');
    await enviar(pantalla.querySelector('form'));

    expect(onGuardar).toHaveBeenCalledTimes(1);
    const datos = onGuardar.calls.mostRecent().args[0];
    expect(datos.nombre).toBe('Galáctico Rooftop'); // con trim()
    expect(datos.categoriaId).toBe(5); // el texto del <select> se convierte a número
    expect(datos.precio).toBe(500000); // número, no "500000"
    expect(datos.capacidad).toBe(80);
    expect(datos.precioOferta).toBeUndefined(); // sin oferta
  });

  it('rechaza un precio de oferta mayor o igual al precio normal', async () => {
    const onGuardar = jasmine.createSpy('onGuardar');
    const pantalla = await renderizar(<FormularioProducto categorias={CATEGORIAS} inicial={PRODUCTOS[0]} onGuardar={onGuardar} onCancelar={() => {}} />);
    await escribir(pantalla.querySelector('#fp-oferta'), '900000');
    await enviar(pantalla.querySelector('form'));
    expect(pantalla.textContent).toContain('La oferta debe ser menor al precio normal');
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('en modo EDITAR los campos vienen rellenos con el salón recibido', async () => {
    const pantalla = await renderizar(<FormularioProducto categorias={CATEGORIAS} inicial={PRODUCTOS[1]} onGuardar={() => {}} onCancelar={() => {}} />);
    expect(pantalla.querySelector<HTMLInputElement>('#fp-nombre')!.value).toBe('Blue Lagoon Pool Club');
    expect(pantalla.querySelector<HTMLInputElement>('#fp-oferta')!.value).toBe('540000');
  });

  it('el botón Cancelar llama a onCancelar', async () => {
    const onCancelar = jasmine.createSpy('onCancelar');
    const pantalla = await renderizar(<FormularioProducto categorias={CATEGORIAS} onGuardar={() => {}} onCancelar={onCancelar} />);
    await clic(porTexto(pantalla, 'button', 'Cancelar'));
    expect(onCancelar).toHaveBeenCalled();
  });
});
