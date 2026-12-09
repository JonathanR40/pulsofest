// ===========================================================
// Pruebas del FLUJO DE COMPRA: Carrito -> Checkout -> Compra exitosa / fallida
// Se usa el router completo (AppRouter) para verificar la navegación entre vistas.
// ===========================================================
import { AppRouter } from '../../src/routes/AppRouter';
import { crearOrden } from '../../src/services/ordenes';
import { CLAVES } from '../../src/utils/almacenamiento';
import { CATEGORIAS, crearApiFalsa, iniciarSesionPrueba, PRODUCTOS, SESION_ADMIN, SESION_USUARIO, USUARIOS } from '../utilidades/api';
import { clic, conProveedores, enviar, escribir, esperarQue, porTexto, renderizar } from '../utilidades/render';

// Deja preparado un usuario conectado con 2 salones en su carrito
function prepararCompra() {
  iniciarSesionPrueba(SESION_USUARIO);
  localStorage.setItem(`${CLAVES.CARRITO}_2`, JSON.stringify([
    { productoId: 1, cantidad: 1 }, // 450.000
    { productoId: 2, cantidad: 2 }, // oferta 540.000 x 2
  ]));
  return crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, categorias: CATEGORIAS, ordenes: [] });
}

function fechaFutura(): string {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Completa el checkout con la tarjeta indicada y presiona "Pagar ahora"
async function pagarCon(pantalla: HTMLElement, tarjeta: string) {
  await esperarQue(() => pantalla.querySelector('#co-fecha') !== null);
  await escribir(pantalla.querySelector('#co-fecha'), fechaFutura());
  await escribir(pantalla.querySelector('#co-titular'), 'Fernandito Torres');
  await escribir(pantalla.querySelector('#co-numero'), tarjeta);
  await escribir(pantalla.querySelector('#co-vencimiento'), '12/30');
  await escribir(pantalla.querySelector('#co-cvv'), '123');
  await enviar(pantalla.querySelector('form[aria-label="Formulario de pago"]'));
}

describe('Flujo de compra (Carrito + Checkout)', () => {
  it('Carrito sin sesión pide iniciar sesión', async () => {
    crearApiFalsa({ productos: PRODUCTOS });
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/carrito'));
    expect(pantalla.textContent).toContain('iniciar sesión para ver tu carrito');
  });

  it('Carrito para admin indica que es solo para usuarios', async () => {
    iniciarSesionPrueba(SESION_ADMIN);
    crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS });
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/carrito'));
    expect(pantalla.textContent).toContain('solo para cuentas de tipo usuario');
  });

  it('Carrito muestra filas, total con ofertas y permite cambiar días y quitar', async () => {
    prepararCompra();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/carrito'));
    await esperarQue(() => pantalla.querySelectorAll('tbody tr').length === 2);
    expect(pantalla.textContent).toContain('$1.530.000'); // 450.000 + 2 x 540.000

    await clic(pantalla.querySelector('[aria-label="Agregar un día a Splash Rooftop"]'));
    expect(pantalla.textContent).toContain('$1.980.000');

    await clic(pantalla.querySelector('[aria-label="Eliminar Blue Lagoon Pool Club"]'));
    expect(pantalla.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('"Vaciar carrito" pide confirmación y deja el carrito vacío', async () => {
    prepararCompra();
    spyOn(window, 'confirm').and.returnValue(true);
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/carrito'));
    await esperarQue(() => pantalla.querySelectorAll('tbody tr').length === 2);
    await clic(porTexto(pantalla, 'button', 'Vaciar carrito'));
    expect(pantalla.textContent).toContain('Tu carrito está vacío');
  });

  it('"Ir a pagar" navega al checkout con el resumen', async () => {
    prepararCompra();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/carrito'));
    await esperarQue(() => porTexto(pantalla, 'button', 'Ir a pagar') !== null);
    await clic(porTexto(pantalla, 'button', 'Ir a pagar'));
    await esperarQue(() => pantalla.textContent!.includes('Finalizar reserva'));
    expect(pantalla.textContent).toContain('Resumen de la reserva');
  });

  it('pago APROBADO: el backend crea la orden "pagada", se vacía el carrito y muestra el comprobante', async () => {
    const { db, espia } = prepararCompra();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/checkout'));
    await pagarCon(pantalla, '4111 1111 1111 1111');
    await esperarQue(() => pantalla.textContent!.includes('¡Reserva confirmada!'), 5000);

    const orden = db['ordenes'][0];
    expect(orden['estado']).toBe('pagada');
    expect(orden['total']).toBe(1530000); // calculado en el servidor
    const post = espia.calls.all().find((c) => (c.args[1] as RequestInit | undefined)?.method === 'POST')!;
    expect(String(post.args[1]!.body)).not.toContain('"total"'); // el navegador no envía precios
    expect(orden['ultimos4']).toBe('1111');
    expect(JSON.stringify(orden)).not.toContain('4111 1111 1111 1111'); // nunca la tarjeta completa
    expect(localStorage.getItem(`${CLAVES.CARRITO}_2`)).toBe('[]');
  });

  it('pago RECHAZADO (tarjeta ...0000): va a "No se pudo realizar el pago" y el carrito se mantiene', async () => {
    const { db } = prepararCompra();
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/checkout'));
    await pagarCon(pantalla, '4000 0000 0010 0000');
    await esperarQue(() => pantalla.textContent!.includes('No se pudo realizar el pago'), 5000);

    expect(pantalla.textContent).toContain('rechazó la tarjeta');
    expect(db['ordenes'][0]['estado']).toBe('rechazada');
    expect(JSON.parse(localStorage.getItem(`${CLAVES.CARRITO}_2`)!).length).toBe(2);
  });

  it('Mis reservas lista las órdenes del usuario conectado', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    crearApiFalsa({ usuarios: USUARIOS, ordenes: [
      { id: 1, codigo: 'PF-AAA', usuarioId: 2, cliente: { nombre: 'F', email: 'f@f.cl', telefono: '9', fechaEvento: '2026-12-01' }, items: [], total: 1000, metodoPago: 'transferencia', estado: 'pagada', fecha: '2026-11-01T10:00:00Z' },
      { id: 2, codigo: 'PF-OTRO', usuarioId: 99, cliente: { nombre: 'X', email: 'x@x.cl', telefono: '9', fechaEvento: '2026-12-01' }, items: [], total: 1000, metodoPago: 'transferencia', estado: 'pagada', fecha: '2026-11-01T10:00:00Z' },
    ] });
    const pantalla = await renderizar(conProveedores(<AppRouter />, '/mis-reservas'));
    await esperarQue(() => pantalla.querySelectorAll('tbody tr').length > 0);
    expect(pantalla.textContent).toContain('PF-AAA');
    expect(pantalla.textContent).not.toContain('PF-OTRO'); // la de otro usuario no aparece
  });
});

describe('Orden: validación en el servidor', () => {
  it('una tarjeta inválida (400) se rechaza en el backend y no se registra la orden', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    localStorage.setItem(`${CLAVES.CARRITO}_2`, JSON.stringify([{ productoId: 1, cantidad: 1 }]));
    const { db } = crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, categorias: CATEGORIAS, ordenes: [] });
    await expectAsync(
      crearOrden({
        cliente: { nombre: 'F', email: 'f@f.cl', telefono: '912345678', fechaEvento: '2030-01-01' },
        items: [{ productoId: 1, cantidad: 1 }],
        pago: { metodo: 'credito', numeroTarjeta: '1234 5678 9012 3456', vencimiento: '12/30', cvv: '123', titular: 'F' },
      }),
    ).toBeRejectedWithError('El número de tarjeta no es válido');
    expect(db['ordenes'].length).toBe(0);
  });
});
