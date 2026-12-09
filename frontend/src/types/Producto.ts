// ===========================================================
// types/Producto.ts — Forma que tiene un SALÓN (producto) en toda la app
// ===========================================================

export interface Producto {
  id: number; // id numérico generado por MySQL (antes json-server usaba textos)
  nombre: string;
  categoriaId: number; // relación con Categoria.id
  descripcion: string;
  precio: number; // precio normal por día, en pesos chilenos
  precioOferta?: number; // opcional (?): solo existe si el salón está en oferta
  capacidad: number; // personas
  imagen?: string; // opcional: si no viene se muestra /img/sin-imagen.svg
  destacado?: boolean; // opcional: aparece en la portada
}

// Lo que enviamos al CREAR un salón: todo menos el id, que lo genera la API.
// Omit<Tipo, 'campo'> copia un tipo quitando ese campo.
export type NuevoProducto = Omit<Producto, 'id'>;
