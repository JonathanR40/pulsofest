// ===========================================================
// Pruebas de LÓGICA: utils/validaciones.ts
// Cada validación devuelve null (válido) o el mensaje de error.
// ===========================================================
import {
  cumpleLuhn,
  sinErrores,
  validarCVV,
  validarEmail,
  validarFechaEvento,
  validarNumeroTarjeta,
  validarPassword,
  validarPrecioOferta,
  validarTelefono,
  validarVencimiento,
} from '../../src/utils/validaciones';

describe('utils/validaciones', () => {
  // Fecha fija para que las pruebas den siempre el mismo resultado
  const HOY = new Date(2026, 10, 7); // 7 de noviembre de 2026

  it('validarEmail acepta correos válidos y rechaza los mal escritos', () => {
    expect(validarEmail('usuario@pulsofest.com')).toBeNull();
    expect(validarEmail('usuario@pulsofest')).toBe('Ingresa un correo válido');
    expect(validarEmail('')).toBe('El correo es obligatorio');
  });

  it('validarPassword exige al menos 6 caracteres', () => {
    expect(validarPassword('123')).toContain('al menos 6');
    expect(validarPassword('admin123')).toBeNull();
  });

  it('validarTelefono acepta celulares chilenos con o sin +56', () => {
    expect(validarTelefono('+56 9 1234 5678')).toBeNull();
    expect(validarTelefono('912345678')).toBeNull();
    expect(validarTelefono('12345')).not.toBeNull();
  });

  it('validarFechaEvento exige una fecha desde mañana', () => {
    expect(validarFechaEvento('2026-11-07', HOY)).not.toBeNull(); // hoy: no
    expect(validarFechaEvento('2026-11-08', HOY)).toBeNull(); // mañana: sí
    expect(validarFechaEvento('', HOY)).toBe('Selecciona la fecha del evento');
  });

  it('cumpleLuhn detecta números de tarjeta mal escritos', () => {
    expect(cumpleLuhn('4111111111111111')).toBeTrue();
    expect(cumpleLuhn('4111111111111112')).toBeFalse();
  });

  it('validarNumeroTarjeta exige 16 dígitos válidos (permite espacios)', () => {
    expect(validarNumeroTarjeta('4111 1111 1111 1111')).toBeNull();
    expect(validarNumeroTarjeta('4111 1111')).toBe('La tarjeta debe tener 16 dígitos');
    expect(validarNumeroTarjeta('4111 1111 1111 1112')).toBe('El número de tarjeta no es válido');
  });

  it('validarVencimiento rechaza formato incorrecto y tarjetas vencidas', () => {
    expect(validarVencimiento('12/30', HOY)).toBeNull();
    expect(validarVencimiento('11/26', HOY)).toBeNull(); // vence a fin de mes: aún sirve
    expect(validarVencimiento('10/26', HOY)).toBe('La tarjeta está vencida');
    expect(validarVencimiento('13/30', HOY)).toContain('mes');
    expect(validarVencimiento('1230', HOY)).toBe('Usa el formato MM/AA');
  });

  it('validarCVV exige exactamente 3 dígitos', () => {
    expect(validarCVV('123')).toBeNull();
    expect(validarCVV('12a')).not.toBeNull();
  });

  it('validarPrecioOferta: opcional, pero menor al precio normal', () => {
    expect(validarPrecioOferta('', '100000')).toBeNull();
    expect(validarPrecioOferta('90000', '100000')).toBeNull();
    expect(validarPrecioOferta('120000', '100000')).toBe('La oferta debe ser menor al precio normal');
  });

  it('sinErrores indica si un objeto de errores está limpio', () => {
    expect(sinErrores({ nombre: null, email: null })).toBeTrue();
    expect(sinErrores({ nombre: null, email: 'Ingresa un correo válido' })).toBeFalse();
  });
});
