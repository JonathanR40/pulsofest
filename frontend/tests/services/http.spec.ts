// ===========================================================
// Pruebas de services/http.ts: token JWT, RENOVACIÓN automática y errores
// ===========================================================
import { API, borrarTokens, ErrorApi, mensajeDeError, obtenerTokenAcceso, peticion, registrarAlNoAutorizado } from '../../src/services/http';
import { CLAVES } from '../../src/utils/almacenamiento';
import { iniciarSesionPrueba, llamada, respuestaError, respuestaJson, SESION_USUARIO } from '../utilidades/api';

describe('services/http (cliente de la API)', () => {
  afterEach(() => registrarAlNoAutorizado(null));

  it('sin sesión no envía el header Authorization', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson([]));
    await peticion('/categorias', 'probar');
    expect(llamada(espia).token).toBeUndefined();
  });

  it('con sesión envía "Authorization: Bearer <token de acceso>"', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson({}));
    await peticion('/auth/me', 'probar');
    expect(llamada(espia).token).toBe('acceso-2');
  });

  it('si el token de acceso venció (401) lo RENUEVA con /auth/refresh y repite la petición', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const espia = spyOn(window, 'fetch').and.callFake((url: RequestInfo | URL, opciones?: RequestInit) => {
      const ruta = String(url);
      const token = (opciones?.headers as Record<string, string> | undefined)?.['Authorization'];
      if (ruta.endsWith('/auth/refresh')) {
        return respuestaJson({ accessToken: 'acceso-nuevo', refreshToken: 'renovacion-nuevo', expiraEnSegundos: 1800, usuario: SESION_USUARIO });
      }
      return token === 'Bearer acceso-nuevo' ? respuestaJson(['ok']) : respuestaError(401, 'Token expirado');
    });

    const datos = await peticion<string[]>('/ordenes/mias', 'probar');

    expect(datos).toEqual(['ok']);
    expect(llamada(espia, 1).url).toBe(`${API}/auth/refresh`);
    expect(llamada(espia, 1).cuerpo).toEqual({ refreshToken: 'renovacion-2' });
    expect(llamada(espia, 2).token).toBe('acceso-nuevo'); // reintento con el token nuevo
    expect(obtenerTokenAcceso()).toBe('acceso-nuevo');
  });

  it('si tampoco se puede renovar, borra los tokens y avisa que la sesión terminó', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    const avisado = jasmine.createSpy('alNoAutorizado');
    registrarAlNoAutorizado(avisado);
    spyOn(window, 'fetch').and.returnValue(respuestaError(401, 'La sesión expiró. Inicia sesión nuevamente.'));

    await expectAsync(peticion('/ordenes/mias', 'probar')).toBeRejectedWithError(ErrorApi);
    expect(obtenerTokenAcceso()).toBeNull();
    expect(localStorage.getItem(CLAVES.TOKEN_RENOVACION)).toBeNull();
    expect(avisado).toHaveBeenCalled();
  });

  it('varias peticiones con 401 a la vez comparten UNA sola renovación', async () => {
    iniciarSesionPrueba(SESION_USUARIO);
    let renovaciones = 0;
    spyOn(window, 'fetch').and.callFake((url: RequestInfo | URL, opciones?: RequestInit) => {
      if (String(url).endsWith('/auth/refresh')) {
        renovaciones++;
        return respuestaJson({ accessToken: 'acceso-nuevo', refreshToken: 'r2', expiraEnSegundos: 1, usuario: SESION_USUARIO });
      }
      const token = (opciones?.headers as Record<string, string>)['Authorization'];
      return token === 'Bearer acceso-nuevo' ? respuestaJson(1) : respuestaError(401, 'expirado');
    });
    await Promise.all([peticion('/a', 'a'), peticion('/b', 'b'), peticion('/c', 'c')]);
    expect(renovaciones).toBe(1);
  });

  it('si la API está apagada entrega un mensaje de conexión (status 0)', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
    const error = await peticion('/productos', 'obtener los salones').catch((e: unknown) => e);
    expect(error).toEqual(jasmine.any(ErrorApi));
    expect((error as ErrorApi).status).toBe(0);
    expect((error as ErrorApi).message).toContain('No se pudo conectar con el servidor');
  });

  it('ErrorApi conserva los errores por campo de las validaciones (400)', async () => {
    spyOn(window, 'fetch').and.returnValue(respuestaError(400, 'Datos inválidos', { email: 'Formato de correo inválido' }));
    const error = (await peticion('/auth/register', 'registrar', { method: 'POST', body: {}, conSesion: false }).catch((e: unknown) => e)) as ErrorApi;
    expect(error.status).toBe(400);
    expect(error.errores['email']).toBe('Formato de correo inválido');
  });

  it('mensajeDeError usa el texto por defecto si no es un Error', () => {
    expect(mensajeDeError('cualquier cosa', 'Por defecto')).toBe('Por defecto');
    expect(mensajeDeError(new Error('Detalle'))).toBe('Detalle');
    borrarTokens();
  });
});
