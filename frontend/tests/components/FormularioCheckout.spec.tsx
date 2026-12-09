// ===========================================================
// Pruebas del CHECKOUT: components/checkout/FormularioCheckout.tsx
// Renderizado condicional según el método de pago + validaciones + evento onPagar.
// ===========================================================
import { FormularioCheckout } from '../../src/components/checkout/FormularioCheckout';
import type { DatosCliente } from '../../src/types/Orden';
import type { DatosPago } from '../../src/types/Pago';
import { clic, enviar, escribir, renderizar } from '../utilidades/render';

// Fecha válida: 15 días desde hoy, en formato AAAA-MM-DD
function fechaFutura(): string {
  const d = new Date();
  d.setDate(d.getDate() + 15);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

describe('<FormularioCheckout />', () => {
  const datosSesion = { nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', telefono: '+56922222222' };

  it('rellena automáticamente los datos del usuario conectado', async () => {
    const pantalla = await renderizar(<FormularioCheckout datosIniciales={datosSesion} procesando={false} onPagar={() => {}} />);
    expect(pantalla.querySelector<HTMLInputElement>('#co-nombre')!.value).toBe('Fernandito Torres');
    expect(pantalla.querySelector<HTMLInputElement>('#co-email')!.value).toBe('usuario@pulsofest.com');
  });

  it('muestra los campos de tarjeta y los oculta al elegir transferencia', async () => {
    const pantalla = await renderizar(<FormularioCheckout procesando={false} onPagar={() => {}} />);
    expect(pantalla.querySelector('[data-testid="campos-tarjeta"]')).not.toBeNull();
    await clic(pantalla.querySelector('#metodo-transferencia'));
    expect(pantalla.querySelector('[data-testid="campos-tarjeta"]')).toBeNull();
    expect(pantalla.querySelector('[data-testid="aviso-transferencia"]')).not.toBeNull();
  });

  it('formatea el número de tarjeta en grupos de 4 mientras se escribe', async () => {
    const pantalla = await renderizar(<FormularioCheckout procesando={false} onPagar={() => {}} />);
    const numero = pantalla.querySelector<HTMLInputElement>('#co-numero')!;
    await escribir(numero, '4111111111111111');
    expect(numero.value).toBe('4111 1111 1111 1111');
  });

  it('con tarjeta inválida muestra errores y no paga', async () => {
    const onPagar = jasmine.createSpy('onPagar');
    const pantalla = await renderizar(<FormularioCheckout datosIniciales={datosSesion} procesando={false} onPagar={onPagar} />);
    await escribir(pantalla.querySelector('#co-fecha'), fechaFutura());
    await escribir(pantalla.querySelector('#co-numero'), '4111111111111112'); // no cumple Luhn
    await enviar(pantalla.querySelector('form'));
    expect(pantalla.textContent).toContain('El número de tarjeta no es válido');
    expect(onPagar).not.toHaveBeenCalled();
  });

  it('con datos válidos (transferencia) entrega cliente y pago al padre', async () => {
    const onPagar = jasmine.createSpy<(c: DatosCliente, p: DatosPago) => void>('onPagar');
    const pantalla = await renderizar(<FormularioCheckout datosIniciales={datosSesion} procesando={false} onPagar={onPagar} />);
    await escribir(pantalla.querySelector('#co-fecha'), fechaFutura());
    await clic(pantalla.querySelector('#metodo-transferencia'));
    await enviar(pantalla.querySelector('form'));
    expect(onPagar).toHaveBeenCalledTimes(1);
    const [cliente, pago] = onPagar.calls.mostRecent().args;
    expect(cliente.nombre).toBe('Fernandito Torres');
    expect(pago).toEqual({ metodo: 'transferencia' });
  });

  it('mientras procesa, el botón muestra "Procesando pago..." y se bloquea', async () => {
    const pantalla = await renderizar(<FormularioCheckout procesando onPagar={() => {}} />);
    const boton = pantalla.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(boton.textContent).toContain('Procesando pago');
    expect(boton.disabled).toBeTrue();
  });
});
