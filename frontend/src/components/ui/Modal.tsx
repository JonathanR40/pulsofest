// ===========================================================
// components/ui/Modal.tsx — Ventana emergente con estilos de Bootstrap
//
// En la versión HTML el modal se abría con el JavaScript de Bootstrap.
// En React lo controla el ESTADO del padre: si "abierto" es false, no se dibuja.
// ===========================================================
import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface Props {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

export function Modal({ abierto, titulo, onCerrar, children }: Props) {
  // Cerrar con la tecla Escape (solo mientras el modal está abierto)
  useEffect(() => {
    if (!abierto) return;
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') onCerrar();
    }
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar); // limpieza
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    // Fragment <>...</>: devuelve el modal y el fondo oscuro sin un div extra
    <>
      <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-dialog modal-dialog-scrollable">
          <div className="modal-content modal-pulso">
            <div className="modal-header">
              <h5 className="modal-title">{titulo}</h5>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} />
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
