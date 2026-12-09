// ===========================================================
// components/ui/ToastContenedor.tsx — Dibuja los avisos flotantes
// Lee la lista desde el contexto (useToast) y los muestra arriba a la derecha.
// ===========================================================
import { useToast } from '../../hooks/useToast';

export function ToastContenedor() {
  const { toasts, cerrarToast } = useToast();

  return (
    <div className="toast-contenedor" aria-live="polite">
      {/* map + key: React exige un identificador único al dibujar listas */}
      {toasts.map((toast) => (
        <div key={toast.id} className={`alert alert-${toast.tipo} shadow d-flex align-items-start gap-2`} role="status">
          <span className="flex-grow-1">{toast.mensaje}</span>
          <button type="button" className="btn-close btn-sm" aria-label="Cerrar aviso" onClick={() => cerrarToast(toast.id)} />
        </div>
      ))}
    </div>
  );
}
