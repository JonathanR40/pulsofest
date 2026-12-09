// ===========================================================
// context/ToastProvider.tsx — Guarda la lista de avisos y los dibuja
// Cada aviso desaparece solo después de DURACION_MS.
// ===========================================================
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ToastContext } from './ToastContext';
import type { Toast, ToastContexto, TipoToast } from './ToastContext';
import { ToastContenedor } from '../components/ui/ToastContenedor';

const DURACION_MS = 2500; // milisegundos que dura visible cada aviso

interface Props {
  children: ReactNode;
}

export function ToastProvider({ children }: Props) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  // useRef: guarda un contador que NO redibuja la pantalla al cambiar
  const siguienteId = useRef(1);

  const cerrarToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const mostrarToast = useCallback(
    (mensaje: string, tipo: TipoToast = 'success') => {
      const id = siguienteId.current++;
      setToasts((prev) => [...prev, { id, mensaje, tipo }]);
      setTimeout(() => cerrarToast(id), DURACION_MS); // se borra solo
    },
    [cerrarToast],
  );

  const valor = useMemo<ToastContexto>(() => ({ toasts, mostrarToast, cerrarToast }), [toasts, mostrarToast, cerrarToast]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <ToastContenedor />
    </ToastContext.Provider>
  );
}
