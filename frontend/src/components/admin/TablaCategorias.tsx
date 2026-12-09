// ===========================================================
// components/admin/TablaCategorias.tsx — Tabla del mantenedor de categorías
// Muestra cuántos salones tiene cada categoría (no se puede borrar si tiene).
// ===========================================================
import type { Categoria } from '../../types/Categoria';
import { EtiquetaCategoria } from '../productos/EtiquetaCategoria';

interface Props {
  categorias: Categoria[];
  conteo: Record<number, number>; // { 1: 2, 3: 2, ... } (id de categoría -> cantidad de salones)
  onEditar: (categoria: Categoria) => void;
  onEliminar: (categoria: Categoria) => void;
}

export function TablaCategorias({ categorias, conteo, onEditar, onEliminar }: Props) {
  return (
    <div className="table-responsive">
      <table className="table align-middle tabla-admin mb-0">
        <thead>
          <tr>
            <th>Etiqueta</th>
            <th className="d-none d-md-table-cell">Descripción</th>
            <th>Salones</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {categorias.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center text-muted py-4">No hay categorías creadas.</td>
            </tr>
          )}
          {categorias.map((c) => {
            const cantidad = conteo[c.id] ?? 0;
            return (
              <tr key={c.id}>
                <td><EtiquetaCategoria categoria={c} /></td>
                <td className="small text-muted d-none d-md-table-cell">{c.descripcion}</td>
                <td>{cantidad}</td>
                <td className="text-end text-nowrap">
                  <button type="button" className="btn btn-sm btn-outline-secondary me-1" aria-label={`Editar ${c.nombre}`} onClick={() => onEditar(c)}>
                    <i className="bi bi-pencil" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    aria-label={`Eliminar ${c.nombre}`}
                    title={cantidad > 0 ? 'Tiene salones asociados' : 'Eliminar'}
                    onClick={() => onEliminar(c)}
                  >
                    <i className="bi bi-trash" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
