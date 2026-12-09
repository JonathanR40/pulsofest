// ===========================================================
// pages/tienda/Login.tsx — Inicio de sesión (antes login.html)
// Después de entrar:
//   - admin   -> /admin
//   - usuario -> la página de donde venía (o la portada)
// ===========================================================
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { FormularioLogin } from '../../components/auth/FormularioLogin';
import { mensajeDeError } from '../../services/http';

export function Login() {
  const { sesion, iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);

  // Página a la que volver (la guardó RutaProtegida o useAgregarAlCarrito)
  const desde = (location.state as { desde?: string } | null)?.desde ?? '/';

  // Si ya hay sesión, no tiene sentido mostrar el login
  if (sesion && !procesando) {
    return <Navigate to={sesion.rol === 'admin' ? '/admin' : desde} replace />;
  }

  async function ingresar(email: string, password: string) {
    setProcesando(true);
    setError(null);
    try {
      const nuevaSesion = await iniciarSesion(email, password);
      navigate(nuevaSesion.rol === 'admin' ? '/admin' : desde, { replace: true });
    } catch (e) {
      // El backend responde 401 "Correo o contraseña incorrectos."; si la API no
      // responde, http.ts entrega un mensaje de conexión. Se muestra el que llegue.
      setError(mensajeDeError(e, 'No se pudo iniciar sesión.'));
      setProcesando(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, paddingTop: '3.5rem', paddingBottom: '3.5rem' }}>
      <div className="card card-form">
        <div className="card-body p-4 p-md-5">
          <h1 className="h2 text-center mb-1">Bienvenido de vuelta</h1>
          <p className="text-center text-muted mb-4">Inicia sesión para reservar tu salón</p>

          <FormularioLogin onIngresar={ingresar} errorApi={error} procesando={procesando} />

          <p className="text-center small mt-3 mb-0">
            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
          </p>
          <hr className="my-4" />
          <p className="small text-muted mb-1"><strong>Cuentas de prueba (versión académica):</strong></p>
          <p className="small text-muted mb-0">Admin: admin@pulsofest.com / admin123</p>
          <p className="small text-muted mb-0">Usuario: usuario@pulsofest.com / usuario123</p>
        </div>
      </div>
    </div>
  );
}
