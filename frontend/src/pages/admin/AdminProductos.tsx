// ===========================================================
// pages/admin/AdminProductos.tsx — Mantenedor de SALONES (CRUD completo)
// Reemplaza a admin/productos.html + admin-productos.js
//
// Regla de la clase: "primero la API, después el estado".
// Solo se cambia la pantalla cuando la API confirmó el cambio.
// ===========================================================
import { useCallback, useMemo, useState } from 'react';
import { useProductos } from '../../hooks/useProductos';
import { useCategorias } from '../../hooks/useCategorias';
import { useToast } from '../../hooks/useToast';
import { actualizarProducto, crearProducto, eliminarProducto } from '../../services/productos';
import type { NuevoProducto, Producto } from '../../types/Producto';
import { TablaProductos } from '../../components/admin/TablaProductos';
import { FormularioProducto } from '../../components/admin/FormularioProducto';
import { Buscador } from '../../components/productos/Buscador';
import { Modal } from '../../components/ui/Modal';
import { Boton } from '../../components/ui/Boton';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { mensajeDeError } from '../../services/http';

export function AdminProductos() {
  const { productos, setProductos, cargando, error } = useProductos();
  const { categorias } = useCategorias();
  const { mostrarToast } = useToast();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null); // null = creando
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  function abrirEditar(producto: Producto) {
    setEditando(producto);
    setModalAbierto(true);
  }

  // useCallback: el Modal usa esta función en un useEffect, así no cambia en cada render
  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  // CREATE y UPDATE
  async function guardar(datos: NuevoProducto) {
    setGuardando(true);
    try {
      if (editando) {
        const actualizado = await actualizarProducto(editando.id, datos); // 1. PUT a la API
        setProductos((prev) => prev.map((p) => (p.id === actualizado.id ? actualizado : p))); // 2. estado
        mostrarToast('Salón actualizado ✔');
      } else {
        const creado = await crearProducto(datos); // 1. POST a la API
        setProductos((prev) => [...prev, creado]); // 2. arreglo NUEVO con el creado
        mostrarToast('Salón creado ✔');
      }
      setModalAbierto(false);
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo guardar el salón.'), 'danger');
    } finally {
      setGuardando(false);
    }
  }

  // DELETE
  async function eliminar(id: number) {
    if (!confirm('¿Eliminar este salón del catálogo?')) return;
    try {
      await eliminarProducto(id); // 1. primero la API
      setProductos((prev) => prev.filter((p) => p.id !== id)); // 2. filter crea un arreglo sin él
      mostrarToast('Salón eliminado.');
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo eliminar el salón.'), 'danger');
    }
  }

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return texto ? productos.filter((p) => p.nombre.toLowerCase().includes(texto)) : productos;
  }, [productos, busqueda]);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">Gestión de salones</h1>
          <p className="subtitulo-claro mb-0">Crea, edita y elimina los productos del catálogo.</p>
        </div>
        <Boton etiqueta="Nuevo salón" icono="bi-plus-lg" onClick={abrirNuevo} />
      </div>

      <div className="mb-3" style={{ maxWidth: 380 }}>
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar salón por nombre" />
      </div>

      <MensajeError mensaje={error} />
      {cargando ? <Cargando /> : <TablaProductos productos={filtrados} categorias={categorias} onEditar={abrirEditar} onEliminar={eliminar} />}

      <Modal abierto={modalAbierto} titulo={editando ? 'Editar salón' : 'Nuevo salón'} onCerrar={cerrarModal}>
        <FormularioProducto categorias={categorias} inicial={editando} procesando={guardando} onGuardar={guardar} onCancelar={cerrarModal} />
      </Modal>
    </>
  );
}
