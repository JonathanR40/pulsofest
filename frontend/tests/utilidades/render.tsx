// ===========================================================
// tests/utilidades/render.tsx — Ayudantes para probar componentes React con Jasmine
//
// No usamos librerías extra: se monta el componente con createRoot (igual que main.tsx)
// y se envuelve cada acción en act(), que le dice a React "procesa los cambios
// de estado antes de que revise el resultado".
// ===========================================================
import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { ToastProvider } from '../../src/context/ToastProvider';
import { AuthProvider } from '../../src/context/AuthProvider';
import { CarritoProvider } from '../../src/context/CarritoProvider';

// Le avisa a React que estamos en un entorno de pruebas (evita advertencias de act)
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const montados: { raiz: Root; contenedor: HTMLElement }[] = [];

// Dibuja un componente en un <div> del documento y devuelve ese contenedor
export async function renderizar(ui: ReactNode): Promise<HTMLElement> {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  const raiz = createRoot(contenedor);
  await act(async () => {
    raiz.render(ui);
  });
  montados.push({ raiz, contenedor });
  return contenedor;
}

// Desmonta todo lo dibujado (se ejecuta después de cada prueba)
export async function limpiar(): Promise<void> {
  while (montados.length) {
    const { raiz, contenedor } = montados.pop()!;
    await act(async () => raiz.unmount());
    contenedor.remove();
  }
}

// afterEach global: cada prueba empieza con la pantalla y el localStorage limpios
afterEach(async () => {
  await limpiar();
  localStorage.clear();
});

// Envuelve un componente con todo lo que necesita la app real:
// rutas en memoria + avisos + sesión + carrito
export function conProveedores(ui: ReactNode, ruta = '/'): ReactNode {
  return (
    <MemoryRouter initialEntries={[ruta]}>
      <ToastProvider>
        <AuthProvider>
          <CarritoProvider>{ui}</CarritoProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

// Simula un clic del usuario
export async function clic(elemento: Element | null): Promise<void> {
  if (!elemento) throw new Error('clic(): el elemento no existe');
  await act(async () => {
    elemento.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

// Simula que el usuario escribe en un input / textarea, o elige en un select
export async function escribir(elemento: Element | null, valor: string): Promise<void> {
  if (!elemento) throw new Error('escribir(): el elemento no existe');
  const campo = elemento as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  // React controla el "value": hay que usar el setter nativo para que detecte el cambio
  const prototipo = Object.getPrototypeOf(campo) as object;
  const setter = Object.getOwnPropertyDescriptor(prototipo, 'value')?.set;
  await act(async () => {
    setter?.call(campo, valor);
    const evento = campo.tagName === 'SELECT' ? 'change' : 'input';
    campo.dispatchEvent(new Event(evento, { bubbles: true }));
  });
}

// Envía un formulario (como presionar el botón submit)
export async function enviar(formulario: Element | null): Promise<void> {
  if (!formulario) throw new Error('enviar(): el formulario no existe');
  await act(async () => {
    formulario.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

// Espera (máximo "ms") a que se cumpla una condición. Útil con datos que llegan de la API
export async function esperarQue(condicion: () => boolean, ms = 2000): Promise<void> {
  const inicio = Date.now();
  while (!condicion()) {
    if (Date.now() - inicio > ms) throw new Error('esperarQue(): se agotó el tiempo');
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 20));
    });
  }
}

// Busca un elemento por selector CSS cuyo texto contenga "texto"
export function porTexto(contenedor: ParentNode, selector: string, texto: string): HTMLElement | null {
  const elementos = Array.from(contenedor.querySelectorAll<HTMLElement>(selector));
  return elementos.find((el) => el.textContent?.includes(texto)) ?? null;
}
