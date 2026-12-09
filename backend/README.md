# PulsoFest API — Backend

Spring Boot 3.5 · Java 21 · JPA/Hibernate · MySQL 8.4 · Spring Security + JWT (acceso + renovación) · Swagger · Docker

## Estructura

```
backend/
├── src/main/java/cl/duoc/pulsofest/
│   ├── config/        SecurityConfig (roles, CORS), OpenApiConfig (Swagger), DataSeeder (datos iniciales)
│   ├── controller/    Endpoints REST: Auth, Productos (salones), Categorías, Órdenes, Usuarios
│   ├── dto/           Lo que entra y sale de la API (records con validaciones)
│   ├── entity/        Tablas de la BD (Usuario, Categoria, Producto, Orden, OrdenItem + enums)
│   ├── exception/     ApiException + manejador global de errores (JSON uniforme)
│   ├── repository/    Acceso a datos con Spring Data JPA
│   ├── security/      JwtService (genera/valida tokens), JwtAuthFilter, AuthUser
│   └── service/       Reglas de negocio (incluye PagoService: pago simulado)
├── src/main/resources/application.yml   Configuración (todo se puede cambiar con variables de entorno)
├── Dockerfile                 Imagen de la API (compila con Maven y corre con un JRE, usuario sin root)
├── docker-compose.yml         DESARROLLO: solo MySQL en 127.0.0.1:3307
├── docker-compose.prod.yml    PRODUCCIÓN (EC2): MySQL + API, API en el puerto 80
├── .env.example               Variables de desarrollo (opcional)
└── .env.prod.example          Plantilla de secretos de producción (.env.prod no se sube)
```

## 1. Ejecutar en tu PC (desarrollo)

```bash
cd backend
docker compose up -d          # MySQL en localhost:3307 (BD pulsofest, usuario pulsofest/pulsofest123)
mvn spring-boot:run           # o en IntelliJ: abrir pom.xml y ejecutar PulsofestApplication
```

La API queda en `http://localhost:8080/api`. En el primer arranque Hibernate crea las tablas y
`DataSeeder` carga 2 usuarios, 5 categorías y 10 salones (los mismos de `db.json`).

| Rol     | Email                 | Contraseña |
|---------|-----------------------|------------|
| ADMIN   | admin@pulsofest.com   | admin123   |
| USUARIO | usuario@pulsofest.com | usuario123 |

Para borrar la BD y partir de cero: `docker compose down -v` y vuelve a ejecutar los dos comandos.

## 2. Swagger

- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs (se puede importar en Postman)

1. `POST /api/auth/login` → *Try it out* → copia el `accessToken`.
2. **Authorize 🔒** → pega solo el token (sin `Bearer`).

En producción está apagado (`SWAGGER_ENABLED=false`).

## 3. JWT: generación, verificación y renovación

| Token        | Duración | Para qué sirve |
|--------------|----------|----------------|
| `accessToken`  | 30 min   | Va en cada petición: `Authorization: Bearer <token>` |
| `refreshToken` | 7 días   | Solo sirve en `POST /api/auth/refresh` para obtener un par nuevo |

- Se **generan** en login/registro (`JwtService.generarAcceso/generarRenovacion`), firmados con HS256 y `JWT_SECRET`.
- Se **verifican** en `JwtAuthFilter` en cada petición: firma, expiración y que sea de tipo *acceso*.
  El usuario y su rol se leen desde la BD (si lo eliminan o cambian de rol, el token viejo no sirve).
- Se **renuevan** cuando el front recibe un 401: llama a `/api/auth/refresh`, guarda el par nuevo y reintenta.

## 4. Endpoints

| Método | Ruta | Acceso |
|--------|------|--------|
| POST | `/api/auth/login` · `/register` · `/refresh` | Público |
| GET | `/api/auth/me` | Con sesión |
| GET | `/api/productos` (`?categoriaId=`) · `/api/productos/{id}` | Público |
| POST · PUT · PATCH · DELETE | `/api/productos/**` | ADMIN |
| GET | `/api/categorias` · `/api/categorias/{id}` | Público |
| POST · PUT · DELETE | `/api/categorias/**` | ADMIN |
| GET · POST · PUT · DELETE | `/api/usuarios/**` | ADMIN |
| POST | `/api/ordenes` (reservar + pago simulado) | Con sesión (rol usuario) |
| GET | `/api/ordenes/mias` | Con sesión |
| GET | `/api/ordenes/{id}` | Dueño o ADMIN |
| GET | `/api/ordenes` | ADMIN |
| PATCH | `/api/ordenes/{id}/estado` | ADMIN |
| DELETE | `/api/ordenes/{id}` | ADMIN |

Errores: siempre `{"status": 400, "message": "...", "errors": {"campo": "detalle"}}`.

### Pago simulado

| Medio | Resultado |
|-------|-----------|
| Transferencia | Aprobado |
| Tarjeta `4111 1111 1111 1111` (o cualquiera válida por Luhn) | Aprobado |
| Tarjeta terminada en `0000`, ej. `4000 0000 0010 0000` | Rechazado por el banco (la orden queda "rechazada") |
| Tarjeta con número/vencimiento/CVV inválido | 400 (no se crea orden) |

Solo se guardan los **últimos 4 dígitos**; el CVV y el número completo nunca se almacenan.

### Probar con curl

```bash
TOKEN=$(curl -s -X POST localhost:8080/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@pulsofest.com","password":"admin123"}' | jq -r .accessToken)
curl -H "Authorization: Bearer $TOKEN" localhost:8080/api/usuarios
```

## 5. Producción (AWS)

Ver `GUIA_DESPLIEGUE_AWS.md` en la raíz del repositorio. Resumen en la EC2:

```bash
cd ~/pulsofest/backend
cp .env.prod.example .env.prod && nano .env.prod && chmod 600 .env.prod
docker build -t pulsofest-api .
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

¿Conviven desarrollo y producción en el mismo PC? Sí: `docker-compose.yml` (proyecto `backend`,
contenedor `pulsofest-mysql`, puerto 3307) y `docker-compose.prod.yml` (proyecto `pulsofest-prod`,
puerto 80) usan nombres y volúmenes distintos. Solo evita tener el backend de IntelliJ y el de prod
encendidos si ambos usan el mismo puerto (8080 vs 80: no chocan).
