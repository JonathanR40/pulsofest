// ===========================================================
// tests/utilidades/api.ts — MOCKS de la API (Spring Boot)
//
// ¿Qué es un mock? Un "doble" que reemplaza algo real durante la prueba.
// Aquí reemplazamos window.fetch con un espía de Jasmine (spyOn), así:
//   - las pruebas NO necesitan el backend ni MySQL corriendo
//   - controlamos qué responde la API (datos, errores 401/404/409)
//   - podemos verificar qué petición hizo el código (URL, método, body, token)
//
// crearApiFalsa imita las REGLAS del backend real (ids numéricos, JWT, total y
// pago calculados en el servidor, 409 por duplicados, 204 al eliminar).
// ===========================================================
import type { Producto } from '../../src/types/Producto';
import type { Categoria } from '../../src/types/Categoria';
import type { Orden } from '../../src/types/Orden';
import type { SesionUsuario } from '../../src/types/Usuario';
import { CLAVES } from '../../src/utils/almacenamiento';

// Crea una respuesta HTTP falsa con JSON
export function respuestaJson(datos: unknown, status = 200): Promise<Response> {
  return Promise.resolve(
    new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json' } }),
  );
}

// Respuesta de error con el formato de GlobalExceptionHandler.java
export function respuestaError(status: number, message: string, errors?: Record<string, string>): Promise<Response> {
  return respuestaJson({ status, message, errors }, status);
}

// Ruta sin el servidor ni el ?query: "http://localhost:8080/api/productos?x=1" -> "/api/productos"
function rutaDe(entrada: RequestInfo | URL): URL {
  return new URL(String(entrada), 'http://localhost');
}

// Sesión de prueba: deja en localStorage lo mismo que deja un login real
// (datos del usuario + tokens falsos "acceso-<id>" y "renovacion-<id>")
export function iniciarSesionPrueba(sesion: SesionUsuario): void {
  localStorage.setItem(CLAVES.SESION, JSON.stringify(sesion));
  localStorage.setItem(CLAVES.TOKEN_ACCESO, JSON.stringify(`acceso-${sesion.id}`));
  localStorage.setItem(CLAVES.TOKEN_RENOVACION, JSON.stringify(`renovacion-${sesion.id}`));
}

// Si no se definió /api/auth/me, se responde con la sesión guardada (token válido)
function usuarioDeLaSesionGuardada(): Promise<Response> {
  const guardada = localStorage.getItem(CLAVES.SESION);
  return guardada ? respuestaJson(JSON.parse(guardada)) : respuestaError(401, 'No autenticado');
}

// Reemplaza fetch: cada ruta (sin servidor ni ?query) devuelve los datos indicados.
// Ej: simularApi({ '/api/productos': [..], '/api/categorias': [..] })
export function simularApi(rutas: Record<string, unknown>): jasmine.Spy {
  return spyOn(window, 'fetch').and.callFake((entrada: RequestInfo | URL) => {
    const ruta = rutaDe(entrada).pathname;
    if (ruta in rutas) return respuestaJson(rutas[ruta]);
    if (ruta === '/api/auth/me') return usuarioDeLaSesionGuardada();
    return respuestaError(404, 'No encontrado');
  });
}

// Lee la URL, el método, el body (ya convertido a objeto) y el token de la llamada número "n"
export function llamada(espia: jasmine.Spy, n = 0): { url: string; metodo: string; cuerpo: unknown; token?: string } {
  const [url, opciones] = espia.calls.argsFor(n) as [string, RequestInit | undefined];
  const headers = (opciones?.headers ?? {}) as Record<string, string>;
  return {
    url: String(url),
    metodo: opciones?.method ?? 'GET',
    cuerpo: opciones?.body ? JSON.parse(String(opciones.body)) : undefined,
    token: headers['Authorization']?.replace('Bearer ', ''),
  };
}

// ---------- API falsa EN MEMORIA que imita al backend Spring Boot ----------
type Registro = Record<string, unknown> & { id: number };

// Copia pública de un usuario: el password NUNCA sale de la API
function sinPassword(usuario: Registro): Record<string, unknown> {
  const publico: Record<string, unknown> = { ...usuario };
  delete publico['password'];
  return publico;
}

// Algoritmo de Luhn (el mismo que PagoService.java) para validar la tarjeta
function luhnValido(numero: string): boolean {
  let suma = 0;
  let doble = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let d = Number(numero[i]);
    if (doble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    suma += d;
    doble = !doble;
  }
  return numero.length >= 13 && suma % 10 === 0;
}

export function crearApiFalsa(datosIniciales: Record<string, unknown[]>) {
  // Copia profunda: cada prueba trabaja con datos propios
  const db = JSON.parse(JSON.stringify(datosIniciales)) as Record<string, Registro[]>;
  let siguienteId = 100;
  let siguienteCodigo = 1;

  // Usuario dueño del token "acceso-<id>". Si la prueba no cargó usuarios,
  // se usa la sesión guardada en localStorage (simula un token válido).
  function usuarioDelToken(opciones?: RequestInit): Record<string, unknown> | null {
    const headers = (opciones?.headers ?? {}) as Record<string, string>;
    const token = headers['Authorization']?.replace('Bearer ', '');
    if (!token?.startsWith('acceso-')) return null;
    const id = Number(token.replace('acceso-', ''));
    if (db['usuarios']) {
      const u = db['usuarios'].find((x) => x.id === id);
      return u ? sinPassword(u) : null;
    }
    const guardada = localStorage.getItem(CLAVES.SESION);
    return guardada ? (JSON.parse(guardada) as Record<string, unknown>) : null;
  }

  function respuestaAuth(usuario: Registro, status = 200) {
    return respuestaJson(
      { accessToken: `acceso-${usuario.id}`, refreshToken: `renovacion-${usuario.id}`, expiraEnSegundos: 1800, usuario: sinPassword(usuario) },
      status,
    );
  }

  const espia = spyOn(window, 'fetch').and.callFake((entrada: RequestInfo | URL, opciones?: RequestInit) => {
    const url = rutaDe(entrada);
    const partes = url.pathname.replace('/api/', '').split('/');
    const [coleccion, segundo, tercero] = partes;
    const metodo = opciones?.method ?? 'GET';
    const cuerpo = opciones?.body ? (JSON.parse(String(opciones.body)) as Record<string, unknown>) : {};
    const usuarios = db['usuarios'] ?? [];

    // ---------- /api/auth ----------
    if (coleccion === 'auth') {
      if (segundo === 'login') {
        const u = usuarios.find((x) => x.email === cuerpo['email'] && x.password === cuerpo['password']);
        return u ? respuestaAuth(u) : respuestaError(401, 'Correo o contraseña incorrectos.');
      }
      if (segundo === 'register') {
        if (usuarios.some((x) => x.email === cuerpo['email'])) return respuestaError(409, 'Ya existe una cuenta con ese correo.');
        const nuevo: Registro = { ...cuerpo, id: siguienteId++, rol: 'usuario' };
        db['usuarios'] = [...usuarios, nuevo];
        return respuestaAuth(nuevo, 201);
      }
      if (segundo === 'refresh') {
        const id = Number(String(cuerpo['refreshToken']).replace('renovacion-', ''));
        const u = usuarios.find((x) => x.id === id);
        return u ? respuestaAuth(u) : respuestaError(401, 'La sesión expiró. Inicia sesión nuevamente.');
      }
      if (segundo === 'me') {
        const yo = usuarioDelToken(opciones);
        return yo ? respuestaJson(yo) : respuestaError(401, 'No autenticado');
      }
    }

    // ---------- /api/ordenes (rutas especiales) ----------
    if (coleccion === 'ordenes') {
      const ordenes = (db['ordenes'] ??= []);
      if (segundo === 'mias') {
        const yo = usuarioDelToken(opciones);
        if (!yo) return respuestaError(401, 'No autenticado');
        return respuestaJson(ordenes.filter((o) => o['usuarioId'] === yo['id']));
      }
      if (metodo === 'POST' && !segundo) {
        const yo = usuarioDelToken(opciones);
        if (!yo) return respuestaError(401, 'No autenticado');
        if (yo['rol'] === 'admin') return respuestaError(403, 'Las reservas son solo para cuentas de usuario');
        // El servidor calcula los precios con SU base de datos
        const items = (cuerpo['items'] as { productoId: number; cantidad: number }[]).map((item) => {
          const p = (db['productos'] ?? []).find((x) => x.id === item.productoId)!;
          const precioUnitario = (p['precioOferta'] as number | undefined) ?? (p['precio'] as number);
          return { productoId: p.id, nombre: p['nombre'], precioUnitario, cantidad: item.cantidad, subtotal: precioUnitario * item.cantidad };
        });
        const pago = cuerpo['pago'] as Record<string, string>;
        const numero = (pago['numeroTarjeta'] ?? '').replace(/\s/g, '');
        if (pago['metodo'] !== 'transferencia' && !luhnValido(numero)) {
          return respuestaError(400, 'El número de tarjeta no es válido');
        }
        const rechazada = pago['metodo'] !== 'transferencia' && numero.endsWith('0000');
        const orden: Registro = {
          id: siguienteId++,
          codigo: `PF-TEST${String(siguienteCodigo++).padStart(2, '0')}`,
          usuarioId: yo['id'],
          cliente: cuerpo['cliente'],
          items,
          total: items.reduce((t, i) => t + i.subtotal, 0),
          metodoPago: pago['metodo'],
          ultimos4: numero ? numero.slice(-4) : undefined, // solo 4 dígitos, nunca el CVV
          estado: rechazada ? 'rechazada' : 'pagada',
          motivoRechazo: rechazada ? 'El banco rechazó la tarjeta. Prueba con otro medio de pago.' : undefined,
          fecha: new Date().toISOString(),
        };
        ordenes.push(orden);
        return respuestaJson(orden, 201);
      }
      if (metodo === 'PATCH' && tercero === 'estado') {
        const orden = ordenes.find((o) => o.id === Number(segundo));
        if (!orden) return respuestaError(404, 'Orden no encontrada');
        orden['estado'] = cuerpo['estado'];
        return respuestaJson(orden);
      }
    }

    // ---------- CRUD genérico: productos, categorias, usuarios, ordenes ----------
    const lista = db[coleccion];
    if (!lista) return respuestaError(404, 'No encontrado');
    const id = segundo ? Number(segundo) : undefined;
    const publico = (r: Registro) => (coleccion === 'usuarios' ? sinPassword(r) : r);

    // Campo único de cada colección (el backend responde 409 si se repite)
    const campoUnico = coleccion === 'usuarios' ? 'email' : coleccion === 'ordenes' ? 'codigo' : 'nombre';
    // Mismos mensajes que los services de Java
    const mensajeRepetido = (valor: unknown) =>
      coleccion === 'usuarios' ? 'Ya existe un usuario con ese correo.'
        : coleccion === 'categorias' ? `Ya existe la categoría ${String(valor)}`
          : `Ya existe un salón llamado ${String(valor)}`;
    const repetido = (valor: unknown, excluirId?: number) =>
      lista.some((x) => String(x[campoUnico]).toLowerCase() === String(valor).toLowerCase() && x.id !== excluirId);

    if (metodo === 'GET' && id === undefined) {
      let resultado = lista;
      url.searchParams.forEach((valor, campo) => {
        resultado = resultado.filter((item) => String(item[campo]) === valor);
      });
      if (coleccion === 'ordenes') resultado = [...resultado].sort((a, b) => String(b['fecha']).localeCompare(String(a['fecha'])));
      return respuestaJson(resultado.map(publico));
    }
    if (metodo === 'POST') {
      if (repetido(cuerpo[campoUnico])) return respuestaError(409, mensajeRepetido(cuerpo[campoUnico]));
      const nuevo: Registro = { ...cuerpo, id: siguienteId++ };
      lista.push(nuevo);
      return respuestaJson(publico(nuevo), 201);
    }
    const indice = lista.findIndex((item) => item.id === id);
    if (indice < 0) return respuestaError(404, 'No encontrado');
    if (metodo === 'GET') return respuestaJson(publico(lista[indice]));
    if (metodo === 'PUT') {
      if (repetido(cuerpo[campoUnico], id)) return respuestaError(409, mensajeRepetido(cuerpo[campoUnico]));
      const anterior = lista[indice];
      lista[indice] = { ...cuerpo, id: id! };
      // password null = se mantiene la anterior (igual que UsuarioService.java)
      if (coleccion === 'usuarios' && !cuerpo['password']) lista[indice]['password'] = anterior['password'];
    }
    if (metodo === 'PATCH') lista[indice] = { ...lista[indice], ...cuerpo };
    if (metodo === 'DELETE') {
      if (coleccion === 'categorias' && (db['productos'] ?? []).some((p) => p['categoriaId'] === id)) {
        return respuestaError(409, 'No se puede eliminar: la categoría tiene salones asociados.');
      }
      lista.splice(indice, 1);
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return respuestaJson(publico(lista[indice]));
  });

  return { espia, db };
}

// ---------- Datos de prueba ("fixtures") ----------
export const CATEGORIAS: Categoria[] = [
  { id: 1, nombre: 'Piscina de Verano', descripcion: 'Con piscina', color: '#00B8D9', icono: 'bi-water' },
  { id: 5, nombre: 'Fiesta Electrónica', descripcion: 'DJ y láser', color: '#150826', icono: 'bi-soundwave' },
];

export const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Splash Rooftop', categoriaId: 1, descripcion: 'Piscina climatizada', precio: 450000, capacidad: 60, destacado: true },
  { id: 2, nombre: 'Blue Lagoon Pool Club', categoriaId: 1, descripcion: 'Piscina infinita', precio: 620000, precioOferta: 540000, capacidad: 90 },
  { id: 9, nombre: 'Neon Bass Warehouse', categoriaId: 5, descripcion: 'Galpón industrial', precio: 700000, capacidad: 250 },
];

export const ORDENES: Orden[] = [
  {
    id: 1, codigo: 'PF-DEMO01', usuarioId: 2,
    cliente: { nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', telefono: '+56922222222', fechaEvento: '2026-12-12' },
    items: [{ productoId: 1, nombre: 'Splash Rooftop', precioUnitario: 450000, cantidad: 1, subtotal: 450000 }],
    total: 450000, metodoPago: 'credito', ultimos4: '1111', estado: 'pagada', fecha: '2026-11-02T18:30:00.000Z',
  },
  {
    id: 2, codigo: 'PF-DEMO02', usuarioId: 2,
    cliente: { nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', telefono: '+56922222222', fechaEvento: '2026-12-20' },
    items: [{ productoId: 9, nombre: 'Neon Bass Warehouse', precioUnitario: 700000, cantidad: 1, subtotal: 700000 }],
    total: 700000, metodoPago: 'debito', ultimos4: '0000', estado: 'rechazada', fecha: '2026-11-04T21:10:00.000Z',
  },
];

// Usuarios "en la base de datos" de la API falsa. En el backend real el password
// es un hash BCrypt; aquí basta con texto porque la API falsa nunca lo devuelve.
export const USUARIOS = [
  { id: 1, nombre: 'Administrador', email: 'admin@pulsofest.com', password: 'admin123', rol: 'admin' },
  { id: 2, nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', password: 'usuario123', rol: 'usuario', telefono: '+56922222222' },
];

// Sesiones de prueba (lo que guarda el AuthProvider en localStorage)
export const SESION_USUARIO: SesionUsuario = { id: 2, nombre: 'Fernandito Torres', email: 'usuario@pulsofest.com', rol: 'usuario', telefono: '+56922222222' };
export const SESION_ADMIN: SesionUsuario = { id: 1, nombre: 'Administrador', email: 'admin@pulsofest.com', rol: 'admin' };
