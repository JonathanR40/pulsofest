// ===========================================================
// components/auth/FormularioRegistro.tsx — Crear cuenta nueva (rol usuario)
// Valida nombre, correo, celular, contraseña y que ambas claves coincidan.
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { DatosRegistro } from '../../services/auth';
import { sinErrores, validarEmail, validarPassword, validarRequerido, validarTelefono } from '../../utils/validaciones';
import { MensajeError } from '../ui/MensajeError';
import { Boton } from '../ui/Boton';

interface Props {
  onRegistrar: (datos: DatosRegistro) => void;
  errorApi?: string | null;
  procesando?: boolean;
}

type Errores = Record<string, string | null>;

export function FormularioRegistro({ onRegistrar, errorApi = null, procesando = false }: Props) {
  // Un solo estado con todos los campos del formulario
  const [datos, setDatos] = useState({ nombre: '', email: '', telefono: '', password: '', confirmar: '' });
  const [errores, setErrores] = useState<Errores>({});

  function cambiar(campo: keyof typeof datos, valor: string) {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevos: Errores = {
      nombre: validarRequerido(datos.nombre, 'El nombre'),
      email: validarEmail(datos.email),
      telefono: validarTelefono(datos.telefono),
      password: validarPassword(datos.password),
      confirmar: datos.password === datos.confirmar ? null : 'Las contraseñas no coinciden',
    };
    setErrores(nuevos);
    if (!sinErrores(nuevos)) return;

    onRegistrar({ nombre: datos.nombre.trim(), email: datos.email.trim(), telefono: datos.telefono.trim(), password: datos.password });
  }

  const clase = (campo: string) => `form-control${errores[campo] ? ' is-invalid' : ''}`;

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Crear cuenta">
      <div className="mb-3">
        <label htmlFor="reg-nombre" className="form-label fw-semibold">Nombre completo</label>
        <input id="reg-nombre" autoComplete="name" className={clase('nombre')} value={datos.nombre} onChange={(e) => cambiar('nombre', e.target.value)} maxLength={80} />
        <div className="invalid-feedback">{errores.nombre}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="reg-email" className="form-label fw-semibold">Correo electrónico</label>
        <input id="reg-email" type="email" className={clase('email')} value={datos.email} onChange={(e) => cambiar('email', e.target.value)} autoComplete="username" />
        <div className="invalid-feedback">{errores.email}</div>
      </div>
      <div className="mb-3">
        <label htmlFor="reg-telefono" className="form-label fw-semibold">Celular</label>
        <input id="reg-telefono" autoComplete="tel" className={clase('telefono')} value={datos.telefono} onChange={(e) => cambiar('telefono', e.target.value)} placeholder="+56 9 1234 5678" />
        <div className="invalid-feedback">{errores.telefono}</div>
      </div>
      <div className="row g-2 mb-3">
        <div className="col-sm-6">
          <label htmlFor="reg-password" className="form-label fw-semibold">Contraseña</label>
          <input id="reg-password" type="password" className={clase('password')} value={datos.password} onChange={(e) => cambiar('password', e.target.value)} autoComplete="new-password" />
          <div className="invalid-feedback">{errores.password}</div>
        </div>
        <div className="col-sm-6">
          <label htmlFor="reg-confirmar" className="form-label fw-semibold">Repetir contraseña</label>
          <input id="reg-confirmar" type="password" className={clase('confirmar')} value={datos.confirmar} onChange={(e) => cambiar('confirmar', e.target.value)} autoComplete="new-password" />
          <div className="invalid-feedback">{errores.confirmar}</div>
        </div>
      </div>
      <MensajeError mensaje={errorApi} />
      <Boton etiqueta="Crear cuenta" tipo="submit" bloque cargando={procesando} />
    </form>
  );
}
