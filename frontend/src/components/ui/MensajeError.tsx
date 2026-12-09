// ===========================================================
// components/ui/MensajeError.tsx — Muestra un error SOLO si existe
//
// Renderizado condicional: si mensaje es null, el componente no dibuja nada.
// Probado en tests/components/MensajeError.spec.tsx
// ===========================================================

interface Props {
  mensaje: string | null; // null = sin error
}

export function MensajeError({ mensaje }: Props) {
  // Return temprano: sin error no hay nada que mostrar
  if (!mensaje) return null;

  return (
    <div className="alert alert-danger py-2 small" role="alert">
      <i className="bi bi-exclamation-triangle me-1" aria-hidden="true" />
      {mensaje}
    </div>
  );
}
