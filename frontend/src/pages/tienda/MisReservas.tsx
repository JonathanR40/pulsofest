// ===========================================================
// pages/tienda/MisReservas.tsx — Historial de órdenes del usuario conectado
// GET /api/ordenes/mias (el backend sabe quién es por el token JWT)
// ===========================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { obtenerMisOrdenes } from '../../services/ordenes';
import type { Orden } from '../../types/Orden';
import { TablaOrdenes } from '../../components/admin/TablaOrdenes';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { AlertaVacio } from '../../components/ui/AlertaVacio';

export function MisReservas() {
  const { sesion } = useAuth();
  const usuarioId = sesion?.id ?? 0;
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerMisOrdenes();
        if (activo) setOrdenes(datos);
      } catch {
        if (activo) setError('No se pudieron cargar tus reservas. ¿Está encendida la API (Spring Boot)?');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [usuarioId]);

  return (
    <div className="container py-4 py-lg-5">
      <h1 className="h2 mb-4">
        <i className="bi bi-calendar-check me-2" aria-hidden="true" />Mis reservas
      </h1>
      <MensajeError mensaje={error} />
      {cargando ? (
        <Cargando texto="Cargando tus reservas..." />
      ) : ordenes.length === 0 ? (
        !error && (
          <AlertaVacio icono="bi-calendar-x">
            Aún no tienes reservas. <Link to="/catalogo">Elige tu primer salón</Link>
          </AlertaVacio>
        )
      ) : (
        // Tabla en modo solo lectura (sin onCambiarEstado ni onEliminar)
        <TablaOrdenes ordenes={ordenes} />
      )}
    </div>
  );
}
