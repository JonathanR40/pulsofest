// ===========================================================
// pages/tienda/Catalogo.tsx — Catálogo con filtros (antes catalogo.html)
//
// Filtros combinados (interactividad mejorada):
//   - temática  -> se guarda en la URL (?categoria=1) con useSearchParams
//   - búsqueda  -> por nombre o descripción
//   - orden     -> precio o capacidad
//   - solo ofertas
// useMemo recalcula la lista filtrada solo cuando cambia algún filtro.
// ===========================================================
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { FiltroCategorias, TODAS } from '../../components/productos/FiltroCategorias';
import type { IdFiltro } from '../../components/productos/FiltroCategorias';
import { Buscador } from '../../components/productos/Buscador';
import { ListaSalones } from '../../components/productos/ListaSalones';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito';
import { precioFinal, tieneOferta } from '../../utils/formato';

type Orden = 'relevancia' | 'precio-asc' | 'precio-desc' | 'capacidad';

export function Catalogo() {
  const { productos, cargando, error } = useProductos();
  const { categorias } = useCategorias();
  const { puedeAgregar, agregarSalon } = useAgregarAlCarrito();

  // La categoría vive en la URL: se puede compartir el enlace ya filtrado
  const [parametros, setParametros] = useSearchParams();
  // En la URL todo es texto: "1" se convierte al número 1
  const valorUrl = parametros.get('categoria');
  const categoria: IdFiltro = valorUrl ? Number(valorUrl) : TODAS;

  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('relevancia');
  const [soloOfertas, setSoloOfertas] = useState(false);

  function seleccionarCategoria(id: IdFiltro) {
    setParametros(id === TODAS ? {} : { categoria: String(id) });
  }

  // Lista final después de aplicar todos los filtros
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    const resultado = productos
      .filter((p) => categoria === TODAS || p.categoriaId === categoria)
      .filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto))
      .filter((p) => !soloOfertas || tieneOferta(p));

    // sort sobre una COPIA ([...]) para no modificar el estado original
    const ordenados = [...resultado];
    if (orden === 'precio-asc') ordenados.sort((a, b) => precioFinal(a) - precioFinal(b));
    if (orden === 'precio-desc') ordenados.sort((a, b) => precioFinal(b) - precioFinal(a));
    if (orden === 'capacidad') ordenados.sort((a, b) => b.capacidad - a.capacidad);
    return ordenados;
  }, [productos, categoria, busqueda, soloOfertas, orden]);

  return (
    <>
      <header className="hero pb-4">
        <div className="container">
          <h1 className="titulo-pagina">
            Nuestro <span>catálogo</span> de salones
          </h1>
          <p className="lead mb-0">Filtra por temática, busca por nombre y encuentra el salón ideal para tu celebración.</p>
        </div>
      </header>

      <div className="container mb-5">
        <FiltroCategorias categorias={categorias} seleccionada={categoria} onSeleccionar={seleccionarCategoria} />

        <div className="row g-2 align-items-center mb-4">
          <div className="col-12 col-md-6">
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o descripción" />
          </div>
          <div className="col-7 col-md-3">
            <select className="form-select" value={orden} onChange={(e) => setOrden(e.target.value as Orden)} aria-label="Ordenar salones">
              <option value="relevancia">Ordenar: relevancia</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="capacidad">Mayor capacidad</option>
            </select>
          </div>
          <div className="col-5 col-md-3">
            <div className="form-check">
              <input id="solo-ofertas" type="checkbox" className="form-check-input" checked={soloOfertas} onChange={(e) => setSoloOfertas(e.target.checked)} />
              <label htmlFor="solo-ofertas" className="form-check-label">Solo ofertas</label>
            </div>
          </div>
        </div>

        <MensajeError mensaje={error} />
        {cargando ? (
          <Cargando texto="Cargando salones..." />
        ) : (
          !error && (
            <>
              <p className="small subtitulo-claro" aria-live="polite">
                {filtrados.length} {filtrados.length === 1 ? 'salón encontrado' : 'salones encontrados'}
              </p>
              <ListaSalones
                productos={filtrados}
                categorias={categorias}
                puedeAgregar={puedeAgregar}
                onAgregar={agregarSalon}
                mensajeVacio="No hay salones que coincidan con tu búsqueda."
              />
            </>
          )
        )}
      </div>
    </>
  );
}
