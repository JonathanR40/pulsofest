// ===========================================================
// hooks/useProductos.ts — Hook personalizado: carga los salones de la API
//
// Agrupa el patrón de la clase (cargando / error / datos + useEffect)
// para no repetirlo en cada página que muestra salones.
// Uso: const { productos, cargando, error } = useProductos();
// ===========================================================
import { useEffect, useState } from 'react';
import { obtenerProductos } from '../services/productos';
import type { Producto } from '../types/Producto';

export function useProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  // Toda pantalla que pide datos tiene 3 situaciones posibles:
  const [cargando, setCargando] = useState(true); // 1. esperando la respuesta
  const [error, setError] = useState<string | null>(null); // 2. algo falló
  // 3. llegó bien (productos)

  // [] vacío = se ejecuta UNA vez, cuando el componente aparece (montar)
  useEffect(() => {
    // "activo" evita actualizar el estado si el usuario ya se fue de la página
    let activo = true;

    // useEffect no acepta una función async directamente: se crea una adentro
    async function cargar() {
      try {
        const datos = await obtenerProductos();
        if (activo) setProductos(datos);
      } catch {
        if (activo) setError('No se pudieron cargar los salones. ¿Está encendida la API (Spring Boot)?');
      } finally {
        if (activo) setCargando(false); // finally se ejecuta SIEMPRE
      }
    }
    cargar();

    // Función de limpieza: React la ejecuta al desmontar el componente
    return () => {
      activo = false;
    };
  }, []);

  // Se devuelven también los setters para que el panel admin actualice la lista
  return { productos, setProductos, cargando, error, setError };
}
