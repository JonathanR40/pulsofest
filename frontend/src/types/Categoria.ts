// ===========================================================
// types/Categoria.ts — Temática de los salones (Piscina, Cumpleaños...)
// Antes estaban fijas en TEMATICAS_INFO (data.js); ahora viven en la API
// y se administran desde el mantenedor de categorías.
// ===========================================================

export interface Categoria {
  id: number; // id numérico generado por MySQL (AUTO_INCREMENT)
  nombre: string;
  descripcion: string;
  color: string; // color hexadecimal de la etiqueta, ej: "#FF2E6E"
  icono: string; // clase de Bootstrap Icons, ej: "bi-water"
}

// Para crear una categoría no enviamos id (lo genera la base de datos)
export type NuevaCategoria = Omit<Categoria, 'id'>;
