# PulsoFest — Frontend (React + TypeScript)

Proyecto académico **DSY1104 Desarrollo Fullstack II — Evaluación Final Transversal**.
Frontend de la tienda de salones de eventos: **React 19 + TypeScript + Vite**, **React Router**,
**Bootstrap 5** (responsivo), conectado a la **API REST de Spring Boot** (`../backend`) con
**JWT** (generación, verificación y renovación) y pruebas unitarias con **Jasmine + Karma**.

---

## 1. Requisitos

| Herramienta | Versión | Verificar |
|---|---|---|
| Node.js | 20.19+ o 22.12+ (lo exige Vite) | `node -v` |
| Google Chrome | reciente (lo usa Karma) | — |
| Backend PulsoFest | corriendo en `http://localhost:8080` | ver `../backend/README.md` |

## 2. Instalación y ejecución

```bash
# 1) Backend (otra terminal):  cd ../backend && docker compose up -d && mvn spring-boot:run
# 2) Frontend:
npm install
npm run dev          # http://localhost:5173
```

React llama directo a `VITE_API_URL` (por defecto `http://localhost:8080/api`). El backend permite el
origen `http://localhost:5173` con CORS. Para otra URL, copia `.env.example` como `.env` y cámbiala.

### Cuentas de prueba (desarrollo)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@pulsofest.com | admin123 |
| Usuario | usuario@pulsofest.com | usuario123 |

Las crea `DataSeeder.java` en MySQL con hash BCrypt. En producción las claves salen de `.env.prod`.

### Tarjetas de prueba (pago simulado en el backend)

| Resultado | Número | Vencimiento / CVV |
|---|---|---|
| ✅ Aprobada | 4111 1111 1111 1111 | fecha futura (ej. 12/30) / 123 |
| ❌ Rechazada | 4000 0000 0010 0000 (termina en 0000) | 12/30 / 123 |
| ✅ Transferencia | no pide tarjeta | — |

## 3. Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Revisa tipos con `tsc` y genera `dist/` (lo que se sube a S3) |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Pruebas Jasmine en Chrome (Karma) **y cobertura** en `coverage/html/index.html` |
| `npm run test:watch` | Pruebas en modo observador |
| `npm run api:respaldo` | (Respaldo de la entrega 2) json-server con `respaldo-json-server/db.json` |

Si Karma no encuentra Chrome, define `CHROME_BIN`. En Linux/Docker como root:
`npm test -- --browsers ChromeHeadlessSinSandbox`.

### Build para producción (AWS S3)

```bash
cp .env.production.example .env.production    # VITE_API_URL=http://TU_ELASTIC_IP/api
npm run build                                  # subir el CONTENIDO de dist/ al bucket
```

Ver `../GUIA_DESPLIEGUE_AWS.md`.

## 4. Estructura del proyecto

```
pulsofest-react/
├── .env.example            → VITE_API_URL de desarrollo (http://localhost:8080/api)
├── .env.production.example → VITE_API_URL de producción (IP elástica de la EC2)
├── vite.config.ts          → Servidor de desarrollo (proxy a json-server comentado como respaldo)
├── karma.conf.cjs          → Entorno de pruebas (Karma + Jasmine + Webpack + Istanbul)
├── respaldo-json-server/   → db.json de la entrega 2 (solo respaldo, ver LEEME.md)
├── public/img/             → Imágenes del carrusel y "sin imagen"
├── public/video/           → Video promocional (MP4) y su póster
├── src/
│   ├── main.tsx            → Punto de entrada (importa Bootstrap y estilos)
│   ├── App.tsx             → Providers + router
│   ├── types/              → Interfaces: Producto, Categoria, Usuario (+AuthRespuesta), Orden (+SolicitudOrden), Carrito, Pago
│   ├── services/           → http.ts (token JWT, renovación, errores) + productos, categorias, usuarios, ordenes, auth
│   ├── context/            → Contextos: sesión (Auth), carrito (useReducer) y avisos (Toast)
│   ├── hooks/              → Hooks personalizados: useAuth, useCarrito, useProductos, useCategorias...
│   ├── routes/             → AppRouter (todas las rutas) y RutaProtegida (por rol)
│   ├── components/
│   │   ├── layout/         → Navbar, AdminNavbar, Footer, TiendaLayout, AdminLayout
│   │   ├── ui/             → Boton, Modal, Carrusel, MensajeError, Cargando, AlertaVacio, StatCard...
│   │   ├── productos/      → TarjetaSalon, ListaSalones, FiltroCategorias, Buscador, Precio...
│   │   ├── carrito/        → FilaCarrito, ResumenCarrito
│   │   ├── checkout/       → FormularioCheckout (datos + pago simulado)
│   │   ├── auth/           → FormularioLogin, FormularioRegistro
│   │   └── admin/          → Tablas y formularios de salones, categorías, usuarios y órdenes
│   ├── pages/
│   │   ├── tienda/         → Home, Catalogo, DetalleSalon, Categorias, Ofertas, Carrito, Checkout,
│   │   │                     CompraExitosa, CompraFallida, MisReservas, Login, Registro, NoEncontrado
│   │   └── admin/          → Dashboard, AdminProductos, AdminCategorias, AdminUsuarios, AdminOrdenes
│   ├── utils/              → formato, validaciones, carrito, almacenamiento (sesión, tokens, carrito), constantes
│   └── styles/style.css    → Paleta PulsoFest (beige / neón) + estilos nuevos
└── tests/                  → 25 archivos de prueba, 152 casos (ver sección 8)
```

Cada archivo empieza con un comentario que explica **para qué sirve**, y el código está comentado paso a paso.

## 5. Equivalencias: versión HTML → versión React

| Antes (HTML + JS) | Ahora (React) |
|---|---|
| `index.html` | `pages/tienda/Home.tsx` + `components/ui/Carrusel.tsx` |
| `catalogo.html` + `js/catalogo.js` | `pages/tienda/Catalogo.tsx` + `TarjetaSalon`, `ListaSalones`, `FiltroCategorias`, `Buscador` |
| `carrito.html` + `js/carrito.js` | `pages/tienda/Carrito.tsx` + `FilaCarrito`, `ResumenCarrito` + `context/carritoReducer.ts` |
| `login.html` | `pages/tienda/Login.tsx` + `components/auth/FormularioLogin.tsx` |
| `admin/dashboard.html` | `pages/admin/Dashboard.tsx` + `StatCard` |
| `admin/productos.html` + `admin-productos.js` | `pages/admin/AdminProductos.tsx` + `TablaProductos`, `FormularioProducto`, `Modal` |
| `admin/usuarios.html` + `admin-usuarios.js` | `pages/admin/AdminUsuarios.tsx` + `TablaUsuarios`, `FormularioUsuario` |
| `js/data.js` (localStorage como "base de datos") | MySQL + API Spring Boot (`backend/`) + `services/*.ts` |
| `TEMATICAS_INFO` fijo en el código | Colección `categorias` en la API + mantenedor `AdminCategorias` |
| `js/auth.js` (`pfIniciarSesion`, `pfRequiereRol`) | `context/AuthProvider.tsx`, `services/auth.ts`, `routes/RutaProtegida.tsx` |
| `js/ui.js` (`pfRenderNav`, `pfMostrarToast`) | `components/layout/Navbar.tsx`, `context/ToastProvider.tsx` |
| Navbar copiada en 7 archivos | **Un** componente `Navbar` usado por `TiendaLayout` |
| Contraseñas en texto plano | Hash **BCrypt** en el backend (Spring Security) |
| "Confirmar reserva" solo vaciaba el carrito | Checkout con **pago simulado** + órdenes + vistas de éxito / fallo |

### Cambios de la entrega 3 (EFT)
- La API pasó de json-server a **Spring Boot + MySQL** (`../backend`). Ids numéricos.
- **JWT**: login/registro entregan token de acceso (30 min) + token de renovación (7 días). `services/http.ts`
  agrega `Authorization: Bearer` y **renueva** el token solo cuando la API responde 401.
- La sesión **persiste al recargar** (F5): `AuthProvider` la valida con `GET /api/auth/me`.
- El **pago simulado y el total** los calcula el backend (`POST /api/ordenes`); el navegador solo envía ids y días.
- Video promocional embebido (`<figure><video>`) en la portada y `autoComplete` en todos los formularios.

### Vistas nuevas de la entrega 2
Detalle de salón, Categorías, Ofertas, Checkout, Compra exitosa, Pago fallido, Mis reservas, Registro,
página 404 y, en el panel admin, los mantenedores de **Categorías** y **Órdenes**.

## 6. Rutas (React Router)

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Portada | Público |
| `/catalogo` (`?categoria=id`) | Catálogo con filtros, búsqueda y orden | Público |
| `/salon/:id` | Detalle del salón | Público |
| `/categorias` y `/categorias/:id` | Categorías / salones de una categoría | Público |
| `/ofertas` | Salones en oferta | Público |
| `/carrito` | Carrito de reservas | Público (pide sesión de usuario) |
| `/login`, `/registro` | Inicio de sesión y registro | Público |
| `/checkout` | Datos del cliente + pago simulado | Usuario |
| `/compra/exitosa/:id` | Comprobante de la reserva | Usuario |
| `/compra/fallida` | Pago rechazado | Usuario |
| `/mis-reservas` | Historial de órdenes | Usuario |
| `/admin` | Panel con estadísticas | Admin |
| `/admin/productos`, `/admin/categorias`, `/admin/usuarios`, `/admin/ordenes` | Mantenedores (CRUD) | Admin |
| `*` | Página 404 | Público |

## 7. API consumida (Spring Boot)

| Recurso | Endpoints | Archivo |
|---|---|---|
| Auth | `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `GET /auth/me` | `services/auth.ts`, `services/http.ts` |
| Salones | `GET /productos` (`?categoriaId=`), `GET /productos/:id`, `POST`, `PUT /:id`, `PATCH /:id`, `DELETE /:id` | `services/productos.ts` |
| Categorías | `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` | `services/categorias.ts` |
| Usuarios (admin) | `GET`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` | `services/usuarios.ts` |
| Órdenes | `POST /ordenes`, `GET /ordenes/mias`, `GET /ordenes/:id`, `GET /ordenes` (admin), `PATCH /ordenes/:id/estado`, `DELETE /ordenes/:id` | `services/ordenes.ts` |

Todos los services usan `peticion()` de `services/http.ts`: agrega el token, renueva si hay 401,
y convierte los errores del backend (`{status, message, errors}`) en `ErrorApi` con el mensaje listo
para mostrar (ej. 409 "Ya existe un usuario con ese correo.").

## 8. Pruebas unitarias (Jasmine + Karma)

**152 pruebas, 0 fallas.** Cobertura: statements 91,68 % · branches 84,08 % · functions 90,95 % · lines 94,8 %.

| Tipo de prueba | Ejemplos |
|---|---|
| Renderizado correcto / listas | `ListaSalones.spec`, `TarjetaSalon.spec`, `AppRouter.spec` (incluye el `<video>`) |
| Renderizado condicional | `MensajeError.spec`, `FormularioCheckout.spec` (tarjeta vs transferencia) |
| Props / eventos | `Boton.spec`, `TarjetaSalon.spec`, `FiltroCategorias.spec`, `FormularioProducto.spec` |
| Estado | `FormularioLogin.spec`, `Carrusel.spec`, `carritoReducer.spec`, `Navbar.spec` |
| Mocks de la API | `services/*.spec` (spyOn de `fetch`), `jasmine.createSpy`, `spyOn(window, 'confirm')` |
| JWT | `http.spec` (header Bearer, renovación con `/auth/refresh`, una sola renovación concurrente, cierre de sesión) |
| Integración / navegación | `CarritoCheckout.spec`, `AuthPaginas.spec`, `AdminPaginas.spec`, `RutaProtegida.spec` |

Ayudantes en `tests/utilidades/`: `render.tsx` (montar, escribir, clic) y `api.ts` (API falsa en memoria
que imita las reglas del backend: JWT, ids numéricos, total y pago en el servidor, 409, 204).

## 9. Glosario aplicado (dónde se usa cada concepto)

| Concepto | Archivo |
|---|---|
| Componente + props + callback (el hijo avisa, el padre decide) | `components/productos/TarjetaSalon.tsx` |
| `useState` + input controlado | `components/auth/FormularioLogin.tsx` |
| `useEffect` + cargando / error / datos | `hooks/useProductos.ts` |
| `useReducer` (agregar, quitar, vaciar) | `context/carritoReducer.ts`, `context/CarritoProvider.tsx` |
| `useContext` (usuario logueado) | `context/AuthContext.ts`, `hooks/useAuth.ts` |
| `useMemo` | `pages/tienda/Catalogo.tsx` (filtros), `context/CarritoProvider.tsx` (total) |
| `useCallback` | `context/AuthProvider.tsx`, `pages/admin/AdminProductos.tsx` |
| `useRef` | `context/ToastProvider.tsx` (contador de ids) |
| Hook personalizado | `hooks/useProductos.ts`, `hooks/useAgregarAlCarrito.ts` |
| Renderizado condicional / return temprano | `components/ui/MensajeError.tsx`, `pages/tienda/Carrito.tsx` |
| Fragment `<>...</>` | `components/ui/Modal.tsx` |
| `key` en listas | `components/productos/ListaSalones.tsx` |
| Inmutabilidad (spread, map, filter) | `context/carritoReducer.ts` |
| `interface`, `type`, `Omit`, `Partial`, unión `\|` | `types/*.ts`, `services/productos.ts` (PATCH con `Partial`) |
| `import type` | en todo el proyecto (lo exige `verbatimModuleSyntax`) |
| `async` / `await` / `try` / `catch` / `finally` | `hooks/useProductos.ts`, `pages/tienda/Checkout.tsx` |
| `Promise.all` | `pages/admin/Dashboard.tsx` |
| `fetch`, `res.ok`, `JSON.stringify` | `services/http.ts`, `services/*.ts` |
| GET / POST / PUT / PATCH / DELETE | `services/productos.ts` |
| React Router: `Routes`, `Route`, `Outlet`, `NavLink`, `useParams`, `useNavigate`, `useSearchParams`, `Navigate` | `routes/AppRouter.tsx`, `components/layout/*`, `pages/tienda/DetalleSalon.tsx`, `pages/tienda/Catalogo.tsx`, `routes/RutaProtegida.tsx` |
| Variables de entorno de Vite (`import.meta.env`) | `services/http.ts`, `.env.example` |

## 10. Notas de seguridad

- Las contraseñas solo viajan dentro de la petición; el backend guarda un hash **BCrypt** y nunca lo devuelve.
- Los permisos reales los aplica el backend (Spring Security por rol). `RutaProtegida` solo mejora la experiencia.
- Los tokens se guardan en `localStorage` para que la sesión sobreviva a F5 (riesgo ante XSS: en producción
  real se usarían cookies `HttpOnly` y HTTPS).
- Todo lo que empieza con `VITE_` queda público dentro del JavaScript: ahí solo va la URL de la API.
- Las órdenes guardan únicamente los últimos 4 dígitos de la tarjeta; el CVV nunca se almacena.
- Las fotos de los salones vienen de `picsum.photos` (requieren internet).
