// ===========================================================
// pages/tienda/CompraFallida.tsx — "No se pudo realizar el pago" (pauta fig. 8)
// El mensaje llega desde el Checkout a través del "state" de la navegación.
// El carrito NO se vacía: el cliente puede reintentar.
// ===========================================================
import { Link, useLocation } from 'react-router';

interface EstadoFallo {
  mensaje?: string;
  codigo?: string;
}

export function CompraFallida() {
  const location = useLocation();
  // state puede venir vacío si alguien entra directo a la URL
  const estado = (location.state ?? {}) as EstadoFallo;

  return (
    <div className="container py-5" style={{ maxWidth: 640 }}>
      <div className="card card-form text-center">
        <div className="card-body p-4 p-md-5">
          <i className="bi bi-x-circle-fill display-4 text-danger" aria-hidden="true" />
          <h1 className="h2 mt-2">No se pudo realizar el pago</h1>
          <p className="text-muted">{estado.mensaje ?? 'El pago fue rechazado.'}</p>
          {estado.codigo && (
            <p className="small">
              Intento registrado con el código <strong>{estado.codigo}</strong>.
            </p>
          )}
          <p className="small">Tus salones siguen guardados en el carrito.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
            <Link to="/checkout" className="btn btn-agregar w-auto px-4">Intentar de nuevo</Link>
            <Link to="/carrito" className="btn btn-outline-secondary">Volver al carrito</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
