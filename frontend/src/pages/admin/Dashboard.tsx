// ===========================================================
// pages/admin/Dashboard.tsx — Panel principal del administrador
// Pide las 4 colecciones a la vez con Promise.all y calcula estadísticas.
// ===========================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { obtenerProductos } from '../../services/productos';
import { obtenerUsuarios } from '../../services/usuarios';
import { obtenerCategorias } from '../../services/categorias';
import { obtenerOrdenes } from '../../services/ordenes';
import type { Producto } from '../../types/Producto';
import type { Usuario } from '../../types/Usuario';
import type { Categoria } from '../../types/Categoria';
import type { Orden } from '../../types/Orden';
import { StatCard } from '../../components/ui/StatCard';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { TablaOrdenes } from '../../components/admin/TablaOrdenes';
import { formatoPrecio, tieneOferta } from '../../utils/formato';

interface Datos {
  productos: Producto[];
  usuarios: Usuario[];
  categorias: Categoria[];
  ordenes: Orden[];
}

// Accesos directos a los mantenedores
const ACCESOS = [
  { ruta: '/admin/productos', icono: 'bi-house-heart', color: 'var(--rosa)', titulo: 'Gestionar salones', texto: 'Crea, edita y elimina los salones y sus ofertas.' },
  { ruta: '/admin/categorias', icono: 'bi-tags', color: 'var(--cian)', titulo: 'Gestionar categorías', texto: 'Administra las temáticas, sus colores e íconos.' },
  { ruta: '/admin/usuarios', icono: 'bi-people-fill', color: 'var(--violeta)', titulo: 'Gestionar usuarios', texto: 'Cuentas de usuarios y administradores.' },
  { ruta: '/admin/ordenes', icono: 'bi-receipt', color: 'var(--amarillo)', titulo: 'Ver órdenes', texto: 'Reservas pagadas, rechazadas y canceladas.' },
];

export function Dashboard() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        // Promise.all: lanza las 4 peticiones en paralelo y espera a que terminen todas
        const [productos, usuarios, categorias, ordenes] = await Promise.all([
          obtenerProductos(),
          obtenerUsuarios(),
          obtenerCategorias(),
          obtenerOrdenes(),
        ]);
        if (activo) setDatos({ productos, usuarios, categorias, ordenes });
      } catch {
        if (activo) setError('No se pudieron cargar las estadísticas. ¿Está encendida la API (Spring Boot)?');
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  if (error) return <MensajeError mensaje={error} />;
  if (!datos) return <Cargando texto="Cargando panel..." />;

  const pagadas = datos.ordenes.filter((o) => o.estado === 'pagada');
  const ingresos = pagadas.reduce((total, o) => total + o.total, 0);

  return (
    <>
      <h1 className="h2 mb-1">Panel de administración</h1>
      <p className="subtitulo-claro mb-4">Gestiona los salones, temáticas, usuarios y reservas de PulsoFest.</p>

      {/* Responsivo: 1 columna en celular, 2 en tablet, 4 en escritorio */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3"><StatCard titulo="Salones activos" valor={datos.productos.length} icono="bi-shop" fondo="rosa" /></div>
        <div className="col-sm-6 col-lg-3"><StatCard titulo="Usuarios registrados" valor={datos.usuarios.length} icono="bi-people" fondo="violeta" /></div>
        <div className="col-sm-6 col-lg-3"><StatCard titulo="Reservas pagadas" valor={pagadas.length} icono="bi-receipt" fondo="cian" /></div>
        <div className="col-sm-6 col-lg-3"><StatCard titulo="Ingresos" valor={formatoPrecio(ingresos)} icono="bi-cash-coin" fondo="amarillo" /></div>
      </div>
      <p className="small subtitulo-claro mb-4">
        {datos.categorias.length} categorías · {datos.productos.filter(tieneOferta).length} salones en oferta · {datos.ordenes.filter((o) => o.estado === 'rechazada').length} pagos rechazados
      </p>

      <div className="row g-4 mb-5">
        {ACCESOS.map((a) => (
          <div key={a.ruta} className="col-md-6 col-xl-3">
            <div className="card card-form h-100">
              <div className="card-body p-4 d-flex flex-column">
                <h2 className="h5"><i className={`bi ${a.icono} me-2`} style={{ color: a.color }} aria-hidden="true" />{a.titulo}</h2>
                <p className="text-muted small flex-grow-1">{a.texto}</p>
                <Link to={a.ruta} className="btn btn-agregar w-auto px-4 align-self-start">Ir</Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="h4 mb-3">Últimas órdenes</h2>
      <TablaOrdenes ordenes={datos.ordenes.slice(0, 5)} />
    </>
  );
}
