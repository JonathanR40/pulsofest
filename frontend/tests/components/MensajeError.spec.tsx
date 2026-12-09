// ===========================================================
// Pruebas de RENDERIZADO CONDICIONAL: components/ui/MensajeError.tsx
// Tarea de la pauta: "Verifica que un mensaje de error solo se muestre
// cuando hay un error presente".
// ===========================================================
import { MensajeError } from '../../src/components/ui/MensajeError';
import { renderizar } from '../utilidades/render';

describe('<MensajeError />', () => {
  it('NO dibuja nada cuando el mensaje es null', async () => {
    const pantalla = await renderizar(<MensajeError mensaje={null} />);
    expect(pantalla.querySelector('[role="alert"]')).toBeNull();
    expect(pantalla.innerHTML).toBe('');
  });

  it('muestra el error cuando existe', async () => {
    const pantalla = await renderizar(<MensajeError mensaje="No se pudieron cargar los salones" />);
    const alerta = pantalla.querySelector('[role="alert"]');
    expect(alerta).not.toBeNull();
    expect(alerta?.textContent).toContain('No se pudieron cargar los salones');
  });
});
