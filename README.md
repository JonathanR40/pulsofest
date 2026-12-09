# PulsoFest — Salones de eventos temáticos (Fullstack)

Proyecto académico **DSY1104 Desarrollo Fullstack II — Evaluación Final Transversal (EFT)**.
Tienda online para reservar salones de eventos (piscina, despedidas, cumpleaños, graduaciones y
fiestas electrónicas) con panel de administración, pago simulado y despliegue en AWS.

```
pulsofest/
├── backend/                 Spring Boot 3.5 · Java 21 · JPA · MySQL · Spring Security + JWT · Swagger · Docker
├── frontend/                React 19 · TypeScript · Vite · React Router · Bootstrap 5 · Jasmine/Karma
├── database/                schema.sql (modelo de datos documentado) + README
├── GUIA_DESPLIEGUE_AWS.md   Paso a paso: EC2 (backend + MySQL en Docker) y S3 (frontend)
└── URL_PROYECTO.txt         "Bloc de notas" con las URLs del proyecto en la nube (completar al desplegar)
```

## Arquitectura

| Capa | Tecnología | Local | Nube (AWS Learner Lab) |
|------|------------|-------|------------------------|
| Frontend | React + Vite | `npm run dev` → http://localhost:5173 | Amazon S3 (hosting estático) |
| Backend | Spring Boot (API REST + JWT) | IntelliJ / `mvn spring-boot:run` → :8080 | EC2 t3.small, contenedor `api` en el puerto 80 |
| Base de datos | MySQL 8.4 | Docker en `127.0.0.1:3307` | Misma EC2, contenedor `mysql` sin puertos expuestos |

## Ejecutar en el PC (desarrollo)

```bash
# 1) Base de datos (Docker Desktop encendido)
cd backend
docker compose up -d

# 2) Backend  (o abrir backend/pom.xml en IntelliJ y ejecutar PulsofestApplication)
mvn spring-boot:run
#    API:     http://localhost:8080/api/productos
#    Swagger: http://localhost:8080/swagger-ui.html

# 3) Frontend (otra terminal)
cd ../frontend
npm install
npm run dev        # http://localhost:5173
```

Cuentas: `admin@pulsofest.com / admin123` (admin) y `usuario@pulsofest.com / usuario123` (usuario).
Tarjetas: `4111 1111 1111 1111` (aprobada) y `4000 0000 0010 0000` (rechazada).

¿Desarrollo y producción conviven en el mismo PC? **Sí.** `docker-compose.yml` (solo MySQL, puerto 3307)
y `docker-compose.prod.yml` (MySQL + API, puerto 80, proyecto `pulsofest-prod`) usan nombres, contenedores
y volúmenes distintos. Ver `backend/README.md`.

## Cumplimiento de la pauta EFT

| Requisito | Dónde |
|-----------|-------|
| Backend Spring Boot con BD | `backend/` (JPA + MySQL, 5 tablas) |
| API REST CRUD documentada con Swagger | `backend/.../controller/*` + `OpenApiConfig` |
| JWT: generación, verificación y renovación | `JwtService`, `JwtAuthFilter`, `POST /api/auth/refresh`, `frontend/src/services/http.ts` |
| Sesión persistente al recargar | `frontend/src/context/AuthProvider.tsx` (`GET /api/auth/me`) |
| Restricciones por rol | `SecurityConfig` (backend) + `RutaProtegida` (frontend) |
| Contraseñas con hash | BCrypt (`SecurityConfig.passwordEncoder`) |
| Pago simulado | `PagoService` (Luhn, vencimiento, CVV, rechazo con terminación 0000) |
| HTML5 semántico + video embebido | `frontend/src/pages/tienda/Home.tsx` (`<figure><video>`) |
| Bootstrap / responsivo | todo el frontend |
| Formularios con label y autocomplete | `frontend/src/components/**/Formulario*.tsx` |
| Pruebas Jasmine + Karma | `frontend/tests/` (152 pruebas, ~92 % de cobertura) |
| Docker | `backend/Dockerfile`, `docker-compose.yml`, `docker-compose.prod.yml` |
| Despliegue AWS | `GUIA_DESPLIEGUE_AWS.md` + `URL_PROYECTO.txt` |

## Seguridad aplicada

Secretos solo en `.env.prod` (nunca en Git) · `JWT_SECRET` con `openssl rand -base64 48` · MySQL sin puertos
públicos · grupo de seguridad con 22 (Mi IP) y 80 · CORS con la URL exacta del bucket · bucket solo `s3:GetObject` ·
Swagger apagado en producción · contenedor sin root · BCrypt · órdenes solo con los últimos 4 dígitos.
