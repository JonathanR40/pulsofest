// ===========================================================
// components/productos/EtiquetaCategoria.tsx — "Pastilla" de color con la temática
// El color ahora viene de la API (antes eran clases fijas .tag-piscina, etc.)
// ===========================================================
import type { Categoria } from '../../types/Categoria';
import { colorTextoSobre } from '../../utils/formato';

interface Props {
  categoria?: Categoria; // opcional: si la categoría fue borrada, se muestra "Sin categoría"
}

export function EtiquetaCategoria({ categoria }: Props) {
  if (!categoria) {
    return <span className="tag-tematica bg-secondary">Sin categoría</span>;
  }
  return (
    <span className="tag-tematica" style={{ backgroundColor: categoria.color, color: colorTextoSobre(categoria.color) }}>
      <i className={`bi ${categoria.icono} me-1`} aria-hidden="true" />
      {categoria.nombre}
    </span>
  );
}
