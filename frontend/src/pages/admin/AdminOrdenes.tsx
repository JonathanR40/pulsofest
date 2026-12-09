// ===========================================================
// pages/admin/AdminOrdenes.tsx — Órdenes de compra (panel admin)
// Filtro por estado, cambio de estado (PATCH) y eliminación (DELETE).
// ===========================================================
import { useEffect, useMemo, useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { actualizarEstadoOrden, eliminarOrden, obtenerOrdenes } from '../../services/ordenes';
import type { EstadoOrden, Orden } from '../../types/Orden';
import { TablaOrdenes } from '../../components/admin/TablaOrdenes';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { formatoPrecio } from '../../utils/formato';
import { mensajeDeError } from '../../services/http';

type Filtro = 'todas' | EstadoOrden;

export function AdminOrdenes() {
  const { mostrarToast } = useToast();
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerOrdenes();
        if (activo) setOrdenes(datos);
      } catch {
        if (activo) setError('No se pudieron cargar las órdenes. ¿Está encendida la API (Spring Boot)?');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  async function cambiarEstado(id: number, estado: EstadoOrden) {
    try {
      const actualizada = await actualizarEstadoOrden(id, estado); // PATCH: solo cambia "estado"
      setOrdenes((prev) => prev.map((o) => (o.id === id ? actualizada : o)));
      mostrarToast(`Orden marcada como ${estado} ✔`);
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo cambiar el estado.'), 'danger');
    }
  }

  async function eliminar(id: number) {
    if (!confirm('¿Eliminar esta orden? Esta acción no se puede deshacer.')) return;
    try {
      await eliminarOrden(id);
      setOrdenes((prev) => prev.filter((o) => o.id !== id));
      mostrarToast('Orden eliminada.');
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo eliminar la orden.'), 'danger');
    }
  }

  const visibles = useMemo(() => (filtro === 'todas' ? ordenes : ordenes.filter((o) => o.estado === filtro)), [ordenes, filtro]);
  const totalVisible = visibles.reduce((suma, o) => suma + o.total, 0);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">Órdenes de compra</h1>
          <p className="subtitulo-claro mb-0">Cada intento de pago queda registrado, aprobado o rechazado.</p>
        </div>
        <select className="form-select w-auto" value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} aria-label="Filtrar por estado">
          <option value="todas">Todas</option>
          <option value="pagada">Pagadas</option>
          <option value="rechazada">Rechazadas</option>
          <option value="cancelada">Canceladas</option>
        </select>
      </div>

      <MensajeError mensaje={error} />
      {cargando ? (
        <Cargando />
      ) : (
        <>
          <TablaOrdenes ordenes={visibles} onCambiarEstado={cambiarEstado} onEliminar={eliminar} />
          <p className="text-end small subtitulo-claro mt-2">
            {visibles.length} órdenes · Total {formatoPrecio(totalVisible)}
          </p>
        </>
      )}
    </>
  );
}
