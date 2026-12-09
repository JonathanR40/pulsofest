// ===========================================================
// components/admin/FormularioCategoria.tsx — Crear o editar una categoría
// Campos: nombre, descripción, color (selector) e ícono de Bootstrap Icons.
// Incluye una vista previa de la etiqueta mientras se edita.
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Categoria, NuevaCategoria } from '../../types/Categoria';
import { sinErrores, validarColorHex, validarRequerido } from '../../utils/validaciones';
import { ICONOS_SUGERIDOS } from '../../utils/constantes';
import { EtiquetaCategoria } from '../productos/EtiquetaCategoria';
import { Boton } from '../ui/Boton';

interface Props {
  inicial?: Categoria | null;
  procesando?: boolean;
  onGuardar: (datos: NuevaCategoria) => void;
  onCancelar: () => void;
}

type Errores = Record<string, string | null>;

export function FormularioCategoria({ inicial, procesando = false, onGuardar, onCancelar }: Props) {
  const [campos, setCampos] = useState<NuevaCategoria>({
    nombre: inicial?.nombre ?? '',
    descripcion: inicial?.descripcion ?? '',
    color: inicial?.color ?? '#6C2BD9',
    icono: inicial?.icono ?? ICONOS_SUGERIDOS[0],
  });
  const [errores, setErrores] = useState<Errores>({});

  function cambiar(campo: keyof NuevaCategoria, valor: string) {
    setCampos((prev) => ({ ...prev, [campo]: valor }));
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevos: Errores = {
      nombre: validarRequerido(campos.nombre, 'El nombre'),
      descripcion: validarRequerido(campos.descripcion, 'La descripción'),
      color: validarColorHex(campos.color),
      icono: campos.icono.startsWith('bi-') ? null : 'El ícono debe empezar con "bi-"',
    };
    setErrores(nuevos);
    if (!sinErrores(nuevos)) return;
    onGuardar({ ...campos, nombre: campos.nombre.trim(), descripcion: campos.descripcion.trim() });
  }

  const clase = (campo: string, base = 'form-control') => `${base}${errores[campo] ? ' is-invalid' : ''}`;

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Formulario de categoría">
      <div className="mb-3">
        <label htmlFor="fc-nombre" className="form-label fw-semibold">Nombre</label>
        <input id="fc-nombre" autoComplete="off" className={clase('nombre')} value={campos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} maxLength={40} />
        <div className="invalid-feedback">{errores.nombre}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="fc-descripcion" className="form-label fw-semibold">Descripción</label>
        <textarea id="fc-descripcion" autoComplete="off" className={clase('descripcion')} rows={2} value={campos.descripcion} onChange={(e) => cambiar('descripcion', e.target.value)} maxLength={150} />
        <div className="invalid-feedback">{errores.descripcion}</div>
      </div>
      <div className="row g-2">
        <div className="col-4">
          <label htmlFor="fc-color" className="form-label fw-semibold">Color</label>
          <input id="fc-color" type="color" className={clase('color', 'form-control form-control-color w-100')} value={campos.color} onChange={(e) => cambiar('color', e.target.value)} />
          <div className="invalid-feedback">{errores.color}</div>
        </div>
        <div className="col-8">
          <label htmlFor="fc-icono" className="form-label fw-semibold">Ícono</label>
          <select id="fc-icono" className={clase('icono', 'form-select')} value={campos.icono} onChange={(e) => cambiar('icono', e.target.value)}>
            {/* Si el ícono actual no está en la lista, se agrega para no perderlo */}
            {!ICONOS_SUGERIDOS.includes(campos.icono) && <option value={campos.icono}>{campos.icono}</option>}
            {ICONOS_SUGERIDOS.map((icono) => (
              <option key={icono} value={icono}>{icono.replace('bi-', '')}</option>
            ))}
          </select>
          <div className="invalid-feedback">{errores.icono}</div>
        </div>
      </div>
      <div className="mt-3">
        <span className="form-label fw-semibold d-block mb-1">Vista previa</span>
        <EtiquetaCategoria categoria={{ id: 0, ...campos, nombre: campos.nombre || 'Nueva categoría' }} />
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4">
        <Boton etiqueta="Cancelar" variante="secundario" onClick={onCancelar} />
        <Boton etiqueta="Guardar" tipo="submit" icono="bi-check-lg" cargando={procesando} />
      </div>
    </form>
  );
}
