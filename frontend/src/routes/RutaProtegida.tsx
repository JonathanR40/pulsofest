// ===========================================================
// routes/RutaProtegida.tsx — Protege páginas según la sesión y el rol
//
// Reemplaza a pfRequiereRol de auth.js:
//   - Sin sesión          -> redirige a /login (y recuerda de dónde venía)
//   - Rol equivocado      -> redirige a la portada
//   - Todo bien           -> muestra la página (children)
// ===========================================================
import { Navigate, useLocation } from 'react-router';
import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import type { Rol } from '../types/Usuario';

interface Props {
  rol?: Rol; // si no se indica, basta con tener sesión
  children: ReactNode;
}

export function RutaProtegida({ rol, children }: Props) {
  const { sesion } = useAuth();
  const location = useLocation();

  if (!sesion) {
    // replace: no deja la página protegida en el historial (el botón "atrás" no vuelve a ella)
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }

  if (rol && sesion.rol !== rol) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
