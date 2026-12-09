// ===========================================================
// components/admin/FormularioUsuario.tsx — Crear o editar usuarios (panel admin)
//
// Contraseña:
//   - al CREAR es obligatoria
//   - al EDITAR se puede dejar vacía para mantener la actual
// Nunca se muestra la contraseña guardada (solo existe su hash).
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { DatosUsuarioFormulario, Rol, Usuario } from '../../types/Usuario';
import { sinErrores, validarEmail, validarPassword, validarRequerido } from '../../utils/validaciones';
import { Boton } from '../ui/Boton';

interface Props {
  inicial?: Usuario | null;
  procesando?: boolean;
  onGuardar: (datos: DatosUsuarioFormulario) => void;
  onCancelar: () => void;
}

type Errores = Record<string, string | null>;

export function FormularioUsuario({ inicial, procesando = false, onGuardar, onCancelar }: Props) {
  const editando = Boolean(inicial);
  const [campos, setCampos] = useState<DatosUsuarioFormulario>({
    nombre: inicial?.nombre ?? '',
    email: inicial?.email ?? '',
    password: '', // siempre empieza vacía
    rol: inicial?.rol ?? 'usuario',
    telefono: inicial?.telefono ?? '',
  });
  const [errores, setErrores] = useState<Errores>({});

  function cambiar(campo: keyof DatosUsuarioFormulario, valor: string) {
    setCampos((prev) => ({ ...prev, [campo]: valor }));
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevos: Errores = {
      nombre: validarRequerido(campos.nombre, 'El nombre'),
      email: validarEmail(campos.email),
      // Al editar, una clave vacía es válida (= no cambiarla)
      password: editando && !campos.password ? null : validarPassword(campos.password),
    };
    setErrores(nuevos);
    if (!sinErrores(nuevos)) return;
    onGuardar(campos);
  }

  const clase = (campo: string) => `form-control${errores[campo] ? ' is-invalid' : ''}`;

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Formulario de usuario">
      <div className="mb-3">
        <label htmlFor="fu-nombre" className="form-label fw-semibold">Nombre completo</label>
        <input id="fu-nombre" autoComplete="off" className={clase('nombre')} value={campos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} maxLength={80} />
        <div className="invalid-feedback">{errores.nombre}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="fu-email" className="form-label fw-semibold">Correo electrónico</label>
        <input id="fu-email" autoComplete="off" type="email" className={clase('email')} value={campos.email} onChange={(e) => cambiar('email', e.target.value)} />
        <div className="invalid-feedback">{errores.email}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="fu-telefono" className="form-label fw-semibold">Celular (opcional)</label>
        <input id="fu-telefono" autoComplete="off" className="form-control" value={campos.telefono} onChange={(e) => cambiar('telefono', e.target.value)} placeholder="+56 9 1234 5678" />
      </div>
      <div className="mb-3">
        <label htmlFor="fu-password" className="form-label fw-semibold">Contraseña</label>
        <input id="fu-password" type="password" className={clase('password')} value={campos.password} onChange={(e) => cambiar('password', e.target.value)} autoComplete="new-password" placeholder={editando ? 'Déjala vacía para no cambiarla' : 'Mínimo 6 caracteres'} />
        <div className="invalid-feedback">{errores.password}</div>
        <div className="form-text">Se guarda cifrada con bcrypt (hash), nunca en texto plano.</div>
      </div>
      <div className="mb-1">
        <label htmlFor="fu-rol" className="form-label fw-semibold">Rol</label>
        <select id="fu-rol" className="form-select" value={campos.rol} onChange={(e) => cambiar('rol', e.target.value as Rol)}>
          <option value="usuario">Usuario</option>
          <option value="admin">Administrador</option>
        </select>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4">
        <Boton etiqueta="Cancelar" variante="secundario" onClick={onCancelar} />
        <Boton etiqueta="Guardar" tipo="submit" icono="bi-check-lg" cargando={procesando} />
      </div>
    </form>
  );
}
