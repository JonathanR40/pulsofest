// ===========================================================
// hooks/useCategorias.ts — Hook personalizado: carga las categorías
// Mismo patrón que useProductos (cargando / error / datos).
// ===========================================================
import { useEffect, useState } from 'react';
import { obtenerCategorias } from '../services/categorias';
import type { Categoria } from '../types/Categoria';

export function useCategorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await obtenerCategorias();
        if (activo) setCategorias(datos);
      } catch {
        if (activo) setError('No se pudieron cargar las categorías. ¿Está encendida la API (Spring Boot)?');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  return { categorias, setCategorias, cargando, error, setError };
}
