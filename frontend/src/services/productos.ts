// ===========================================================
// services/productos.ts — API de PRODUCTOS (salones) en Spring Boot
//
//   GET    /api/productos              -> obtenerProductos        (público)
//   GET    /api/productos/:id          -> obtenerProductoPorId    (público)
//   GET    /api/productos?categoriaId= -> obtenerProductosPorCategoria (público)
//   POST   /api/productos              -> crearProducto           (ADMIN)
//   PUT    /api/productos/:id          -> actualizarProducto      (ADMIN, reemplazo completo)
//   PATCH  /api/productos/:id          -> actualizarParcialProducto (ADMIN, solo algunos campos)
//   DELETE /api/productos/:id          -> eliminarProducto        (ADMIN)
// El token JWT lo agrega http.ts automáticamente.
// ===========================================================
import type { NuevoProducto, Producto } from '../types/Producto';
import { peticion } from './http';

// GET: todos los salones.
// async = espera respuestas de red; Promise<Producto[]> = "en el futuro te entrego un arreglo"
export function obtenerProductos(): Promise<Producto[]> {
  return peticion<Producto[]>('/productos', 'obtener los salones');
}

// GET por id (findById): un salón específico. Ej: /api/productos/3
export function obtenerProductoPorId(id: number): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`, 'obtener el salón');
}

// GET con filtro: el backend recibe ?categoriaId= como @RequestParam
export function obtenerProductosPorCategoria(categoriaId: number): Promise<Producto[]> {
  return peticion<Producto[]>(`/productos?categoriaId=${categoriaId}`, 'obtener los salones de la categoría');
}

// POST: crea un salón y devuelve el creado (MySQL le asigna el id)
export function crearProducto(nuevo: NuevoProducto): Promise<Producto> {
  return peticion<Producto>('/productos', 'crear el salón', { method: 'POST', body: nuevo });
}

// PUT: reemplaza el salón COMPLETO con los datos nuevos
export function actualizarProducto(id: number, datos: NuevoProducto): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`, 'actualizar el salón', { method: 'PUT', body: datos });
}

// PATCH: modifica solo ALGUNOS campos. Partial<T> = todos los campos opcionales
// Ej: actualizarParcialProducto(2, { precioOferta: 500000 })   (precioOferta: 0 quita la oferta)
export function actualizarParcialProducto(id: number, cambios: Partial<NuevoProducto>): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`, 'modificar el salón', { method: 'PATCH', body: cambios });
}

// DELETE: elimina por id. No devuelve datos (204), por eso Promise<void>
export function eliminarProducto(id: number): Promise<void> {
  return peticion<void>(`/productos/${id}`, 'eliminar el salón', { method: 'DELETE' });
}
