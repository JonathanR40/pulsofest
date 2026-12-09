// ===========================================================
// context/ToastContext.ts — Avisos flotantes ("toasts")
// Reemplaza a pfMostrarToast del antiguo ui.js
// ===========================================================
import { createContext } from 'react';

export type TipoToast = 'success' | 'danger' | 'warning' | 'info';

export interface Toast {
  id: number;
  mensaje: string;
  tipo: TipoToast;
}

export interface ToastContexto {
  toasts: Toast[];
  mostrarToast: (mensaje: string, tipo?: TipoToast) => void;
  cerrarToast: (id: number) => void;
}

export const ToastContext = createContext<ToastContexto | null>(null);
