// ===========================================================
// hooks/useAgregarAlCarrito.ts — Lógica compartida del botón "Agregar al carrito"
//
// La usan el catálogo, categorías, ofertas, el detalle y la portada.
// Mantiene las reglas de la versión HTML:
//   - Sin sesión: avisa y lleva al login.
//   - Admin: no puede reservar (puedeAgregar = false).
//   - Usuario: agrega al carrito y muestra un aviso.
// ===========================================================
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from './useAuth';
import { useCarrito } from './useCarrito';
import { useToast } from './useToast';

export function useAgregarAlCarrito() {
  const { sesion } = useAuth();
  const { agregar } = useCarrito();
  const { mostrarToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // El botón se muestra a visitantes y a usuarios (no al admin)
  const puedeAgregar = !sesion || sesion.rol === 'usuario';

  function agregarSalon(productoId: number, cantidad = 1) {
    if (!sesion) {
      mostrarToast('Debes iniciar sesión para reservar un salón.', 'warning');
      // "desde" permite volver a esta página después del login
      navigate('/login', { state: { desde: location.pathname } });
      return;
    }
    agregar(productoId, cantidad);
    mostrarToast('Salón agregado al carrito ✔');
  }

  return { puedeAgregar, agregarSalon };
}
