// ===========================================================
// components/carrito/ResumenCarrito.tsx — Caja con el total y el botón para seguir
// Se reutiliza en el carrito ("Ir a pagar") y en el checkout (solo resumen).
// ===========================================================
import type { ItemCarritoDetalle } from '../../types/Carrito';
import { formatoPrecio } from '../../utils/formato';

interface Props {
  items: ItemCarritoDetalle[];
  total: number;
  textoBoton?: string; // si no viene, no se muestra botón
  onContinuar?: () => void;
}

export function ResumenCarrito({ items, total, textoBoton, onContinuar }: Props) {
  return (
    <div className="card card-form">
      <div className="card-body p-4">
        <h4 className="h5 mb-3">Resumen de la reserva</h4>
        <ul className="list-unstyled small mb-3">
          {items.map((item) => (
            <li key={item.producto.id} className="d-flex justify-content-between gap-2 mb-1">
              <span>
                {item.producto.nombre} × {item.cantidad} {item.cantidad === 1 ? 'día' : 'días'}
              </span>
              <span className="fw-semibold">{formatoPrecio(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <hr />
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">Total</span>
          <span className="h4 mb-0" style={{ color: 'var(--violeta)' }}>
            {formatoPrecio(total)}
          </span>
        </div>
        {/* El botón solo aparece si el padre pasó texto y función */}
        {textoBoton && onContinuar && (
          <button type="button" className="btn btn-agregar mt-3" onClick={onContinuar}>
            {textoBoton}
          </button>
        )}
      </div>
    </div>
  );
}
