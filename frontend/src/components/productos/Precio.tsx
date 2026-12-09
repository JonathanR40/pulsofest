// ===========================================================
// components/productos/Precio.tsx — Muestra el precio y la oferta si existe
// Con oferta: precio normal tachado + precio de oferta + % de descuento
// ===========================================================
import type { Producto } from '../../types/Producto';
import { formatoPrecio, porcentajeDescuento, precioFinal, tieneOferta } from '../../utils/formato';

interface Props {
  producto: Producto;
}

export function Precio({ producto }: Props) {
  if (!tieneOferta(producto)) {
    return <div className="precio">{formatoPrecio(producto.precio)}</div>;
  }
  return (
    <div className="precio">
      <span className="precio-original me-2">{formatoPrecio(producto.precio)}</span>
      {formatoPrecio(precioFinal(producto))}
      <span className="badge-oferta ms-2">-{porcentajeDescuento(producto)}%</span>
    </div>
  );
}
