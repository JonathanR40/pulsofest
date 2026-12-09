// ===========================================================
// components/checkout/FormularioCheckout.tsx — Datos del cliente + pago simulado
//
// Formulario avanzado (requisito "interactividad mejorada"):
//   - inputs controlados (cada tecla actualiza el estado)
//   - validaciones por campo con mensajes debajo de cada input
//   - los campos de tarjeta se muestran u ocultan según el método de pago
//   - formato automático del número de tarjeta y del vencimiento
//
// Igual que FormularioProducto de la clase: NO habla con la API.
// Entrega los datos al padre con onPagar y él decide.
// ===========================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { DatosCliente, MetodoPago } from '../../types/Orden';
import type { DatosPago } from '../../types/Pago';
import {
  sinErrores,
  validarCVV,
  validarEmail,
  validarFechaEvento,
  validarNumeroTarjeta,
  validarRequerido,
  validarTelefono,
  validarVencimiento,
} from '../../utils/validaciones';
import { Boton } from '../ui/Boton';

interface Props {
  datosIniciales?: Partial<DatosCliente>; // si hay sesión, se rellenan solos
  procesando: boolean; // true mientras "el banco" responde
  onPagar: (cliente: DatosCliente, pago: DatosPago) => void;
}

// Tipo para el objeto de errores: una clave por campo
type Errores = Record<string, string | null>;

// "4111111111111111" -> "4111 1111 1111 1111"
function formatearTarjeta(valor: string): string {
  return valor
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

// "1228" -> "12/28"
function formatearVencimiento(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

export function FormularioCheckout({ datosIniciales, procesando, onPagar }: Props) {
  // Estado LOCAL del formulario: solo a este componente le importa lo que se escribe
  const [cliente, setCliente] = useState<DatosCliente>({
    nombre: datosIniciales?.nombre ?? '',
    email: datosIniciales?.email ?? '',
    telefono: datosIniciales?.telefono ?? '',
    fechaEvento: '',
    comentarios: '',
  });
  const [metodo, setMetodo] = useState<MetodoPago>('credito');
  const [tarjeta, setTarjeta] = useState({ titular: '', numero: '', vencimiento: '', cvv: '' });
  const [errores, setErrores] = useState<Errores>({});

  const usaTarjeta = metodo !== 'transferencia';

  // Actualiza UN campo del cliente sin perder los demás (spread + clave dinámica)
  function cambiarCliente(campo: keyof DatosCliente, valor: string) {
    setCliente((prev) => ({ ...prev, [campo]: valor }));
  }

  function validar(): Errores {
    const nuevos: Errores = {
      nombre: validarRequerido(cliente.nombre, 'El nombre'),
      email: validarEmail(cliente.email),
      telefono: validarTelefono(cliente.telefono),
      fechaEvento: validarFechaEvento(cliente.fechaEvento),
    };
    // Los datos de tarjeta solo se validan si el método los usa
    if (usaTarjeta) {
      nuevos.titular = validarRequerido(tarjeta.titular, 'El titular');
      nuevos.numero = validarNumeroTarjeta(tarjeta.numero);
      nuevos.vencimiento = validarVencimiento(tarjeta.vencimiento);
      nuevos.cvv = validarCVV(tarjeta.cvv);
    }
    return nuevos;
  }

  function manejarSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // evita que el navegador recargue la página
    const nuevos = validar();
    setErrores(nuevos);
    if (!sinErrores(nuevos)) return; // hay errores: no se envía nada

    const pago: DatosPago = usaTarjeta
      ? { metodo, titular: tarjeta.titular.trim(), numeroTarjeta: tarjeta.numero, vencimiento: tarjeta.vencimiento, cvv: tarjeta.cvv }
      : { metodo };

    onPagar({ ...cliente, nombre: cliente.nombre.trim(), email: cliente.email.trim() }, pago);
  }

  // Ayudante: clase "is-invalid" de Bootstrap si el campo tiene error
  const clase = (campo: string, base = 'form-control') => `${base}${errores[campo] ? ' is-invalid' : ''}`;

  return (
    <form onSubmit={manejarSubmit} noValidate aria-label="Formulario de pago">
      {/* ---------- Datos del cliente ---------- */}
      <h4 className="h5 mb-3">
        <i className="bi bi-person-vcard me-2" aria-hidden="true" />
        Datos del cliente y del evento
      </h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="co-nombre" className="form-label fw-semibold">Nombre completo</label>
          <input id="co-nombre" autoComplete="name" className={clase('nombre')} value={cliente.nombre} onChange={(e) => cambiarCliente('nombre', e.target.value)} maxLength={80} />
          <div className="invalid-feedback">{errores.nombre}</div>
        </div>
        <div className="col-md-6">
          <label htmlFor="co-email" className="form-label fw-semibold">Correo electrónico</label>
          <input id="co-email" autoComplete="email" type="email" className={clase('email')} value={cliente.email} onChange={(e) => cambiarCliente('email', e.target.value)} />
          <div className="invalid-feedback">{errores.email}</div>
        </div>
        <div className="col-md-6">
          <label htmlFor="co-telefono" className="form-label fw-semibold">Celular</label>
          <input id="co-telefono" autoComplete="tel" className={clase('telefono')} value={cliente.telefono} onChange={(e) => cambiarCliente('telefono', e.target.value)} placeholder="+56 9 1234 5678" />
          <div className="invalid-feedback">{errores.telefono}</div>
        </div>
        <div className="col-md-6">
          <label htmlFor="co-fecha" className="form-label fw-semibold">Fecha del evento</label>
          <input id="co-fecha" autoComplete="off" type="date" className={clase('fechaEvento')} value={cliente.fechaEvento} onChange={(e) => cambiarCliente('fechaEvento', e.target.value)} />
          <div className="invalid-feedback">{errores.fechaEvento}</div>
        </div>
        <div className="col-12">
          <label htmlFor="co-comentarios" className="form-label fw-semibold">Comentarios (opcional)</label>
          <textarea id="co-comentarios" autoComplete="off" className="form-control" rows={2} value={cliente.comentarios} onChange={(e) => cambiarCliente('comentarios', e.target.value)} maxLength={300} placeholder="Ej: necesitamos decoración temática" />
        </div>
      </div>

      {/* ---------- Método de pago ---------- */}
      <h4 className="h5 mt-4 mb-3">
        <i className="bi bi-credit-card me-2" aria-hidden="true" />
        Método de pago
      </h4>
      <div className="d-flex flex-wrap gap-3 mb-3" role="radiogroup" aria-label="Método de pago">
        {(
          [
            ['credito', 'Tarjeta de crédito'],
            ['debito', 'Tarjeta de débito'],
            ['transferencia', 'Transferencia'],
          ] as const
        ).map(([valor, texto]) => (
          <div className="form-check" key={valor}>
            <input className="form-check-input" type="radio" name="metodo" id={`metodo-${valor}`} checked={metodo === valor} onChange={() => setMetodo(valor)} />
            <label className="form-check-label" htmlFor={`metodo-${valor}`}>{texto}</label>
          </div>
        ))}
      </div>

      {/* Renderizado condicional: tarjeta vs transferencia */}
      {usaTarjeta ? (
        <div className="row g-3" data-testid="campos-tarjeta">
          <div className="col-12">
            <label htmlFor="co-titular" className="form-label fw-semibold">Titular de la tarjeta</label>
            <input id="co-titular" autoComplete="cc-name" className={clase('titular')} value={tarjeta.titular} onChange={(e) => setTarjeta({ ...tarjeta, titular: e.target.value })} />
            <div className="invalid-feedback">{errores.titular}</div>
          </div>
          <div className="col-md-6">
            <label htmlFor="co-numero" className="form-label fw-semibold">Número de tarjeta</label>
            <input id="co-numero" inputMode="numeric" className={clase('numero')} value={tarjeta.numero} onChange={(e) => setTarjeta({ ...tarjeta, numero: formatearTarjeta(e.target.value) })} placeholder="4111 1111 1111 1111" autoComplete="off" />
            <div className="invalid-feedback">{errores.numero}</div>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="co-vencimiento" className="form-label fw-semibold">Vencimiento</label>
            <input id="co-vencimiento" inputMode="numeric" className={clase('vencimiento')} value={tarjeta.vencimiento} onChange={(e) => setTarjeta({ ...tarjeta, vencimiento: formatearVencimiento(e.target.value) })} placeholder="MM/AA" autoComplete="off" />
            <div className="invalid-feedback">{errores.vencimiento}</div>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="co-cvv" className="form-label fw-semibold">CVV</label>
            <input id="co-cvv" inputMode="numeric" type="password" className={clase('cvv')} value={tarjeta.cvv} onChange={(e) => setTarjeta({ ...tarjeta, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder="123" autoComplete="off" />
            <div className="invalid-feedback">{errores.cvv}</div>
          </div>
          <div className="col-12">
            <p className="small text-muted mb-0">
              <i className="bi bi-info-circle me-1" aria-hidden="true" />
              Pago simulado. Aprobada: 4111 1111 1111 1111 · Rechazada: 4000 0000 0010 0000
            </p>
          </div>
        </div>
      ) : (
        <div className="alert alert-info small" data-testid="aviso-transferencia">
          Al confirmar, la reserva queda pagada y te enviaremos los datos de la cuenta a tu correo (simulado).
        </div>
      )}

      <div className="mt-4">
        <Boton etiqueta={procesando ? 'Procesando pago...' : 'Pagar ahora'} tipo="submit" icono="bi-lock" cargando={procesando} />
      </div>
    </form>
  );
}
