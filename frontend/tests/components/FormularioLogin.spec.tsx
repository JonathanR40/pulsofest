// ===========================================================
// Pruebas de ESTADO de formularios: components/auth/FormularioLogin.tsx
// Tarea de la pauta: "Verifica que el estado de un formulario cambia
// correctamente cuando el usuario introduce texto".
// ===========================================================
import { FormularioLogin } from '../../src/components/auth/FormularioLogin';
import { enviar, escribir, renderizar } from '../utilidades/render';

describe('<FormularioLogin />', () => {
  it('los inputs controlados reflejan lo que escribe el usuario', async () => {
    const pantalla = await renderizar(<FormularioLogin onIngresar={() => {}} />);
    const email = pantalla.querySelector<HTMLInputElement>('#login-email')!;
    await escribir(email, 'usuario@pulsofest.com');
    expect(email.value).toBe('usuario@pulsofest.com');
  });

  it('con un correo inválido muestra aviso y NO llama a onIngresar', async () => {
    const onIngresar = jasmine.createSpy('onIngresar');
    const pantalla = await renderizar(<FormularioLogin onIngresar={onIngresar} />);
    await escribir(pantalla.querySelector('#login-email'), 'correo-malo');
    await enviar(pantalla.querySelector('form'));
    expect(pantalla.querySelector('[role="alert"]')?.textContent).toContain('correo válido');
    expect(onIngresar).not.toHaveBeenCalled();
  });

  it('con datos válidos entrega email y clave al padre', async () => {
    const onIngresar = jasmine.createSpy('onIngresar');
    const pantalla = await renderizar(<FormularioLogin onIngresar={onIngresar} />);
    await escribir(pantalla.querySelector('#login-email'), '  admin@pulsofest.com ');
    await escribir(pantalla.querySelector('#login-password'), 'admin123');
    await enviar(pantalla.querySelector('form'));
    expect(onIngresar).toHaveBeenCalledOnceWith('admin@pulsofest.com', 'admin123');
  });

  it('muestra el error que viene de la API por props', async () => {
    const pantalla = await renderizar(<FormularioLogin onIngresar={() => {}} errorApi="Correo o contraseña incorrectos." />);
    expect(pantalla.querySelector('[role="alert"]')?.textContent).toContain('incorrectos');
  });
});
