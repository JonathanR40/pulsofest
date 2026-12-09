// ===========================================================
// pages/tienda/DetalleSalon.tsx — Detalle de un salón (/salon/:id)
//
// Vista nueva de la entrega 2. Usa:
//   - useParams para leer el :id de la URL
//   - obtenerProductoPorId (findById) para pedir ese salón a la API
//   - un selector de días antes de agregar al carrito
//   - salones relacionados de la misma temática
// ===========================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { obtenerProductoPorId } from '../../services/productos';
import type { Producto } from '../../types/Producto';
import { useCategorias } from '../../hooks/useCategorias';
import { useProductos } from '../../hooks/useProductos';
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito';
import { EtiquetaCategoria } from '../../components/productos/EtiquetaCategoria';
import { Precio } from '../../components/productos/Precio';
import { ListaSalones } from '../../components/productos/ListaSalones';
import { Cargando } from '../../components/ui/Cargando';
import { AlertaVacio } from '../../components/ui/AlertaVacio';
import { formatoPrecio, imagenDe, precioFinal } from '../../utils/formato';
import { MAX_DIAS } from '../../context/carritoReducer';

export function DetalleSalon() {
  const { id = '' } = useParams(); // /salon/3 -> id = "3"
  // key={id}: si se navega a otro salón, el contenido se "reinicia" (vuelve a cargar)
  return <DetalleContenido key={id} id={Number(id)} />; // Number: la URL entrega texto
}

function DetalleContenido({ id }: { id: number }) {
  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [noExiste, setNoExiste] = useState(false);
  const [dias, setDias] = useState(1);

  const { categorias } = useCategorias();
  const { productos } = useProductos(); // para los relacionados
  const { puedeAgregar, agregarSalon } = useAgregarAlCarrito();

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerProductoPorId(id);
        if (activo) setProducto(datos);
      } catch {
        if (activo) setNoExiste(true); // 404 u otro error
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) return <Cargando texto="Cargando salón..." />;

  if (noExiste || !producto) {
    return (
      <div className="container py-5">
        <AlertaVacio icono="bi-question-circle">
          El salón que buscas no existe o fue eliminado. <Link to="/catalogo">Volver al catálogo</Link>
        </AlertaVacio>
      </div>
    );
  }

  const categoria = categorias.find((c) => c.id === producto.categoriaId);
  const relacionados = productos.filter((p) => p.categoriaId === producto.categoriaId && p.id !== producto.id).slice(0, 3);

  return (
    <div className="container py-4 py-lg-5">
      {/* Migas de pan */}
      <nav aria-label="Ruta de navegación" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Inicio</Link></li>
          <li className="breadcrumb-item"><Link to="/catalogo">Catálogo</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>

      <div className="row g-4 align-items-start">
        <div className="col-lg-7">
          <img src={imagenDe(producto)} alt={producto.nombre} className="detalle-imagen" />
        </div>
        <div className="col-lg-5">
          <div className="card card-form">
            <div className="card-body p-4">
              <EtiquetaCategoria categoria={categoria} />
              <h1 className="h2 mt-2">{producto.nombre}</h1>
              <p className="text-muted">{producto.descripcion}</p>
              <ul className="list-unstyled small mb-3">
                <li><i className="bi bi-people me-2" aria-hidden="true" />Capacidad: {producto.capacidad} personas</li>
                <li><i className="bi bi-calendar-event me-2" aria-hidden="true" />Precio por día de evento</li>
              </ul>
              <Precio producto={producto} />

              {puedeAgregar ? (
                <>
                  <label htmlFor="dias" className="form-label fw-semibold mt-2">Días a reservar</label>
                  <div className="input-group mb-3" style={{ maxWidth: 180 }}>
                    <button type="button" className="btn btn-outline-secondary" aria-label="Menos días" onClick={() => setDias((d) => Math.max(1, d - 1))}>-</button>
                    <input id="dias" className="form-control text-center" value={dias} readOnly />
                    <button type="button" className="btn btn-outline-secondary" aria-label="Más días" onClick={() => setDias((d) => Math.min(MAX_DIAS, d + 1))}>+</button>
                  </div>
                  <p className="small mb-3">Subtotal: <strong>{formatoPrecio(precioFinal(producto) * dias)}</strong></p>
                  <button type="button" className="btn btn-agregar" onClick={() => agregarSalon(producto.id, dias)}>
                    <i className="bi bi-cart-plus me-1" aria-hidden="true" />Agregar al carrito
                  </button>
                </>
              ) : (
                <p className="text-muted small mt-3 mb-0">Inicia sesión como usuario para reservar.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 mb-3">Otros salones de {categoria?.nombre ?? 'esta temática'}</h2>
          <ListaSalones productos={relacionados} categorias={categorias} puedeAgregar={puedeAgregar} onAgregar={agregarSalon} />
        </section>
      )}
    </div>
  );
}
