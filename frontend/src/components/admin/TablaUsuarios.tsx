// ===========================================================
// components/admin/TablaUsuarios.tsx — Tabla de usuarios del panel admin
// Reemplaza a pfRenderTablaUsuarios de admin-usuarios.js
// El admin no puede eliminar su propia cuenta (botón deshabilitado).
// ===========================================================
import type { Usuario } from '../../types/Usuario';

interface Props {
  usuarios: Usuario[];
  idSesion: number; // id del admin conectado
  onEditar: (usuario: Usuario) => void;
  onEliminar: (id: number) => void;
}

export function TablaUsuarios({ usuarios, idSesion, onEditar, onEliminar }: Props) {
  return (
    <div className="table-responsive">
      <table className="table align-middle tabla-admin mb-0">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
            <th className="d-none d-lg-table-cell">Teléfono</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => {
            const esYo = u.id === idSesion;
            return (
              <tr key={u.id}>
                <td className="fw-semibold">
                  {u.nombre} {esYo && <span className="badge text-bg-light">Tú</span>}
                </td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge ${u.rol === 'admin' ? 'text-bg-dark' : 'text-bg-secondary'}`}>{u.rol}</span>
                </td>
                {/* La contraseña ya no llega al navegador: el hash BCrypt queda solo en MySQL */}
                <td className="d-none d-lg-table-cell">{u.telefono ?? '—'}</td>
                <td className="text-end text-nowrap">
                  <button type="button" className="btn btn-sm btn-outline-secondary me-1" aria-label={`Editar ${u.nombre}`} onClick={() => onEditar(u)}>
                    <i className="bi bi-pencil" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    aria-label={`Eliminar ${u.nombre}`}
                    disabled={esYo}
                    title={esYo ? 'No puedes eliminar tu propia cuenta' : 'Eliminar'}
                    onClick={() => onEliminar(u.id)}
                  >
                    <i className="bi bi-trash" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
