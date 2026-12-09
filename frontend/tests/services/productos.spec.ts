// ===========================================================
// Pruebas de la API de PRODUCTOS (salones) con MOCKS de fetch
// Verifican que cada función haga la petición correcta (URL, método, body)
// contra el backend Spring Boot y que maneje los errores.
// ===========================================================
import {
  actualizarParcialProducto,
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  obtenerProductoPorId,
  obtenerProductos,
  obtenerProductosPorCategoria,
} from '../../src/services/productos';
import { API } from '../../src/services/http';
import { llamada, PRODUCTOS, respuestaError, respuestaJson } from '../utilidades/api';

describe('services/productos (API Spring Boot)', () => {
  it('la URL base por defecto es la API local de Spring Boot', () => {
    expect(API).toBe('http://localhost:8080/api');
  });

  it('GET obtenerProductos pide /api/productos y devuelve el arreglo', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson(PRODUCTOS));
    const datos = await obtenerProductos();
    expect(llamada(espia).url).toBe(`${API}/productos`);
    expect(llamada(espia).metodo).toBe('GET');
    expect(datos.length).toBe(3);
  });

  it('GET obtenerProductoPorId (findById) pide /api/productos/:id', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson(PRODUCTOS[1]));
    const salon = await obtenerProductoPorId(2);
    expect(llamada(espia).url).toBe(`${API}/productos/2`);
    expect(salon.nombre).toBe('Blue Lagoon Pool Club');
  });

  it('GET con filtro usa ?categoriaId=', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson([PRODUCTOS[0]]));
    await obtenerProductosPorCategoria(1);
    expect(llamada(espia).url).toBe(`${API}/productos?categoriaId=1`);
  });

  it('POST crearProducto envía el JSON con el token y devuelve el salón con id numérico', async () => {
    localStorage.setItem('pf_token_acceso', JSON.stringify('token-admin'));
    const nuevo = { nombre: 'Nuevo', categoriaId: 1, descripcion: 'x', precio: 1000, capacidad: 10 };
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson({ ...nuevo, id: 11 }, 201));
    const creado = await crearProducto(nuevo);
    const { metodo, cuerpo, token } = llamada(espia);
    expect(metodo).toBe('POST');
    expect(cuerpo).toEqual(nuevo);
    expect(token).toBe('token-admin'); // Authorization: Bearer <token>
    expect(creado.id).toBe(11);
  });

  it('PUT actualizarProducto reemplaza el salón completo', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson(PRODUCTOS[0]));
    const { id, ...datos } = PRODUCTOS[0];
    await actualizarProducto(id, datos);
    expect(llamada(espia).url).toBe(`${API}/productos/1`);
    expect(llamada(espia).metodo).toBe('PUT');
  });

  it('PATCH actualizarParcialProducto envía solo los campos que cambian', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(respuestaJson(PRODUCTOS[0]));
    await actualizarParcialProducto(1, { precioOferta: 400000 });
    expect(llamada(espia).metodo).toBe('PATCH');
    expect(llamada(espia).cuerpo).toEqual({ precioOferta: 400000 });
  });

  it('DELETE eliminarProducto acepta la respuesta 204 sin cuerpo', async () => {
    const espia = spyOn(window, 'fetch').and.returnValue(Promise.resolve(new Response(null, { status: 204 })));
    await expectAsync(eliminarProducto(9)).toBeResolved();
    expect(llamada(espia).url).toBe(`${API}/productos/9`);
    expect(llamada(espia).metodo).toBe('DELETE');
  });

  it('muestra el mensaje que envía el backend (ej: 404 o 409)', async () => {
    spyOn(window, 'fetch').and.returnValue(respuestaError(409, 'Ya existe un salón con ese nombre.'));
    await expectAsync(crearProducto({ nombre: 'Splash Rooftop', categoriaId: 1, descripcion: 'x', precio: 1, capacidad: 1 }))
      .toBeRejectedWithError('Ya existe un salón con ese nombre.');
  });

  it('si el backend no manda mensaje usa uno genérico con el código', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(new Response('', { status: 500 })));
    await expectAsync(obtenerProductoPorId(999)).toBeRejectedWithError('Error 500 al obtener el salón');
  });
});
