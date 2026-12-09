// ===========================================================
// components/layout/Navbar.tsx — Barra de navegación de la TIENDA
//
// Antes estaba copiada en cada .html y la parte derecha la armaba
// pfRenderNav() de ui.js. Ahora es UN componente que se usa en todas
// las páginas (a través de TiendaLayout).
//   - NavLink marca solo el enlace de la página actual como "active".
//   - La parte derecha cambia según la sesión (useAuth) y el carrito (useCarrito).
//   - El menú hamburguesa (celular) se abre/cierra con estado de React.
// ===========================================================
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useCarrito } from '../../hooks/useCarrito';

// Clase del enlace según si está activo (NavLink entrega isActive)
const claseEnlace = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

export function Navbar() {
  const { sesion, cerrarSesion } = useAuth();
  const { cantidadTotal } = useCarrito();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false); // menú en celular

  const cerrarMenu = () => setAbierto(false);

  function salir() {
    cerrarSesion();
    cerrarMenu();
    navigate('/');
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-pulso" aria-label="Navegación principal">
      <div className="container">
        <Link className="navbar-brand" to="/" onClick={cerrarMenu}>
          Eventos-PulsoFest<span className="punto">.</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="menu-principal"
          aria-expanded={abierto}
          aria-label="Abrir menú"
          onClick={() => setAbierto(!abierto)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* "show" es la clase de Bootstrap que despliega el menú en pantallas chicas */}
        <div className={`collapse navbar-collapse${abierto ? ' show' : ''}`} id="menu-principal">
          <ul className="navbar-nav me-auto ms-lg-4">
            <li className="nav-item">
              {/* end: "/" solo queda activo en la portada, no en todas las rutas */}
              <NavLink className={claseEnlace} to="/" end onClick={cerrarMenu}>Inicio</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/catalogo" onClick={cerrarMenu}>Catálogo</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/categorias" onClick={cerrarMenu}>Categorías</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/ofertas" onClick={cerrarMenu}>Ofertas</NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-lg-center flex-column flex-lg-row gap-1">
            {/* Parte derecha según quién está conectado */}
            {sesion?.rol === 'admin' && (
              <NavLink className={claseEnlace} to="/admin" onClick={cerrarMenu}>
                <i className="bi bi-speedometer2 me-1" aria-hidden="true" />Panel admin
              </NavLink>
            )}

            {sesion?.rol === 'usuario' && (
              <NavLink className={claseEnlace} to="/mis-reservas" onClick={cerrarMenu}>
                <i className="bi bi-calendar-check me-1" aria-hidden="true" />Mis reservas
              </NavLink>
            )}

            {sesion?.rol !== 'admin' && (
              <NavLink className={claseEnlace} to="/carrito" onClick={cerrarMenu}>
                <i className="bi bi-cart3 me-1" aria-hidden="true" />Carrito
                {sesion && (
                  <span className="badge rounded-pill bg-warning text-dark ms-1" data-testid="contador-carrito">
                    {cantidadTotal}
                  </span>
                )}
              </NavLink>
            )}

            {sesion ? (
              <>
                <span className="nav-link">Hola, {sesion.nombre.split(' ')[0]}</span>
                <button type="button" className="btn btn-outline-pulso btn-sm ms-lg-2" onClick={salir}>Salir</button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-pulso btn-sm ms-lg-2" to="/registro" onClick={cerrarMenu}>Registrarse</Link>
                <Link className="btn btn-pulso btn-sm ms-lg-2" to="/login" onClick={cerrarMenu}>Iniciar sesión</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
