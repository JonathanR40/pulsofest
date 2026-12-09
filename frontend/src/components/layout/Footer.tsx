// ===========================================================
// components/layout/Footer.tsx — Pie de página de la tienda
// ===========================================================
import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="footer-pulso">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h5>Eventos-PulsoFest<span style={{ color: 'var(--amarillo)' }}>.</span></h5>
            <p>Salones de eventos temáticos para celebraciones jóvenes: piscina, despedidas, cumpleaños, graduaciones y fiestas electrónicas.</p>
          </div>
          <div className="col-6 col-md-4">
            <h5>Enlaces</h5>
            <p className="mb-1"><Link to="/">Inicio</Link></p>
            <p className="mb-1"><Link to="/catalogo">Catálogo de salones</Link></p>
            <p className="mb-1"><Link to="/ofertas">Ofertas</Link></p>
            <p className="mb-1"><Link to="/login">Iniciar sesión</Link></p>
          </div>
          <div className="col-6 col-md-4">
            <h5>Síguenos</h5>
            <div className="redes">
              <a href="#" aria-label="Instagram"><i className="bi bi-instagram" aria-hidden="true" /></a>
              <a href="#" aria-label="TikTok"><i className="bi bi-tiktok" aria-hidden="true" /></a>
              <a href="#" aria-label="Facebook"><i className="bi bi-facebook" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <hr />
        <p className="mb-0 text-center small">&copy; 2026 PulsoFest — Proyecto académico React, TypeScript, Bootstrap, Spring Boot y MySQL.</p>
      </div>
    </footer>
  );
}
