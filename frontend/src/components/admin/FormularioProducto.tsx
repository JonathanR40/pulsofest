// ===========================================================
// components/admin/FormularioProducto.tsx — Crear o editar un salón
//
// Evolución del FormularioProducto de la clase:
//   - mismos pasos: preventDefault -> trim/Number -> validar -> onGuardar
//   - si recibe "inicial", funciona en modo EDITAR (campos rellenos)
//   - las categorías del <select> vienen de la API (mantenedor de categorías)
// El formulario NO habla con la API: entrega los datos al padre.
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { NuevoProducto, Producto } from '../../types/Producto';
import type { Categoria } from '../../types/Categoria';
import { sinErrores, validarEnteroPositivo, validarPrecioOferta, validarRequerido } from '../../utils/validaciones';
import { Boton } from '../ui/Boton';

interface Props {
  categorias: Categoria[];
  inicial?: Producto | null; // null/undefined = crear; con datos = editar
  procesando?: boolean;
  onGuardar: (datos: NuevoProducto) => void;
  onCancelar: () => void;
}

type Errores = Record<string, string | null>;

export function FormularioProducto({ categorias, inicial, procesando = false, onGuardar, onCancelar }: Props) {
  // Los números se guardan como TEXTO en el estado: un input siempre entrega texto
  const [campos, setCampos] = useState({
    nombre: inicial?.nombre ?? '',
    // El <select> trabaja con texto: el id numérico se guarda como "1" y se convierte al enviar
    categoriaId: String(inicial?.categoriaId ?? categorias[0]?.id ?? ''),
    descripcion: inicial?.descripcion ?? '',
    precio: inicial ? String(inicial.precio) : '',
    precioOferta: inicial?.precioOferta !== undefined ? String(inicial.precioOferta) : '',
    capacidad: inicial ? String(inicial.capacidad) : '',
    imagen: inicial?.imagen ?? '',
    destacado: inicial?.destacado ?? false,
  });
  const [errores, setErrores] = useState<Errores>({});

  function cambiar(campo: keyof typeof campos, valor: string | boolean) {
    setCampos((prev) => ({ ...prev, [campo]: valor }));
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // evita que el navegador recargue la página

    // VALIDACIONES (comodidad para el usuario; la seguridad real va en un backend)
    const nuevos: Errores = {
      nombre: validarRequerido(campos.nombre, 'El nombre'),
      categoriaId: campos.categoriaId ? null : 'Selecciona una categoría',
      descripcion: validarRequerido(campos.descripcion, 'La descripción'),
      precio: validarEnteroPositivo(campos.precio, 'El precio'),
      precioOferta: validarPrecioOferta(campos.precioOferta, campos.precio),
      capacidad: validarEnteroPositivo(campos.capacidad, 'La capacidad'),
    };
    setErrores(nuevos);
    if (!sinErrores(nuevos)) return; // corta aquí: no se envía nada

    // Se convierten los textos a números: "19990" -> 19990
    onGuardar({
      nombre: campos.nombre.trim(),
      categoriaId: Number(campos.categoriaId), // "5" -> 5 (id de MySQL)
      descripcion: campos.descripcion.trim(),
      precio: Number(campos.precio),
      // Oferta vacía = sin oferta (undefined no se envía en el JSON)
      precioOferta: campos.precioOferta.trim() ? Number(campos.precioOferta) : undefined,
      capacidad: Number(campos.capacidad),
      imagen: campos.imagen.trim() || undefined,
      destacado: campos.destacado,
    });
  }

  const clase = (campo: string, base = 'form-control') => `${base}${errores[campo] ? ' is-invalid' : ''}`;

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Formulario de salón">
      <div className="mb-3">
        <label htmlFor="fp-nombre" className="form-label fw-semibold">Nombre del salón</label>
        <input id="fp-nombre" autoComplete="off" className={clase('nombre')} value={campos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} maxLength={60} />
        <div className="invalid-feedback">{errores.nombre}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="fp-categoria" className="form-label fw-semibold">Temática (categoría)</label>
        <select id="fp-categoria" className={clase('categoriaId', 'form-select')} value={campos.categoriaId} onChange={(e) => cambiar('categoriaId', e.target.value)}>
          {categorias.length === 0 && <option value="">Primero crea una categoría</option>}
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <div className="invalid-feedback">{errores.categoriaId}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="fp-descripcion" className="form-label fw-semibold">Descripción</label>
        <textarea id="fp-descripcion" autoComplete="off" className={clase('descripcion')} rows={3} value={campos.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} maxLength={250} />
        <div className="invalid-feedback">{errores.descripcion}</div>
      </div>
      <div className="row g-2">
        <div className="col-sm-4">
          <label htmlFor="fp-precio" className="form-label fw-semibold">Precio (CLP)</label>
          <input id="fp-precio" autoComplete="off" type="number" min={1} step={1} className={clase('precio')} value={campos.precio} onChange={(e) => cambiar('precio', e.target.value)} />
          <div className="invalid-feedback">{errores.precio}</div>
        </div>
        <div className="col-sm-4">
          <label htmlFor="fp-oferta" className="form-label fw-semibold">Precio oferta</label>
          <input id="fp-oferta" autoComplete="off" type="number" min={1} step={1} className={clase('precioOferta')} value={campos.precioOferta} onChange={(e) => cambiar('precioOferta', e.target.value)} placeholder="Opcional" />
          <div className="invalid-feedback">{errores.precioOferta}</div>
        </div>
        <div className="col-sm-4">
          <label htmlFor="fp-capacidad" className="form-label fw-semibold">Capacidad</label>
          <input id="fp-capacidad" autoComplete="off" type="number" min={1} step={1} className={clase('capacidad')} value={campos.capacidad} onChange={(e) => cambiar('capacidad', e.target.value)} />
          <div className="invalid-feedback">{errores.capacidad}</div>
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="fp-imagen" className="form-label fw-semibold">URL de imagen</label>
        <input id="fp-imagen" autoComplete="off" className="form-control" value={campos.imagen} onChange={(e) => cambiar('imagen', e.target.value)} placeholder="https://... (opcional)" />
      </div>
      <div className="form-check mt-3">
        <input id="fp-destacado" type="checkbox" className="form-check-input" checked={campos.destacado} onChange={(e) => cambiar('destacado', e.target.checked)} />
        <label htmlFor="fp-destacado" className="form-check-label">Mostrar como destacado en la portada</label>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4">
        <Boton etiqueta="Cancelar" variante="secundario" onClick={onCancelar} />
        <Boton etiqueta="Guardar" tipo="submit" icono="bi-check-lg" cargando={procesando} />
      </div>
    </form>
  );
}
