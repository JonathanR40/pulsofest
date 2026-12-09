// ===========================================================
// components/layout/TiendaLayout.tsx — Plantilla de las páginas públicas
//
// <Outlet /> (React Router) es el "hueco" donde se dibuja la página
// de la ruta actual. Navbar y Footer quedan fijos alrededor.
// ===========================================================
import { Outlet } from 'react-router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function TiendaLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
