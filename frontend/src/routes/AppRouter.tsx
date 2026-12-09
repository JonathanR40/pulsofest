// ===========================================================
// routes/AppRouter.tsx — Mapa de TODAS las rutas de la aplicación
//
// Cada <Route path="..." element={...}> dice qué página se dibuja en cada URL.
// Las rutas "anidadas" comparten plantilla (layout) a través de <Outlet />.
//
// Flujo de navegación (pauta, figura 2):
//   Tienda:  Inicio -> Catálogo / Categorías / Ofertas -> Detalle -> Carrito
//            -> Checkout -> Compra exitosa | Pago fallido
//   Admin:   Panel -> Salones / Categorías / Usuarios / Órdenes
// ===========================================================
import { Route, Routes } from 'react-router';
import { TiendaLayout } from '../components/layout/TiendaLayout';
import { AdminLayout } from '../components/layout/AdminLayout';
import { RutaProtegida } from './RutaProtegida';

// Páginas de la tienda (públicas)
import { Home } from '../pages/tienda/Home';
import { Catalogo } from '../pages/tienda/Catalogo';
import { DetalleSalon } from '../pages/tienda/DetalleSalon';
import { Categorias } from '../pages/tienda/Categorias';
import { Ofertas } from '../pages/tienda/Ofertas';
import { Carrito } from '../pages/tienda/Carrito';
import { Checkout } from '../pages/tienda/Checkout';
import { CompraExitosa } from '../pages/tienda/CompraExitosa';
import { CompraFallida } from '../pages/tienda/CompraFallida';
import { MisReservas } from '../pages/tienda/MisReservas';
import { Login } from '../pages/tienda/Login';
import { Registro } from '../pages/tienda/Registro';
import { NoEncontrado } from '../pages/tienda/NoEncontrado';

// Páginas del administrador
import { Dashboard } from '../pages/admin/Dashboard';
import { AdminProductos } from '../pages/admin/AdminProductos';
import { AdminCategorias } from '../pages/admin/AdminCategorias';
import { AdminUsuarios } from '../pages/admin/AdminUsuarios';
import { AdminOrdenes } from '../pages/admin/AdminOrdenes';

export function AppRouter() {
  return (
    <Routes>
      {/* ---------- TIENDA: todas comparten Navbar + Footer ---------- */}
      <Route element={<TiendaLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        {/* :id es un PARÁMETRO: /salon/3 -> useParams() entrega { id: "3" } */}
        <Route path="/salon/:id" element={<DetalleSalon />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/categorias/:id" element={<Categorias />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Solo usuarios con sesión y rol "usuario" */}
        <Route path="/checkout" element={<RutaProtegida rol="usuario"><Checkout /></RutaProtegida>} />
        <Route path="/compra/exitosa/:id" element={<RutaProtegida rol="usuario"><CompraExitosa /></RutaProtegida>} />
        <Route path="/compra/fallida" element={<RutaProtegida rol="usuario"><CompraFallida /></RutaProtegida>} />
        <Route path="/mis-reservas" element={<RutaProtegida rol="usuario"><MisReservas /></RutaProtegida>} />

        {/* "*" atrapa cualquier URL que no exista */}
        <Route path="*" element={<NoEncontrado />} />
      </Route>

      {/* ---------- ADMIN: protegido completo con rol "admin" ---------- */}
      <Route
        path="/admin"
        element={
          <RutaProtegida rol="admin">
            <AdminLayout />
          </RutaProtegida>
        }
      >
        {/* index = la ruta exacta /admin */}
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<AdminProductos />} />
        <Route path="categorias" element={<AdminCategorias />} />
        <Route path="usuarios" element={<AdminUsuarios />} />
        <Route path="ordenes" element={<AdminOrdenes />} />
      </Route>
    </Routes>
  );
}
