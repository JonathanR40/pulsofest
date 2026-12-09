// ===========================================================
// Pruebas de LÓGICA: utils/formato.ts (funciones puras, sin DOM)
// ===========================================================
import {
  colorTextoSobre,
  formatoFecha,
  formatoPrecio,
  imagenDe,
  porcentajeDescuento,
  precioFinal,
  tieneOferta,
} from '../../src/utils/formato';
import { PRODUCTOS } from '../utilidades/api';

describe('utils/formato', () => {
  const normal = PRODUCTOS[0]; // 450.000 sin oferta
  const enOferta = PRODUCTOS[1]; // 620.000 -> 540.000

  it('formatoPrecio usa el formato chileno con punto de miles', () => {
    expect(formatoPrecio(19990)).toBe('$19.990');
    expect(formatoPrecio(450000)).toBe('$450.000');
  });

  it('formatoFecha convierte AAAA-MM-DD a DD-MM-AAAA sin correr el día', () => {
    expect(formatoFecha('2026-12-12')).toBe('12-12-2026');
  });

  it('tieneOferta solo es verdadero si la oferta es menor al precio', () => {
    expect(tieneOferta(normal)).toBeFalse();
    expect(tieneOferta(enOferta)).toBeTrue();
    expect(tieneOferta({ ...normal, precioOferta: 500000 })).toBeFalse(); // oferta mayor: no cuenta
  });

  it('precioFinal cobra el precio de oferta cuando existe', () => {
    expect(precioFinal(normal)).toBe(450000);
    expect(precioFinal(enOferta)).toBe(540000);
  });

  it('porcentajeDescuento calcula el % redondeado', () => {
    expect(porcentajeDescuento(enOferta)).toBe(13);
    expect(porcentajeDescuento(normal)).toBe(0);
  });

  it('colorTextoSobre elige texto oscuro sobre colores claros y blanco sobre oscuros', () => {
    expect(colorTextoSobre('#FFC93C')).toBe('#241335'); // amarillo -> texto oscuro
    expect(colorTextoSobre('#150826')).toBe('#ffffff'); // noche -> texto blanco
  });

  it('imagenDe usa una imagen por defecto si el salón no tiene foto', () => {
    expect(imagenDe({ ...normal, imagen: '' })).toBe('/img/sin-imagen.svg');
    expect(imagenDe({ ...normal, imagen: 'https://foto.cl/a.png' })).toBe('https://foto.cl/a.png');
  });
});
