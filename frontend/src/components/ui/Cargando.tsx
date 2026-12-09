// ===========================================================
// components/ui/Cargando.tsx — Indicador mientras llega la respuesta de la API
// Se usa con "return temprano": if (cargando) return <Cargando />;
// ===========================================================

interface Props {
  texto?: string;
}

export function Cargando({ texto = 'Cargando...' }: Props) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border" style={{ color: 'var(--violeta)' }} aria-hidden="true" />
      <p className="mt-2 subtitulo-claro">{texto}</p>
    </div>
  );
}
