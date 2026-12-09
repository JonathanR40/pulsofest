// ===========================================================
// pages/tienda/Home.tsx — Portada (antes index.html)
// Secciones: hero + carrusel, temáticas (desde la API), destacados,
// video promocional (<video> de HTML5) y la zona de Fiestas Electrónicas.
// ===========================================================
import { Link } from 'react-router';
import type { CSSProperties } from 'react';
import { Carrusel } from '../../components/ui/Carrusel';
import type { Diapositiva } from '../../components/ui/Carrusel';
import { ListaSalones } from '../../components/productos/ListaSalones';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito';

// Las 3 imágenes están en public/img (se sirven tal cual)
const DIAPOSITIVAS: Diapositiva[] = [
  { imagen: '/img/carrusel-piscina.png', titulo: 'Piscinas de Verano', texto: 'Sol, música y agua todo el día.' },
  { imagen: '/img/carrusel-despedida.png', titulo: 'Despedidas de Soltero/a', texto: 'La última noche de libertad, a lo grande.' },
  { imagen: '/img/carrusel-electronica.png', titulo: 'Fiestas Electrónicas', texto: 'Sonido de primer nivel y producción visual.' },
];

const BENEFICIOS_ELECTRO = [
  { icono: 'bi-speaker-fill', titulo: 'Sonido profesional', texto: 'Sistemas Funktion-One y consolas Pioneer para DJs residentes o invitados.' },
  { icono: 'bi-stars', titulo: 'Producción visual', texto: 'Láseres, humo bajo y VJ en vivo sincronizado con la música.' },
  { icono: 'bi-shield-check', titulo: 'Seguridad incluida', texto: 'Personal de seguridad y control de acceso durante todo el evento.' },
  { icono: 'bi-clock-history', titulo: 'Horario extendido', texto: 'Eventos hasta el amanecer en salones habilitados para ello.' },
];

export function Home() {
  const { productos, cargando, error } = useProductos();
  const { categorias } = useCategorias();
  const { puedeAgregar, agregarSalon } = useAgregarAlCarrito();

  // filter: solo los marcados como destacados (máximo 3)
  const destacados = productos.filter((p) => p.destacado).slice(0, 3);

  // Los ids ahora los genera MySQL: se busca la categoría por nombre para armar el enlace
  const electronica = categorias.find((c) => c.nombre.toLowerCase().includes('electr'));

  return (
    <>
      {/* ---------- HERO + CARRUSEL ---------- */}
      <header className="hero">
        <div className="container">
          <h1>
            Vive la experiencia, donde la diversión cobra vida: <span>Salones a tu manera</span>
          </h1>
          <p className="lead">
            Piscinas de verano, despedidas de soltero/a, cumpleaños, graduaciones y las mejores fiestas electrónicas. Reserva el salón perfecto para tu próxima fiesta.
          </p>
          <Carrusel diapositivas={DIAPOSITIVAS} />
        </div>
      </header>

      {/* ---------- TEMÁTICAS (vienen de la API) ---------- */}
      <section className="tematicas">
        <div className="container">
          <div className="text-center mb-4">
            <h2>Elige tu temática</h2>
            <p className="subtitulo-claro">Estilos de fiesta pensados para cada ocasión</p>
          </div>
          <div className="row g-4">
            {categorias.map((c) => (
              <div key={c.id} className="col-6 col-lg">
                <Link to={`/categorias/${c.id}`} className="d-block h-100">
                  {/* Variable CSS --acento: el color del borde viene de la categoría */}
                  <div className="tarjeta-tematica" style={{ '--acento': c.color } as CSSProperties}>
                    <i className={`bi ${c.icono} icono`} style={{ color: c.color }} aria-hidden="true" />
                    <h3>{c.nombre}</h3>
                    <p>{c.descripcion}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/catalogo" className="btn btn-agregar w-auto px-4 py-2">Ver todos los salones</Link>
          </div>
        </div>
      </section>

      {/* ---------- DESTACADOS ---------- */}
      <section className="pb-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <div>
              <h2 className="mb-1">Salones destacados</h2>
              <p className="subtitulo-claro mb-0">Los favoritos de nuestra comunidad</p>
            </div>
            <Link to="/ofertas" className="btn btn-pulso">
              <i className="bi bi-tag me-1" aria-hidden="true" />Ver ofertas
            </Link>
          </div>
          <MensajeError mensaje={error} />
          {cargando ? (
            <Cargando texto="Cargando salones..." />
          ) : (
            !error && <ListaSalones productos={destacados} categorias={categorias} puedeAgregar={puedeAgregar} onAgregar={agregarSalon} />
          )}
        </div>
      </section>

      {/* ---------- VIDEO PROMOCIONAL (multimedia HTML5 embebida) ---------- */}
      <section className="py-5" aria-labelledby="titulo-video">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <h2 id="titulo-video">Así se vive PulsoFest</h2>
              <p className="subtitulo-claro">
                Un recorrido rápido por nuestras temáticas: piscinas de verano, despedidas y fiestas electrónicas.
              </p>
            </div>
            <div className="col-lg-7">
              {/* figure + figcaption: semántica HTML5 para contenido multimedia con su descripción.
                  muted + playsInline permiten reproducir en celulares sin bloquear el audio del usuario. */}
              <figure className="mb-0">
                <video
                  className="w-100 rounded-4 shadow"
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  poster="/video/pulsofest-promo-poster.jpg"
                >
                  <source src="/video/pulsofest-promo.mp4" type="video/mp4" />
                  Tu navegador no puede reproducir videos HTML5.
                </video>
                <figcaption className="small text-muted mt-2">Video promocional de PulsoFest (12 segundos, sin audio).</figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FIESTAS ELECTRÓNICAS ---------- */}
      <section className="seccion-electro" id="electronica">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <span className="badge-neon">ÁREA EXCLUSIVA</span>
              <h2>Fiestas Electrónicas</h2>
              <p style={{ color: 'rgba(255,255,255,.75)' }}>
                Producción de sonido, luces láser y DJ profesional para los eventos más intensos de la ciudad. Salones industriales y clubes subterráneos con capacidad hasta 250 personas.
              </p>
              <Link to={electronica ? `/categorias/${electronica.id}` : '/categorias'} className="btn btn-pulso">Explorar salones electrónicos</Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                {BENEFICIOS_ELECTRO.map((b) => (
                  <div key={b.titulo} className="col-sm-6">
                    <div className="tarjeta-electro">
                      <h4><i className={`bi ${b.icono} me-2`} aria-hidden="true" />{b.titulo}</h4>
                      <p className="mb-0">{b.texto}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
