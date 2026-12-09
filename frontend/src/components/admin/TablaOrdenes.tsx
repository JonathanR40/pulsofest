// ===========================================================
// components/admin/TablaOrdenes.tsx — Órdenes de compra (pagadas / rechazadas)
// El admin puede cambiar el estado (PATCH) o eliminar la orden (DELETE).
// ===========================================================
import type { EstadoOrden, Orden } from '../../types/Orden';
import { formatoFecha, formatoPrecio } from '../../utils/formato';
import { COLOR_ESTADO, NOMBRE_METODO } from '../../utils/constantes';

interface Props {
  ordenes: Orden[];
  onCambiarEstado?: (id: number, estado: EstadoOrden) => void; // opcional: sin él, la tabla es de solo lectura
  onEliminar?: (id: number) => void;
}

export function TablaOrdenes({ ordenes, onCambiarEstado, onEliminar }: Props) {
  const conAcciones = Boolean(onCambiarEstado || onEliminar);

  return (
    <div className="table-responsive">
      <table className="table align-middle tabla-admin mb-0">
        <thead>
          <tr>
            <th>Código</th>
            <th className="d-none d-md-table-cell">Fecha compra</th>
            <th>Cliente</th>
            <th className="d-none d-lg-table-cell">Salones</th>
            <th className="d-none d-md-table-cell">Evento</th>
            <th>Total</th>
            <th>Estado</th>
            {conAcciones && <th className="text-end">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {ordenes.length === 0 && (
            <tr>
              <td colSpan={8} className="text-center text-muted py-4">No hay órdenes registradas.</td>
            </tr>
          )}
          {ordenes.map((o) => (
            <tr key={o.id}>
              <td className="fw-semibold text-nowrap">{o.codigo}</td>
              <td className="d-none d-md-table-cell">{formatoFecha(o.fecha)}</td>
              <td>
                {o.cliente.nombre}
                <div className="small text-muted">{NOMBRE_METODO[o.metodoPago]}{o.ultimos4 ? ` ****${o.ultimos4}` : ''}</div>
              </td>
              <td className="d-none d-lg-table-cell small">{o.items.map((i) => `${i.nombre} (${i.cantidad})`).join(', ')}</td>
              <td className="d-none d-md-table-cell">{formatoFecha(o.cliente.fechaEvento)}</td>
              <td className="fw-bold">{formatoPrecio(o.total)}</td>
              <td>
                {onCambiarEstado ? (
                  <select
                    className="form-select form-select-sm"
                    value={o.estado}
                    aria-label={`Estado de la orden ${o.codigo}`}
                    onChange={(e) => onCambiarEstado(o.id, e.target.value as EstadoOrden)}
                  >
                    <option value="pagada">Pagada</option>
                    <option value="rechazada">Rechazada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                ) : (
                  <span className={`badge ${COLOR_ESTADO[o.estado]}`}>{o.estado}</span>
                )}
              </td>
              {conAcciones && (
                <td className="text-end">
                  {onEliminar && (
                    <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Eliminar orden ${o.codigo}`} onClick={() => onEliminar(o.id)}>
                      <i className="bi bi-trash" aria-hidden="true" />
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
