// ===========================================================
// components/admin/TablaProductos.tsx — Tabla de salones del panel admin
// Reemplaza a pfRenderTablaProductos de admin-productos.js
// ===========================================================
import type { Producto } from '../../types/Producto';
import type { Categoria } from '../../types/Categoria';
import { formatoPrecio, imagenDe, tieneOferta } from '../../utils/formato';
import { EtiquetaCategoria } from '../productos/EtiquetaCategoria';

interface Props {
  productos: Producto[];
  categorias: Categoria[];
  onEditar: (producto: Producto) => void;
  onEliminar: (id: number) => void;
}

export function TablaProductos({ productos, categorias, onEditar, onEliminar }: Props) {
  return (
    <div className="table-responsive">
      <table className="table align-middle tabla-admin mb-0">
        <thead>
          <tr>
            <th>Imagen</th>
            <th>Nombre</th>
            <th>Temática</th>
            <th>Precio</th>
            <th className="d-none d-md-table-cell">Capacidad</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center text-muted py-4">No hay salones cargados.</td>
            </tr>
          )}
          {productos.map((p) => (
            <tr key={p.id}>
              <td><img src={imagenDe(p)} className="miniatura-tabla" alt={p.nombre} /></td>
              <td className="fw-semibold">
                {p.nombre}
                {p.destacado && <i className="bi bi-star-fill ms-1 text-warning" title="Destacado" aria-label="Destacado" />}
              </td>
              <td><EtiquetaCategoria categoria={categorias.find((c) => c.id === p.categoriaId)} /></td>
              <td>
                {formatoPrecio(p.precio)}
                {tieneOferta(p) && <div className="small text-success">Oferta: {formatoPrecio(p.precioOferta as number)}</div>}
              </td>
              <td className="d-none d-md-table-cell">{p.capacidad}</td>
              <td className="text-end text-nowrap">
                <button type="button" className="btn btn-sm btn-outline-secondary me-1" aria-label={`Editar ${p.nombre}`} onClick={() => onEditar(p)}>
                  <i className="bi bi-pencil" aria-hidden="true" />
                </button>
                <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${p.nombre}`} onClick={() => onEliminar(p.id)}>
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
