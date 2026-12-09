// ===========================================================
// vite.config.ts — Configuración de Vite (servidor de desarrollo y build)
//
// Entrega 3: el frontend llama DIRECTO a la API de Spring Boot usando la
// variable VITE_API_URL (ver .env.example y .env.production.example).
// El backend permite el origen http://localhost:5173 con CORS, así que ya
// no hace falta proxy.
// ===========================================================
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true, // si el 5173 está ocupado, avisa en vez de cambiar de puerto (CORS espera el 5173)

    // ---------------------------------------------------------------------
    // RESPALDO (entrega 2): proxy /api -> json-server en el puerto 3000.
    // Se deja comentado como referencia; NO se usa con el backend Spring Boot.
    // Para usarlo: npm run api:respaldo  +  descomentar este bloque.
    // ---------------------------------------------------------------------
    // proxy: {
    //   '/api': {
    //     target: 'http://localhost:3000',
    //     changeOrigin: true,
    //     rewrite: (ruta) => ruta.replace(/^\/api/, ''),
    //   },
    // },
  },
})
