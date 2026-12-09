# Respaldo: json-server (entrega 2)

Esta carpeta guarda la **base de datos falsa** que usaba la app en la Evaluación Parcial 2
(`db.json` + json-server). **Ya no se usa**: desde la entrega 3 los datos viven en MySQL y la
API es Spring Boot (`backend/`).

Se deja solo como respaldo/historia y **no interfiere** con la versión nueva:

- No se ejecuta solo: el script se renombró a `npm run api:respaldo` (puerto 3000).
- El frontend ya no apunta a json-server: `src/services/http.ts` usa `VITE_API_URL`
  (por defecto `http://localhost:8080/api`). El proxy de Vite hacia el puerto 3000 quedó comentado
  en `vite.config.ts`.
- Las contraseñas de `db.json` están como hash bcrypt; las del backend nuevo se crean con
  `DataSeeder.java`.

Si se quisiera volver a la versión json-server habría que restaurar los services de la entrega 2
(json-server no tiene login JWT, `/ordenes/mias` ni pago en el servidor).
