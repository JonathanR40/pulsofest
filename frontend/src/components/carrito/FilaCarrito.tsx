// ===========================================================
// components/carrito/FilaCarrito.tsx — Una fila de la tabla del carrito
// Botones - / + para cambiar los días y botón para quitar el salón.
// Avisa al padre (Carrito.tsx) con callbacks; no toca el carrito directamente.
// ===========================================================
import type { ItemCarritoDetalle } from '../../types/Carrito';
import { formatoPrecio, imagenDe } from '../../utils/formato';
import { MAX_DIAS } from '../../context/carritoReducer';

interface Props {
  item: ItemCarritoDetalle;
  onCambiarCantidad: (productoId: number, cantidad: number) => void;
  onEliminar: (productoId: number) => void;
}

export function FilaCarrito({ item, onCambiarCantidad, onEliminar }: Props) {
  const { producto, cantidad, precioUnitario, subtotal } = item; // desestructuración

  return (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-2">
          <img src={imagenDe(producto)} className="miniatura-tabla" alt={producto.nombre} />
          <span className="fw-semibold">{producto.nombre}</span>
        </div>
      </td>
      <td>{formatoPrecio(precioUnitario)}</td>
      <td style={{ minWidth: 130 }}>
        <div className="input-group input-group-sm">
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label={`Quitar un día a ${producto.nombre}`}
            onClick={() => onCambiarCantidad(producto.id, cantidad - 1)}
          >
            -
          </button>
          <input type="text" className="form-control text-center" value={cantidad} readOnly aria-label="Días reservados" />
          <button
            type="button"
            className="btn btn-outline-secondary"
            aria-label={`Agregar un día a ${producto.nombre}`}
            disabled={cantidad >= MAX_DIAS}
            onClick={() => onCambiarCantidad(producto.id, cantidad + 1)}
          >
            +
          </button>
        </div>
      </td>
      <td className="fw-bold">{formatoPrecio(subtotal)}</td>
      <td className="text-end">
        <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${producto.nombre}`} onClick={() => onEliminar(producto.id)}>
          <i className="bi bi-trash" aria-hidden="true" />
        </button>
      </td>
    </tr>
  );
}
