// ===========================================================
// components/layout/AdminNavbar.tsx — Barra de navegación del PANEL ADMIN
// Enlaces: Panel, Salones, Categorías, Usuarios, Órdenes + volver a la tienda
// ===========================================================
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

const claseEnlace = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

export function AdminNavbar() {
  const { sesion, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const cerrarMenu = () => setAbierto(false);

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-pulso" aria-label="Navegación del panel">
      <div className="container">
        <Link className="navbar-brand" to="/admin" onClick={cerrarMenu}>
          PulsoFest<span className="punto">.</span> <small className="fs-6 fw-semibold opacity-75">admin</small>
        </Link>
        <button className="navbar-toggler" type="button" aria-controls="menu-admin" aria-expanded={abierto} aria-label="Abrir menú" onClick={() => setAbierto(!abierto)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${abierto ? ' show' : ''}`} id="menu-admin">
          <ul className="navbar-nav me-auto ms-lg-4">
            <li className="nav-item"><NavLink className={claseEnlace} to="/admin" end onClick={cerrarMenu}>Panel</NavLink></li>
            <li className="nav-item"><NavLink className={claseEnlace} to="/admin/productos" onClick={cerrarMenu}>Salones</NavLink></li>
            <li className="nav-item"><NavLink className={claseEnlace} to="/admin/categorias" onClick={cerrarMenu}>Categorías</NavLink></li>
            <li className="nav-item"><NavLink className={claseEnlace} to="/admin/usuarios" onClick={cerrarMenu}>Usuarios</NavLink></li>
            <li className="nav-item"><NavLink className={claseEnlace} to="/admin/ordenes" onClick={cerrarMenu}>Órdenes</NavLink></li>
          </ul>
          <div className="d-flex align-items-lg-center flex-column flex-lg-row gap-1">
            <Link className="nav-link" to="/" onClick={cerrarMenu}>
              <i className="bi bi-shop me-1" aria-hidden="true" />Ver tienda
            </Link>
            <span className="nav-link">Hola, {sesion?.nombre.split(' ')[0]}</span>
            <button type="button" className="btn btn-outline-pulso btn-sm ms-lg-2" onClick={salir}>Salir</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
