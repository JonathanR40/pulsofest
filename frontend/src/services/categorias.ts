// ===========================================================
// services/categorias.ts — API de CATEGORÍAS (temáticas) en Spring Boot
//   GET    /api/categorias      (público)
//   GET    /api/categorias/:id  (público)
//   POST   /api/categorias      (ADMIN)
//   PUT    /api/categorias/:id  (ADMIN)
//   DELETE /api/categorias/:id  (ADMIN; 409 si tiene salones)
// ===========================================================
import type { Categoria, NuevaCategoria } from '../types/Categoria';
import { peticion } from './http';

// GET: todas las categorías
export function obtenerCategorias(): Promise<Categoria[]> {
  return peticion<Categoria[]>('/categorias', 'obtener las categorías');
}

// GET por id (findById)
export function obtenerCategoriaPorId(id: number): Promise<Categoria> {
  return peticion<Categoria>(`/categorias/${id}`, 'obtener la categoría');
}

// POST: crear (409 si el nombre ya existe)
export function crearCategoria(nueva: NuevaCategoria): Promise<Categoria> {
  return peticion<Categoria>('/categorias', 'crear la categoría', { method: 'POST', body: nueva });
}

// PUT: reemplazar completa
export function actualizarCategoria(id: number, datos: NuevaCategoria): Promise<Categoria> {
  return peticion<Categoria>(`/categorias/${id}`, 'actualizar la categoría', { method: 'PUT', body: datos });
}

// DELETE: eliminar. La regla "no borrar si tiene salones" la valida también el backend (409)
export function eliminarCategoria(id: number): Promise<void> {
  return peticion<void>(`/categorias/${id}`, 'eliminar la categoría', { method: 'DELETE' });
}
