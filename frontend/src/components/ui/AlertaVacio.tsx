// ===========================================================
// components/ui/AlertaVacio.tsx — Recuadro punteado para listas vacías
// Ej: "Tu carrito está vacío", "No hay salones para esta temática"
// ===========================================================
import type { ReactNode } from 'react';

interface Props {
  icono?: string; // ícono grande opcional
  children: ReactNode; // el contenido (texto, enlaces) que pone el padre
}

export function AlertaVacio({ icono, children }: Props) {
  return (
    <div className="alerta-vacio">
      {icono && <i className={`bi ${icono} display-6 d-block mb-2`} aria-hidden="true" />}
      {children}
    </div>
  );
}
