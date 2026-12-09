// ===========================================================
// pages/admin/AdminCategorias.tsx — Mantenedor de CATEGORÍAS (nuevo)
//
// Antes las temáticas estaban fijas en el código (TEMATICAS_INFO).
// Ahora se crean, editan y eliminan desde aquí (CRUD contra /api/categorias).
// Regla de negocio: no se puede eliminar una categoría que tiene salones.
// ===========================================================
import { useCallback, useMemo, useState } from 'react';
import { useCategorias } from '../../hooks/useCategorias';
import { useProductos } from '../../hooks/useProductos';
import { useToast } from '../../hooks/useToast';
import { actualizarCategoria, crearCategoria, eliminarCategoria } from '../../services/categorias';
import type { Categoria, NuevaCategoria } from '../../types/Categoria';
import { TablaCategorias } from '../../components/admin/TablaCategorias';
import { FormularioCategoria } from '../../components/admin/FormularioCategoria';
import { Modal } from '../../components/ui/Modal';
import { Boton } from '../../components/ui/Boton';
import { Cargando } from '../../components/ui/Cargando';
import { MensajeError } from '../../components/ui/MensajeError';
import { mensajeDeError } from '../../services/http';

export function AdminCategorias() {
  const { categorias, setCategorias, cargando, error } = useCategorias();
  const { productos } = useProductos();
  const { mostrarToast } = useToast();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Cuántos salones tiene cada categoría: { 1: 2, 2: 2, ... } (id -> cantidad)
  const conteo = useMemo(() => {
    const resultado: Record<number, number> = {};
    for (const p of productos) {
      resultado[p.categoriaId] = (resultado[p.categoriaId] ?? 0) + 1;
    }
    return resultado;
  }, [productos]);

  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  function abrirEditar(categoria: Categoria) {
    setEditando(categoria);
    setModalAbierto(true);
  }

  async function guardar(datos: NuevaCategoria) {
    setGuardando(true);
    try {
      if (editando) {
        const actualizada = await actualizarCategoria(editando.id, datos);
        setCategorias((prev) => prev.map((c) => (c.id === actualizada.id ? actualizada : c)));
        mostrarToast('Categoría actualizada ✔');
      } else {
        const creada = await crearCategoria(datos);
        setCategorias((prev) => [...prev, creada]);
        mostrarToast('Categoría creada ✔');
      }
      setModalAbierto(false);
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo guardar la categoría.'), 'danger');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(categoria: Categoria) {
    // Regla de negocio: proteger la integridad de los datos
    if ((conteo[categoria.id] ?? 0) > 0) {
      mostrarToast(`No puedes eliminar "${categoria.nombre}": tiene salones asociados. Muévelos a otra categoría primero.`, 'warning');
      return;
    }
    if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
    try {
      await eliminarCategoria(categoria.id);
      setCategorias((prev) => prev.filter((c) => c.id !== categoria.id));
      mostrarToast('Categoría eliminada.');
    } catch (e) {
      mostrarToast(mensajeDeError(e, 'No se pudo eliminar la categoría.'), 'danger');
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h2 mb-1">Gestión de categorías</h1>
          <p className="subtitulo-claro mb-0">Temáticas que se muestran en el catálogo, los filtros y la portada.</p>
        </div>
        <Boton etiqueta="Nueva categoría" icono="bi-plus-lg" onClick={abrirNuevo} />
      </div>

      <MensajeError mensaje={error} />
      {cargando ? <Cargando /> : <TablaCategorias categorias={categorias} conteo={conteo} onEditar={abrirEditar} onEliminar={eliminar} />}

      <Modal abierto={modalAbierto} titulo={editando ? 'Editar categoría' : 'Nueva categoría'} onCerrar={cerrarModal}>
        <FormularioCategoria inicial={editando} procesando={guardando} onGuardar={guardar} onCancelar={cerrarModal} />
      </Modal>
    </>
  );
}
