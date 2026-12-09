// ===========================================================
// pages/tienda/Registro.tsx — Crear cuenta (nuevo en la entrega 2)
// La contraseña se guarda con hash bcrypt (services/usuarios.ts).
// Al registrarse, la persona queda conectada automáticamente.
// ===========================================================
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { FormularioRegistro } from '../../components/auth/FormularioRegistro';
import type { DatosRegistro } from '../../services/auth';
import { mensajeDeError } from '../../services/http';

export function Registro() {
  const { sesion, registrar } = useAuth();
  const { mostrarToast } = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);

  if (sesion && !procesando) return <Navigate to="/" replace />;

  async function crearCuenta(datos: DatosRegistro) {
    setProcesando(true);
    setError(null);
    try {
      const nueva = await registrar(datos);
      mostrarToast(`¡Bienvenido/a, ${nueva.nombre.split(' ')[0]}! Tu cuenta fue creada ✔`);
      navigate('/', { replace: true });
    } catch (e) {
      // Ej: 409 "Ya existe una cuenta con ese correo." (validado por el backend)
      setError(mensajeDeError(e, 'No se pudo crear la cuenta.'));
      setProcesando(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560, paddingTop: '3rem', paddingBottom: '3rem' }}>
      <div className="card card-form">
        <div className="card-body p-4 p-md-5">
          <h1 className="h2 text-center mb-1">Crea tu cuenta</h1>
          <p className="text-center text-muted mb-4">Regístrate para reservar salones y ver tus reservas</p>
          <FormularioRegistro onRegistrar={crearCuenta} errorApi={error} procesando={procesando} />
          <p className="text-center small mt-3 mb-0">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
