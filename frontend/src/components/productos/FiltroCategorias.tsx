// ===========================================================
// components/productos/FiltroCategorias.tsx — Botones para filtrar por temática
//
// No guarda el filtro: lo recibe por props (seleccionada) y avisa al padre
// cuando el usuario elige otro (onSeleccionar). Así el padre puede
// combinarlo con la búsqueda y el orden.
// ===========================================================
import type { Categoria } from '../../types/Categoria';

export const TODAS = 'todas';

// Lo que puede estar seleccionado: el id numérico de una categoría o "todas"
export type IdFiltro = number | typeof TODAS;

interface Props {
  categorias: Categoria[];
  seleccionada: IdFiltro; // id de la categoría o "todas"
  onSeleccionar: (id: IdFiltro) => void;
}

export function FiltroCategorias({ categorias, seleccionada, onSeleccionar }: Props) {
  // Las opciones son "Todas" + una por cada categoría de la API
  const opciones: { id: IdFiltro; nombre: string }[] = [{ id: TODAS, nombre: 'Todas' }, ...categorias];

  return (
    <div className="filtros-catalogo text-center mb-3" role="group" aria-label="Filtrar por temática">
      {opciones.map((opcion) => (
        <button
          key={opcion.id}
          type="button"
          className={`btn ${opcion.id === seleccionada ? 'btn-pulso' : 'btn-outline-secondary'}`}
          aria-pressed={opcion.id === seleccionada}
          onClick={() => onSeleccionar(opcion.id)}
        >
          {opcion.nombre}
        </button>
      ))}
    </div>
  );
}
