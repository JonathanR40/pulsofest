// ===========================================================
// components/layout/AdminLayout.tsx — Plantilla de las páginas del panel admin
// ===========================================================
import { Outlet } from 'react-router';
import { AdminNavbar } from './AdminNavbar';

export function AdminLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AdminNavbar />
      <main className="flex-grow-1">
        <div className="container py-4 py-lg-5">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
