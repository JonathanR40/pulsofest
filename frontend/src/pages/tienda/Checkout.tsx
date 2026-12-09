// ===========================================================
// pages/tienda/Checkout.tsx — Paso de pago (nuevo en la entrega 2)
//
// Flujo "primero la API, después el estado":
//   1. crearOrden()  -> POST /api/ordenes con { cliente, items (id + días), pago }.
//                       El BACKEND calcula el total con los precios de MySQL,
//                       procesa el pago simulado (PagoService) y guarda la orden
//                       aunque se rechace. El usuario sale del token JWT.
//   2. estado "pagada"    -> vaciar carrito y ir a /compra/exitosa/:id
//      estado "rechazada" -> ir a /compra/fallida (el carrito se mantiene)
//   3. 400 (tarjeta inválida, fecha pasada...) -> se muestra el mensaje del backend
// Si hay sesión, los datos del cliente se rellenan automáticamente (pauta, nota fig. 6).
// ===========================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useCarrito } from '../../hooks/useCarrito';
import { useProductos } from '../../hooks/useProductos';
import { FormularioCheckout } from '../../components/checkout/FormularioCheckout';
import { ResumenCarrito } from '../../components/carrito/ResumenCarrito';
import { AlertaVacio } from '../../components/ui/AlertaVacio';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { crearOrden } from '../../services/ordenes';
import { mensajeDeError } from '../../services/http';
import type { DatosCliente } from '../../types/Orden';
import type { DatosPago } from '../../types/Pago';
import { aItemsSolicitud, armarDetalle, calcularTotal } from '../../utils/carrito';

export function Checkout() {
  const { sesion } = useAuth();
  const { items, vaciar } = useCarrito();
  const { productos, cargando, error } = useProductos();
  const navigate = useNavigate();

  const [procesando, setProcesando] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  if (cargando) return <Cargando texto="Preparando el pago..." />;

  const detalle = armarDetalle(items, productos);
  const total = calcularTotal(detalle);

  async function pagar(cliente: DatosCliente, pago: DatosPago) {
    if (!sesion) return;
    setProcesando(true);
    setErrorPago(null);
    try {
      // 1. El backend procesa el pago y registra la orden (solo se envían id y días de cada salón)
      const orden = await crearOrden({
        cliente,
        items: aItemsSolicitud(detalle),
        pago, // el número completo y el CVV no se guardan: la BD solo recibe los últimos 4
      });

      // 2. Navegación según el resultado que decidió el servidor
      if (orden.estado === 'pagada') {
        navigate(`/compra/exitosa/${orden.id}`, { replace: true });
        vaciar();
      } else {
        navigate('/compra/fallida', {
          state: { mensaje: orden.motivoRechazo ?? 'El pago fue rechazado.', codigo: orden.codigo },
        });
      }
    } catch (e) {
      setErrorPago(mensajeDeError(e, 'No se pudo registrar la reserva.'));
      setProcesando(false);
    }
  }

  return (
    <div className="container py-4 py-lg-5">
      <h1 className="h2 mb-1">
        <i className="bi bi-bag-check me-2" aria-hidden="true" />Finalizar reserva
      </h1>
      <p className="subtitulo-claro mb-4">Completa tus datos y el método de pago.</p>

      <MensajeError mensaje={error ?? errorPago} />

      {detalle.length === 0 ? (
        <AlertaVacio icono="bi-cart-x">
          No hay salones en tu carrito. <Link to="/catalogo">Explora el catálogo</Link>
        </AlertaVacio>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card card-form">
              <div className="card-body p-4">
                <FormularioCheckout
                  datosIniciales={{ nombre: sesion?.nombre, email: sesion?.email, telefono: sesion?.telefono }}
                  procesando={procesando}
                  onPagar={pagar}
                />
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <ResumenCarrito items={detalle} total={total} />
            <Link to="/carrito" className="d-inline-block mt-3 small">
              <i className="bi bi-arrow-left me-1" aria-hidden="true" />Volver al carrito
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
