// ===========================================================
// components/productos/ListaSalones.tsx — Grilla responsiva de tarjetas
//
// Responsivo con Bootstrap: 1 columna en celular, 2 en tablet (sm), 3 en escritorio (lg)
// Si la lista viene vacía, muestra un mensaje en vez de una grilla vacía.
// ===========================================================
import type { Producto } from '../../types/Producto';
import type { Categoria } from '../../types/Categoria';
import { AlertaVacio } from '../ui/AlertaVacio';
import { TarjetaSalon } from './TarjetaSalon';

interface Props {
  productos: Producto[];
  categorias: Categoria[];
  puedeAgregar: boolean;
  onAgregar: (id: number) => void;
  mensajeVacio?: string;
}

export function ListaSalones({ productos, categorias, puedeAgregar, onAgregar, mensajeVacio = 'No hay salones para mostrar.' }: Props) {
  if (productos.length === 0) {
    return <AlertaVacio icono="bi-search">{mensajeVacio}</AlertaVacio>;
  }

  return (
    <div className="row g-4">
      {productos.map((producto) => (
        <div key={producto.id} className="col-12 col-sm-6 col-lg-4">
          <TarjetaSalon
            producto={producto}
            categoria={categorias.find((c) => c.id === producto.categoriaId)}
            puedeAgregar={puedeAgregar}
            onAgregar={onAgregar}
          />
        </div>
      ))}
    </div>
  );
}
