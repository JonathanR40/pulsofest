// ===========================================================
// pages/tienda/Carrito.tsx — Carrito de reservas (antes carrito.html)
//
// Mismas reglas que la versión HTML:
//   - sin sesión -> pide iniciar sesión
//   - admin      -> el carrito es solo para cuentas de usuario
//   - vacío      -> invita a explorar el catálogo
// Novedad: "Ir a pagar" lleva al checkout con pago simulado.
// ===========================================================
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useCarrito } from '../../hooks/useCarrito';
import { useProductos } from '../../hooks/useProductos';
import { FilaCarrito } from '../../components/carrito/FilaCarrito';
import { ResumenCarrito } from '../../components/carrito/ResumenCarrito';
import { AlertaVacio } from '../../components/ui/AlertaVacio';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { armarDetalle, calcularTotal } from '../../utils/carrito';

export function Carrito() {
  const { sesion } = useAuth();
  const { items, cambiarCantidad, quitar, vaciar } = useCarrito();
  const { productos, cargando, error } = useProductos();
  const navigate = useNavigate();

  // Contenido según la situación (return temprano en cada caso)
  function contenido() {
    if (!sesion) {
      return (
        <AlertaVacio icono="bi-lock">
          Debes <Link to="/login" state={{ desde: '/carrito' }}>iniciar sesión</Link> para ver tu carrito.
        </AlertaVacio>
      );
    }
    if (sesion.rol !== 'usuario') {
      return <AlertaVacio>El carrito está disponible solo para cuentas de tipo usuario.</AlertaVacio>;
    }
    if (cargando) return <Cargando texto="Cargando tu carrito..." />;
    if (error) return <MensajeError mensaje={error} />;

    const detalle = armarDetalle(items, productos);
    if (detalle.length === 0) {
      return (
        <AlertaVacio icono="bi-cart-x">
          Tu carrito está vacío. <Link to="/catalogo">Explora el catálogo</Link> y elige tu salón.
        </AlertaVacio>
      );
    }

    return (
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="table-responsive">
            <table className="table align-middle tabla-admin mb-0">
              <thead>
                <tr>
                  <th>Salón</th>
                  <th>Precio día</th>
                  <th>Días</th>
                  <th>Subtotal</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {detalle.map((item) => (
                  <FilaCarrito key={item.producto.id} item={item} onCambiarCantidad={cambiarCantidad} onEliminar={quitar} />
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="btn btn-link text-danger mt-2 px-0"
            onClick={() => {
              if (confirm('¿Vaciar el carrito?')) vaciar();
            }}
          >
            <i className="bi bi-trash me-1" aria-hidden="true" />Vaciar carrito
          </button>
        </div>
        <div className="col-lg-4">
          <ResumenCarrito items={detalle} total={calcularTotal(detalle)} textoBoton="Ir a pagar" onContinuar={() => navigate('/checkout')} />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 py-lg-5">
      <h1 className="h2 mb-4">
        <i className="bi bi-cart3 me-2" aria-hidden="true" />Mi carrito de reservas
      </h1>
      {contenido()}
    </div>
  );
}
