// ===========================================================
// Pruebas de la API de ÓRDENES con la API falsa en memoria
// (imita a OrdenService.java: total y pago se calculan en el servidor)
// ===========================================================
import {
  actualizarEstadoOrden,
  crearOrden,
  eliminarOrden,
  obtenerMisOrdenes,
  obtenerOrdenes,
  obtenerOrdenPorId,
} from '../../src/services/ordenes';
import { API } from '../../src/services/http';
import type { SolicitudOrden } from '../../src/types/Orden';
import { crearApiFalsa, iniciarSesionPrueba, llamada, ORDENES, PRODUCTOS, SESION_ADMIN, SESION_USUARIO, USUARIOS } from '../utilidades/api';

const SOLICITUD: SolicitudOrden = {
  cliente: { nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', telefono: '+56922222222', fechaEvento: '2027-01-15' },
  items: [{ productoId: 2, cantidad: 2 }],
  pago: { metodo: 'credito', titular: 'Fernandito', numeroTarjeta: '4111 1111 1111 1111', vencimiento: '12/30', cvv: '123' },
};

describe('services/ordenes (API Spring Boot)', () => {
  it('obtenerOrdenes las devuelve de la más reciente a la más antigua', async () => {
    crearApiFalsa({ ordenes: ORDENES });
    const ordenes = await obtenerOrdenes();
    expect(ordenes.map((o) => o.codigo)).toEqual(['PF-DEMO02', 'PF-DEMO01']);
  });

  it('obtenerMisOrdenes pide /ordenes/mias: el dueño sale del token, no de la URL', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const { espia } = crearApiFalsa({ usuarios: USUARIOS, ordenes: [...ORDENES, { ...ORDENES[0], id: 3, codigo: 'PF-OTRO', usuarioId: 99 }] });
    const ordenes = await obtenerMisOrdenes();
    expect(llamada(espia).url).toBe(`${API}/ordenes/mias`);
    expect(llamada(espia).token).toBe('acceso-2');
    expect(ordenes.map((o) => o.codigo)).not.toContain('PF-OTRO');
  });

  it('crearOrden envía solo id y días: el backend calcula el total con la oferta', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const { espia, db } = crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, ordenes: [] });
    const orden = await crearOrden(SOLICITUD);
    const cuerpo = llamada(espia).cuerpo as Record<string, unknown>;
    expect(cuerpo['total']).toBeUndefined(); // el precio NO viaja desde el navegador
    expect(orden.total).toBe(1080000); // 540.000 (oferta) x 2
    expect(orden.estado).toBe('pagada');
    expect(orden.ultimos4).toBe('1111');
    expect(JSON.stringify(db['ordenes'])).not.toContain('4111 1111 1111 1111');
  });

  it('crearOrden con tarjeta terminada en 0000 queda "rechazada" (pero se registra)', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const { db } = crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, ordenes: [] });
    const orden = await crearOrden({ ...SOLICITUD, pago: { ...SOLICITUD.pago, numeroTarjeta: '4000 0000 0010 0000' } });
    expect(orden.estado).toBe('rechazada');
    expect(orden.motivoRechazo).toContain('rechazó');
    expect(db['ordenes'].length).toBe(1);
  });

  it('un admin no puede reservar (403)', async () => {
    iniciarSesionPrueba(SESION_ADMIN);
    crearApiFalsa({ usuarios: USUARIOS, productos: PRODUCTOS, ordenes: [] });
    await expectAsync(crearOrden(SOLICITUD)).toBeRejectedWithError('Las reservas son solo para cuentas de usuario');
  });

  it('obtenerOrdenPorId (findById)', async () => {
    crearApiFalsa({ ordenes: ORDENES });
    const leida = await obtenerOrdenPorId(1);
    expect(leida.codigo).toBe('PF-DEMO01');
  });

  it('actualizarEstadoOrden usa PATCH /ordenes/:id/estado y solo cambia el estado', async () => {
    const { espia, db } = crearApiFalsa({ ordenes: ORDENES });
    await actualizarEstadoOrden(1, 'cancelada');
    expect(llamada(espia).url).toBe(`${API}/ordenes/1/estado`);
    expect(llamada(espia).cuerpo).toEqual({ estado: 'cancelada' });
    expect(db['ordenes'][0]['estado']).toBe('cancelada');
    expect(db['ordenes'][0]['total']).toBe(450000); // lo demás no cambia
  });

  it('eliminarOrden (DELETE) la quita de la API', async () => {
    const { db } = crearApiFalsa({ ordenes: ORDENES });
    await eliminarOrden(2);
    expect(db['ordenes'].length).toBe(1);
  });
});
