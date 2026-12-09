// ===========================================================
// components/ui/Carrusel.tsx — Carrusel de imágenes de la portada
//
// En la versión HTML dependía del JavaScript de Bootstrap.
// Ahora la diapositiva visible es ESTADO de React (indice):
//   - botones anterior / siguiente
//   - puntos indicadores
//   - avance automático con useEffect + setInterval
// Mantiene el diseño: sin flechas laterales, botones debajo.
// ===========================================================
import { useEffect, useState } from 'react';

export interface Diapositiva {
  imagen: string;
  titulo: string;
  texto: string;
}

interface Props {
  diapositivas: Diapositiva[];
  intervaloMs?: number; // 0 = sin avance automático (útil en las pruebas)
}

export function Carrusel({ diapositivas, intervaloMs = 5000 }: Props) {
  const [indice, setIndice] = useState(0);
  const total = diapositivas.length;

  // Avance automático. La función de limpieza detiene el intervalo al salir.
  useEffect(() => {
    if (intervaloMs <= 0 || total <= 1) return;
    const temporizador = setInterval(() => {
      // Actualización con función: usa el valor más reciente del estado
      setIndice((prev) => (prev + 1) % total);
    }, intervaloMs);
    return () => clearInterval(temporizador);
  }, [intervaloMs, total]);

  if (total === 0) return null;

  // % total hace que después de la última vuelva a la primera (y al revés)
  const anterior = () => setIndice((prev) => (prev - 1 + total) % total);
  const siguiente = () => setIndice((prev) => (prev + 1) % total);

  return (
    <div className="carrusel-wrap">
      <div className="carousel slide">
        <div className="carousel-inner">
          {diapositivas.map((d, i) => (
            <div key={d.imagen} className={`carousel-item ${i === indice ? 'active' : ''}`} aria-hidden={i !== indice}>
              <img src={d.imagen} alt={d.titulo} />
              <div className="carousel-caption">
                <h5>{d.titulo}</h5>
                <p>{d.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="carrusel-controles">
        <button type="button" aria-label="Anterior" onClick={anterior}>
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>
        <div className="carrusel-indicadores">
          {diapositivas.map((d, i) => (
            <span
              key={d.imagen}
              role="button"
              tabIndex={0}
              aria-label={`Ir a ${d.titulo}`}
              className={i === indice ? 'activo' : ''}
              onClick={() => setIndice(i)}
              onKeyDown={(e) => e.key === 'Enter' && setIndice(i)}
            />
          ))}
        </div>
        <button type="button" aria-label="Siguiente" onClick={siguiente}>
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
