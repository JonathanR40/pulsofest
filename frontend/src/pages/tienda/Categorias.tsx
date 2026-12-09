// ===========================================================
// pages/tienda/Categorias.tsx — Vista de categorías (nueva en la entrega 2)
//
// Una misma página atiende dos rutas:
//   /categorias      -> tarjetas con todas las temáticas y su cantidad de salones
//   /categorias/:id  -> los salones de UNA temática
// ===========================================================
import { Link, useParams } from 'react-router';
import type { CSSProperties } from 'react';
import { useCategorias } from '../../hooks/useCategorias';
import { useProductos } from '../../hooks/useProductos';
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito';
import { ListaSalones } from '../../components/productos/ListaSalones';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { AlertaVacio } from '../../components/ui/AlertaVacio';
import { colorTextoSobre } from '../../utils/formato';

export function Categorias() {
  const { id } = useParams(); // undefined en /categorias
  const { categorias, cargando: cargandoCat, error: errorCat } = useCategorias();
  const { productos, cargando: cargandoProd, error: errorProd } = useProductos();
  const { puedeAgregar, agregarSalon } = useAgregarAlCarrito();

  if (cargandoCat || cargandoProd) return <Cargando texto="Cargando categorías..." />;

  const error = errorCat ?? errorProd;
  if (error) {
    return (
      <div className="container py-5">
        <MensajeError mensaje={error} />
      </div>
    );
  }

  // ---------- Vista de UNA categoría ----------
  if (id) {
    const idNumero = Number(id); // "3" (texto de la URL) -> 3
    const categoria = categorias.find((c) => c.id === idNumero);
    if (!categoria) {
      return (
        <div className="container py-5">
          <AlertaVacio icono="bi-question-circle">
            Esa categoría no existe. <Link to="/categorias">Ver todas las categorías</Link>
          </AlertaVacio>
        </div>
      );
    }
    const salones = productos.filter((p) => p.categoriaId === idNumero);
    return (
      <>
        <header className="hero-categoria" style={{ background: categoria.color, color: colorTextoSobre(categoria.color) }}>
          <div className="container">
            <Link to="/categorias" className="small" style={{ color: 'inherit', opacity: 0.85 }}>
              <i className="bi bi-arrow-left me-1" aria-hidden="true" />Todas las categorías
            </Link>
            <h1 className="mt-2 mb-1" style={{ color: 'inherit' }}>
              <i className={`bi ${categoria.icono} me-2`} aria-hidden="true" />
              {categoria.nombre}
            </h1>
            <p className="mb-0" style={{ opacity: 0.9 }}>{categoria.descripcion}</p>
          </div>
        </header>
        <div className="container py-4 mb-4">
          <ListaSalones
            productos={salones}
            categorias={categorias}
            puedeAgregar={puedeAgregar}
            onAgregar={agregarSalon}
            mensajeVacio="Todavía no hay salones en esta temática."
          />
        </div>
      </>
    );
  }

  // ---------- Vista de TODAS las categorías ----------
  return (
    <>
      <header className="hero pb-4">
        <div className="container">
          <h1 className="titulo-pagina">
            Explora por <span>categoría</span>
          </h1>
          <p className="lead mb-0">Cada temática tiene salones pensados para ese tipo de celebración.</p>
        </div>
      </header>
      <div className="container mb-5">
        <div className="row g-4">
          {categorias.map((c) => {
            const cantidad = productos.filter((p) => p.categoriaId === c.id).length;
            return (
              <div key={c.id} className="col-12 col-sm-6 col-lg-4">
                <Link to={`/categorias/${c.id}`} className="d-block h-100">
                  <div className="tarjeta-tematica" style={{ '--acento': c.color } as CSSProperties}>
                    <i className={`bi ${c.icono} icono`} style={{ color: c.color }} aria-hidden="true" />
                    <h3>{c.nombre}</h3>
                    <p>{c.descripcion}</p>
                    <span className="small fw-semibold" style={{ color: 'var(--violeta)' }}>
                      {cantidad} {cantidad === 1 ? 'salón' : 'salones'} <i className="bi bi-arrow-right" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
