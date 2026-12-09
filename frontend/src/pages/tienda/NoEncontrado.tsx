// ===========================================================
// pages/tienda/NoEncontrado.tsx — Página 404 (ruta "*")
// ===========================================================
import { Link } from 'react-router';

export function NoEncontrado() {
  return (
    <div className="container py-5 text-center">
      <p className="display-1 fw-bold mb-0" style={{ color: 'var(--rosa)' }}>404</p>
      <h1 className="h3">Esta fiesta no existe</h1>
      <p className="subtitulo-claro">La página que buscas no está disponible.</p>
      <Link to="/" className="btn btn-agregar w-auto px-4">Volver al inicio</Link>
    </div>
  );
}
