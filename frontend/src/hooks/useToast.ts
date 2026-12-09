// ===========================================================
// hooks/useToast.ts — Hook personalizado para mostrar avisos
// Uso: const { mostrarToast } = useToast(); mostrarToast('Guardado ✔');
// ===========================================================
import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import type { ToastContexto } from '../context/ToastContext';

export function useToast(): ToastContexto {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>');
  }
  return contexto;
}
