// ===========================================================
// utils/validaciones.ts — Reglas de validación de formularios
//
// Cada función devuelve:
//   - null   -> el valor es válido
//   - string -> el mensaje de error que se muestra al usuario
//
// Recordatorio de la clase: validar en React es COMODIDAD para el usuario;
// la seguridad real se valida en un backend.
// ===========================================================

export function validarRequerido(valor: string, campo: string): string | null {
  return valor.trim() ? null : `${campo} es obligatorio`;
}

export function validarEmail(email: string): string | null {
  if (!email.trim()) return 'El correo es obligatorio';
  // texto@texto.dominio (sin espacios)
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? null : 'Ingresa un correo válido';
}

export function validarPassword(password: string): string | null {
  if (!password) return 'La contraseña es obligatoria';
  if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
  return null;
}

// Teléfono chileno: 9 dígitos que empiezan con 9, con o sin +56
export function validarTelefono(telefono: string): string | null {
  const limpio = telefono.replace(/[\s-]/g, '');
  if (!limpio) return 'El teléfono es obligatorio';
  return /^(\+?56)?9\d{8}$/.test(limpio) ? null : 'Ingresa un celular válido (ej: +56 9 1234 5678)';
}

// La fecha del evento debe ser desde mañana en adelante
export function validarFechaEvento(fecha: string, hoy: Date = new Date()): string | null {
  if (!fecha) return 'Selecciona la fecha del evento';
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return 'Fecha inválida';
  const evento = new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
  const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
  return evento >= manana ? null : 'La fecha del evento debe ser desde mañana en adelante';
}

// Algoritmo de Luhn: el mismo que usan los bancos para detectar tarjetas mal escritas
export function cumpleLuhn(numero: string): boolean {
  let suma = 0;
  const digitos = numero.split('').reverse().map(Number);
  digitos.forEach((digito, i) => {
    let valor = digito;
    if (i % 2 === 1) {
      valor *= 2; // se duplica uno por medio desde la derecha
      if (valor > 9) valor -= 9;
    }
    suma += valor;
  });
  return suma % 10 === 0;
}

export function validarNumeroTarjeta(numero: string): string | null {
  const limpio = numero.replace(/\s/g, '');
  if (!limpio) return 'El número de tarjeta es obligatorio';
  if (!/^\d{16}$/.test(limpio)) return 'La tarjeta debe tener 16 dígitos';
  return cumpleLuhn(limpio) ? null : 'El número de tarjeta no es válido';
}

// Vencimiento "MM/AA": mes válido y que no esté vencida
export function validarVencimiento(vencimiento: string, hoy: Date = new Date()): string | null {
  const partes = /^(\d{2})\/(\d{2})$/.exec(vencimiento.trim());
  if (!partes) return 'Usa el formato MM/AA';
  const mes = Number(partes[1]);
  const anio = 2000 + Number(partes[2]);
  if (mes < 1 || mes > 12) return 'El mes debe estar entre 01 y 12';
  // La tarjeta sirve hasta el último día del mes indicado
  const finDeMes = new Date(anio, mes, 0, 23, 59, 59);
  return finDeMes >= hoy ? null : 'La tarjeta está vencida';
}

export function validarCVV(cvv: string): string | null {
  return /^\d{3}$/.test(cvv.trim()) ? null : 'El CVV son 3 dígitos';
}

// Números enteros mayores a 0 (precio, capacidad)
export function validarEnteroPositivo(valor: string, campo: string): string | null {
  const numero = Number(valor);
  if (valor.trim() === '' || !Number.isInteger(numero) || numero <= 0) {
    return `${campo} debe ser un número entero mayor a 0`;
  }
  return null;
}

// El precio de oferta es opcional, pero si viene debe ser menor al precio normal
export function validarPrecioOferta(oferta: string, precio: string): string | null {
  if (oferta.trim() === '') return null;
  const error = validarEnteroPositivo(oferta, 'El precio de oferta');
  if (error) return error;
  return Number(oferta) < Number(precio) ? null : 'La oferta debe ser menor al precio normal';
}

export function validarColorHex(color: string): string | null {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? null : 'El color debe tener el formato #RRGGBB';
}

// Devuelve true si un objeto de errores no tiene ningún mensaje
export function sinErrores(errores: Record<string, string | null>): boolean {
  return Object.values(errores).every((error) => error === null);
}
