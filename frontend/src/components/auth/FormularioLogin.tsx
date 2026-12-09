// ===========================================================
// components/auth/FormularioLogin.tsx — Formulario de inicio de sesión
//
// Estado local con inputs controlados. Valida lo básico y entrega
// email + clave al padre (pages/tienda/Login.tsx) con onIngresar.
// El error de la API ("clave incorrecta") llega desde el padre por props.
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import { validarEmail } from '../../utils/validaciones';
import { MensajeError } from '../ui/MensajeError';
import { Boton } from '../ui/Boton';

interface Props {
  onIngresar: (email: string, password: string) => void;
  errorApi?: string | null; // error que viene del servidor
  procesando?: boolean;
}

export function FormularioLogin({ onIngresar, errorApi = null, procesando = false }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errorEmail = validarEmail(email);
    if (errorEmail) {
      setAviso(errorEmail);
      return; // corta aquí: no se envía nada
    }
    if (!password) {
      setAviso('La contraseña es obligatoria');
      return;
    }
    setAviso(null);
    onIngresar(email.trim(), password);
  }

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Iniciar sesión">
      <div className="mb-3">
        <label htmlFor="login-email" className="form-label fw-semibold">Correo electrónico</label>
        <input id="login-email" type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tucorreo@ejemplo.com" autoComplete="username" />
      </div>
      <div className="mb-3">
        <label htmlFor="login-password" className="form-label fw-semibold">Contraseña</label>
        <input id="login-password" type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
      </div>
      {/* Primero el aviso local; si no hay, el error de la API */}
      <MensajeError mensaje={aviso ?? errorApi} />
      <Boton etiqueta="Iniciar sesión" tipo="submit" bloque cargando={procesando} />
    </form>
  );
}
