// ===========================================================
// pages/tienda/CompraExitosa.tsx — Resumen de la compra aprobada (pauta fig. 7)
// Lee el :id de la URL y pide la orden a la API (findById).
// ===========================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { obtenerOrdenPorId } from '../../services/ordenes';
import type { Orden } from '../../types/Orden';
import { useAuth } from '../../hooks/useAuth';
import { Cargando } from '../../components/ui/Cargando';
import { AlertaVacio } from '../../components/ui/AlertaVacio';
import { formatoFecha, formatoPrecio } from '../../utils/formato';
import { NOMBRE_METODO } from '../../utils/constantes';

export function CompraExitosa() {
  const { id = '' } = useParams();
  const { sesion } = useAuth();
  const [orden, setOrden] = useState<Orden | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerOrdenPorId(Number(id)); // la URL entrega texto
        if (activo) setOrden(datos);
      } catch {
        // si no existe, orden queda en null y se muestra el aviso
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) return <Cargando texto="Cargando tu comprobante..." />;

  // Solo el dueño de la orden puede ver su comprobante
  if (!orden || orden.usuarioId !== sesion?.id) {
    return (
      <div className="container py-5">
        <AlertaVacio icono="bi-receipt">
          No encontramos esa reserva. <Link to="/mis-reservas">Ver mis reservas</Link>
        </AlertaVacio>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ maxWidth: 760 }}>
      <div className="card card-form">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <i className="bi bi-check-circle-fill display-4 text-success" aria-hidden="true" />
            <h1 className="h2 mt-2">¡Reserva confirmada!</h1>
            <p className="text-muted mb-0">
              Código de reserva: <strong data-testid="codigo-orden">{orden.codigo}</strong>
            </p>
          </div>

          <div className="row g-3 small mb-4">
            <div className="col-sm-6">
              <strong className="d-block">Cliente</strong>
              {orden.cliente.nombre}<br />{orden.cliente.email}<br />{orden.cliente.telefono}
            </div>
            <div className="col-sm-6">
              <strong className="d-block">Evento</strong>
              Fecha: {formatoFecha(orden.cliente.fechaEvento)}<br />
              Pago: {NOMBRE_METODO[orden.metodoPago]}{orden.ultimos4 ? ` ****${orden.ultimos4}` : ''}<br />
              Comprado el {formatoFecha(orden.fecha)}
            </div>
          </div>

          <div className="table-responsive mb-3">
            <table className="table align-middle tabla-admin mb-0">
              <thead>
                <tr><th>Salón</th><th>Días</th><th>Precio día</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {orden.items.map((item) => (
                  <tr key={item.productoId}>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatoPrecio(item.precioUnitario)}</td>
                    <td className="fw-semibold">{formatoPrecio(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-end h4">
            Total pagado: <span style={{ color: 'var(--violeta)' }}>{formatoPrecio(orden.total)}</span>
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
            <Link to="/mis-reservas" className="btn btn-agregar w-auto px-4">Ver mis reservas</Link>
            <Link to="/catalogo" className="btn btn-outline-secondary">Seguir explorando</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
