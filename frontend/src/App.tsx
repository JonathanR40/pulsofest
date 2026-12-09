// ===========================================================
// App.tsx — Componente raíz
//
// Orden de los "envoltorios" (Providers), de afuera hacia adentro:
//   BrowserRouter   -> habilita las rutas (React Router)
//   ToastProvider   -> avisos flotantes disponibles en toda la app
//   AuthProvider    -> quién está conectado (useAuth)
//   CarritoProvider -> el carrito del usuario conectado (useCarrito)
//   AppRouter       -> decide qué página mostrar según la URL
//
// CarritoProvider va DENTRO de AuthProvider porque necesita saber
// quién está conectado para cargar su carrito.
// ===========================================================
import { BrowserRouter } from 'react-router';
import { ToastProvider } from './context/ToastProvider';
import { AuthProvider } from './context/AuthProvider';
import { CarritoProvider } from './context/CarritoProvider';
import { AppRouter } from './routes/AppRouter';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CarritoProvider>
            <AppRouter />
          </CarritoProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
