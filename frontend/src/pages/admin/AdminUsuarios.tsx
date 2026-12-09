// ===========================================================
// pages/admin/AdminUsuarios.tsx — Mantenedor de USUARIOS (CRUD completo)
// Reemplaza a admin/usuarios.html + admin-usuarios.js
// Las contraseñas se guardan con hash BCrypt (lo hace el backend al recibirlas).
// Las reglas (correo único, no borrarse a sí mismo, último admin) las valida
// el backend y aquí se muestra su mensaje.
// ===========================================================
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { actualizarUsuario, crearUsuario, eliminarUsuario, obtenerUsuarios } from '../../services/usuarios';
import { mensajeDeError } from '../../services/http';
import type { DatosUsuarioFormulario, Usuario } from '../../types/Usuario';
import { TablaUsuarios } from '../../components/admin/TablaUsuarios';
import { FormularioUsuario } from '../../components/admin/FormularioUsuario';
import { Modal } from '../../components/ui/Modal';
import { Boton } from '../../components/ui/Boton';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';

export function AdminUsuarios() {
  const { sesion } = useAuth();
  const { mostrarToast } = useToast();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [guardando, setGuardando] = useState(false);

  // READ al montar
  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerUsuarios();
        if (activo) setUsuarios(datos);
      } catch {
        if (activo) setError('No se pudieron cargar los usuarios. ¿Está encendida la API (Spring Boot)?');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  function abrirEditar(usuario: Usuario) {
    setEditando(usuario);
    setModalAbierto(true);
  }

  async function guardar(datos: DatosUsuarioFormulario) {
    setGuardando(true);
    try {
      if (editando) {
        const actualizado = await actualizarUsuario(editando.id, datos);
        setUsuarios((prev) => prev.map((u) => (u.id === actualizado.id ? actualizado : u)));
        mostrarToast('Usuario actualizado ✔');
      } else {
        const creado = await crearUsuario(datos);
        setUsuarios((prev) => [...prev, creado]);
        mostrarToast('Usuario creado ✔');
      }
      setModalAbierto(false);
    } catch (e) {
      // Ej. 409 "Ya existe un usuario con ese correo." (lo responde el backend)
      mostrarToast(mensajeDeError(e, 'No se pudo guardar el usuario.'), 'danger');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(id: number) {
    if (id === sesion?.id) return; // seguridad extra: nunca borrar la propia cuenta
    if (!confirm('¿Eliminar este usuario?')) return;
    try {
      await eliminarUsuario(id);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
      mostrarToast('Usuario eliminado.');
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo eliminar el usuario.'), 'danger');
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">Gestión de usuarios</h1>
          <p className="subtitulo-claro mb-0">Crea, edita y elimina cuentas de usuarios y administradores.</p>
        </div>
        <Boton etiqueta="Nuevo usuario" icono="bi-person-plus" onClick={abrirNuevo} />
      </div>

      <MensajeError mensaje={error} />
      {cargando ? <Cargando /> : <TablaUsuarios usuarios={usuarios} idSesion={sesion?.id ?? 0} onEditar={abrirEditar} onEliminar={eliminar} />}

      <Modal abierto={modalAbierto} titulo={editando ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={cerrarModal}>
        <FormularioUsuario inicial={editando} procesando={guardando} onGuardar={guardar} onCancelar={cerrarModal} />
      </Modal>
    </>
  );
}
