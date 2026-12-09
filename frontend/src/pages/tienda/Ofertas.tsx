// ===========================================================
// pages/tienda/Ofertas.tsx — Todos los salones con precio rebajado
// (vista nueva de la entrega 2). Ordenados por mayor descuento.
// ===========================================================
import { ListaSalones } from '../../components/productos/ListaSalones';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito';
import { porcentajeDescuento, tieneOferta } from '../../utils/formato';

export function Ofertas() {
  const { productos, cargando, error } = useProductos();
  const { categorias } = useCategorias();
  const { puedeAgregar, agregarSalon } = useAgregarAlCarrito();

  const enOferta = productos.filter(tieneOferta).sort((a, b) => porcentajeDescuento(b) - porcentajeDescuento(a));

  return (
    <>
      <header className="hero pb-4">
        <div className="container">
          <span className="badge-oferta mb-2 d-inline-block">TIEMPO LIMITADO</span>
          <h1 className="titulo-pagina">
            Salones en <span>oferta</span>
          </h1>
          <p className="lead mb-0">Reserva hoy con descuento. Precios por día de evento.</p>
        </div>
      </header>
      <div className="container mb-5">
        <MensajeError mensaje={error} />
        {cargando ? (
          <Cargando texto="Buscando ofertas..." />
        ) : (
          !error && (
            <ListaSalones productos={enOferta} categorias={categorias} puedeAgregar={puedeAgregar} onAgregar={agregarSalon} mensajeVacio="Por ahora no hay salones en oferta." />
          )
        )}
      </div>
    </>
  );
}
