// ===========================================================
// components/productos/TarjetaSalon.tsx — Tarjeta de un salón del catálogo
//
// Es la evolución de TarjetaProducto de la clase:
//   - recibe el salón por props (solo lectura)
//   - NO agrega al carrito por sí misma: avisa al padre con onAgregar
//     ("el hijo avisa, el padre decide")
// Reemplaza al HTML que armaba pfRenderCatalogo en catalogo.js
// ===========================================================
import { Link } from 'react-router';
import type { Producto } from '../../types/Producto';
import type { Categoria } from '../../types/Categoria';
import { imagenDe, tieneOferta } from '../../utils/formato';
import { EtiquetaCategoria } from './EtiquetaCategoria';
import { Precio } from './Precio';

interface Props {
  producto: Producto;
  categoria?: Categoria;
  puedeAgregar: boolean; // false para el admin
  onAgregar: (id: number) => void; // callback: el padre decide qué hacer
}

export function TarjetaSalon({ producto, categoria, puedeAgregar, onAgregar }: Props) {
  return (
    <article className="card-producto">
      {/* Cinta de oferta solo si el salón tiene precio rebajado */}
      {tieneOferta(producto) && <span className="cinta-oferta">Oferta</span>}
      <Link to={`/salon/${producto.id}`}>
        <img src={imagenDe(producto)} alt={producto.nombre} loading="lazy" />
      </Link>
      <div className="card-body">
        <EtiquetaCategoria categoria={categoria} />
        <h3 className="h5">
          <Link to={`/salon/${producto.id}`} className="enlace-titulo">
            {producto.nombre}
          </Link>
        </h3>
        <p className="small text-muted flex-grow-1">{producto.descripcion}</p>
        <p className="small mb-0">
          <i className="bi bi-people me-1" aria-hidden="true" />
          Capacidad: {producto.capacidad} personas
        </p>
        <Precio producto={producto} />
      </div>
      <div className="card-footer">
        {puedeAgregar ? (
          <button type="button" className="btn btn-agregar" onClick={() => onAgregar(producto.id)}>
            <i className="bi bi-cart-plus me-1" aria-hidden="true" />
            Agregar al carrito
          </button>
        ) : (
          <span className="text-muted small">Inicia sesión como usuario para reservar</span>
        )}
      </div>
    </article>
  );
}
