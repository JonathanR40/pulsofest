# Guía de despliegue de PulsoFest en AWS (Learner Lab)

Adaptación de la guía del curso (PokéStore) al proyecto **PulsoFest**.

## Qué se despliega

| Pieza | Dónde corre | Cómo llega ahí |
|-------|-------------|----------------|
| Frontend (React + Vite) | Amazon S3, hosting de sitio estático | `npm run build` en el PC y se sube el contenido de `dist/` |
| Backend (Spring Boot) | EC2 t3.small, contenedor `api` | `git clone` + `docker build` + `docker compose up` en la EC2 |
| Base de datos (MySQL 8.4) | Misma EC2, contenedor `mysql` | Mismo compose; los datos quedan en el volumen `mysql_data` |

```
Navegador ──(HTML/JS)──> S3  (http://BUCKET.s3-website-us-east-1.amazonaws.com)
    │
    └──(fetch + JWT)──> EC2 :80 ──> contenedor api :8080 ──(red interna Docker)──> contenedor mysql :3306
```

**Orden:** primero backend + BD (el front necesita la IP del backend al compilarse), después el front.

Lugares donde se trabaja: **Tu PC** (terminal de IntelliJ/VS Code), **Consola de AWS** (Learner Lab → Start Lab → AWS) y **la EC2** (por `ssh`).

---

## Fase 0 · Requisitos

- [ ] El proyecto corre en local: `cd backend && docker compose up -d`, backend con IntelliJ o `mvn spring-boot:run`, front con `npm run dev`.
- [ ] Docker Desktop, Git, cuenta de GitHub y Node.js 20+.
- [ ] Curso de AWS Academy aceptado y módulo de *Cumplimiento y seguridad* aprobado (sin eso el lab no abre).

## Fase 1 · Probar "producción" en tu PC con Docker

Si funciona en tu PC con `docker-compose.prod.yml`, funciona igual en la EC2.

1. Abre Docker Desktop. En la terminal, dentro de `backend/`:

   ```powershell
   Copy-Item .env.prod.example .env.prod
   notepad .env.prod
   ```

   Para la prueba local: `DB_PASSWORD` y `MYSQL_ROOT_PASSWORD` distintas, `JWT_SECRET` de 32+ caracteres
   (ej. `prueba-local-clave-secreta-de-48-caracteres-1234`), `CORS_ORIGINS=http://localhost:5173`,
   `ADMIN_PASSWORD` y `DEMO_USER_PASSWORD` nuevas (8+ caracteres; anota la del admin).

2. Levanta MySQL + API:

   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
   docker compose -f docker-compose.prod.yml logs -f api     # espera "Started PulsofestApplication" y sal con Ctrl+C
   ```

   Abre http://localhost/api/productos → deben aparecer los 10 salones en JSON.
   (Tu MySQL de desarrollo en 3307 puede seguir encendido: no chocan. Si el puerto 80 está ocupado, cambia
   `"80:8080"` por `"8081:8080"` y usa http://localhost:8081.)

3. Conecta el front: detén el backend de IntelliJ, crea `frontend/.env` con `VITE_API_URL=http://localhost/api`,
   ejecuta `npm run dev` y entra con `admin@pulsofest.com` + tu `ADMIN_PASSWORD`. Haz una reserva de prueba.

4. Deja todo como estaba: `docker compose -f docker-compose.prod.yml down` y vuelve `frontend/.env` a
   `VITE_API_URL=http://localhost:8080/api` (o bórralo: ese es el valor por defecto).

## Fase 2 · Subir el proyecto a GitHub (sin secretos)

En la carpeta raíz `pulsofest/`:

```bash
git init
git add .
git status
```

En `git status` **no** pueden aparecer `.env`, `.env.prod`, `.env.production`, `*.pem`, `target/`, `node_modules/`, `dist/` ni `.idea/`
(los `.gitignore` ya los excluyen). Luego:

```bash
git commit -m "PulsoFest: backend Spring Boot + frontend React + Docker + AWS"
git branch -M main
git remote add origin https://github.com/USUARIO/pulsofest.git
git push -u origin main
```

Links para la entrega: `https://github.com/USUARIO/pulsofest/tree/main/backend` y `.../tree/main/frontend`.

> Si se sube un secreto por error, borrarlo en otro commit no basta (queda en el historial): cámbialo de inmediato.

## Fase 3 · Iniciar el Learner Lab

1. AWS Academy → Módulos → *Laboratorio de aprendizaje* → **Start Lab** → espera el círculo verde → **AWS**.
2. Región arriba a la derecha: **N. Virginia (us-east-1)**.
3. En el lab: **AWS Details → Download PEM** (`labsuser.pem`).
4. Windows (PowerShell, en la carpeta del archivo):

   ```powershell
   icacls labsuser.pem /inheritance:r
   icacls labsuser.pem /grant:r "$($env:USERNAME):(R)"
   ```

   Mac/Linux: `chmod 400 labsuser.pem`.

> `labsuser.pem` y las credenciales de *AWS Details* nunca van a GitHub ni se comparten.

## Fase 4 · Crear la EC2 y su IP fija

**EC2 → Instancias → Lanzar instancias**

| Campo | Valor |
|-------|-------|
| Nombre | `pulsofest-api` |
| AMI | Amazon Linux 2023 |
| Tipo | `t3.small` (2 GB; la t3.micro no alcanza para Spring + MySQL) |
| Par de claves | `vockey` |
| Almacenamiento | 20 GiB gp3 |

Grupo de seguridad nuevo `pulsofest-sg`:

| Tipo | Puerto | Origen | Para qué |
|------|--------|--------|----------|
| SSH | 22 | Mi IP | Solo tú entras a la máquina |
| HTTP | 80 | 0.0.0.0/0 | El front y el navegador llegan a la API |

**No** abras 3306 (MySQL) ni 8080.

**IP elástica:** EC2 → *Direcciones IP elásticas* → *Asignar* → *Acciones → Asociar* con `pulsofest-api`. Anótala: en la guía es `TU_ELASTIC_IP`.

## Fase 5 · Backend + base de datos en la EC2

**5.1 Nombre del bucket** (se necesita para CORS): único, minúsculas, ej. `pulsofest-jrodriguez-2026`.
La URL del front será `http://NOMBRE-BUCKET.s3-website-us-east-1.amazonaws.com`.

**5.2 Entrar:** `ssh -i labsuser.pem ec2-user@TU_ELASTIC_IP` (responde `yes` la primera vez).

**5.3 Instalar Docker, Git, Compose y swap:**

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user

sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

sudo dd if=/dev/zero of=/swapfile bs=128M count=16
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
```

Sal con `exit`, vuelve a entrar por SSH y verifica `docker compose version`.

**5.4 Código y secretos:**

```bash
git clone https://github.com/USUARIO/pulsofest.git
cd pulsofest/backend
cp .env.prod.example .env.prod
openssl rand -base64 48          # copia el resultado: es tu JWT_SECRET
nano .env.prod
```

Completa: `DB_PASSWORD` y `MYSQL_ROOT_PASSWORD` (largas y distintas), `JWT_SECRET` (el generado),
`CORS_ORIGINS` (URL del bucket sin `/` final), `ADMIN_PASSWORD` y `DEMO_USER_PASSWORD` (nuevas), `SWAGGER_ENABLED=false`.
Guarda (Ctrl+O, Enter, Ctrl+X) y protege el archivo:

```bash
chmod 600 .env.prod
```

**5.5 Compilar y levantar:**

```bash
docker build -t pulsofest-api .
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
docker compose -f docker-compose.prod.yml logs -f api     # "Started PulsofestApplication" → Ctrl+C
```

**5.6 Probar:** `curl http://localhost/api/productos` en la EC2 y `http://TU_ELASTIC_IP/api/productos` en tu navegador → 10 salones.

**5.7 Revisar la BD:**

```bash
docker compose -f docker-compose.prod.yml exec mysql mysql -u pulsofest -p pulsofest -e "SHOW TABLES;"
```

Debe listar: `categorias`, `orden_items`, `ordenes`, `productos`, `usuarios`.

Respaldo opcional:

```bash
docker compose -f docker-compose.prod.yml exec mysql sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" pulsofest' > respaldo.sql
```

Los datos sobreviven a reinicios y a `down`, pero **no** a `down -v` ni a terminar la instancia.

## Fase 6 · Frontend en S3

**6.1 Compilar con la IP del backend** (en tu PC, dentro de `frontend/`):

```bash
cp .env.production.example .env.production     # Windows: Copy-Item
# editar:  VITE_API_URL=http://TU_ELASTIC_IP/api
npm install
npm run build
```

Se sube el **contenido** de `dist/` (`index.html`, `assets/`, `img/`, `video/`, `favicon`...).
`VITE_API_URL` queda grabada en el JavaScript: si cambia la IP, se recompila y se vuelve a subir.

**6.2 Crear el bucket:** S3 → Crear bucket → región us-east-1, el nombre de 5.1, ACL deshabilitadas,
**desmarcar** "Bloquear todo el acceso público" (y confirmar el aviso).

**6.3 Hosting estático:** Propiedades → *Alojamiento de sitios web estáticos* → Habilitar →
documento de índice `index.html` y **documento de error `index.html`** (así React Router funciona al recargar en `/carrito`).

**6.4 Política de solo lectura:** Permisos → Política del bucket:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LecturaPublica",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::NOMBRE-BUCKET/*"
    }
  ]
}
```

Nunca `s3:PutObject` ni `s3:*` con `"Principal": "*"`.

**6.5 Subir:** Objetos → Cargar → arrastra el **contenido** de `dist/` (no la carpeta).

**6.6 Abrir:** el *Punto de enlace del sitio web* debe ser idéntico al `CORS_ORIGINS` de `.env.prod`.
Anótalo en `URL_PROYECTO.txt`.

## Fase 7 · Prueba de punta a punta

- [ ] La portada muestra temáticas, destacados y el video promocional.
- [ ] Registrar un usuario nuevo funciona.
- [ ] Con un usuario: agregar al carrito, pagar con `4111 1111 1111 1111` y ver la reserva en *Mis reservas*.
- [ ] Pagar con `4000 0000 0010 0000` muestra "No se pudo realizar el pago" y la orden queda *rechazada*.
- [ ] Con el admin: crear/editar/eliminar una categoría, un salón y un usuario; cambiar el estado de una orden.
- [ ] Recargar (F5) en `/carrito` no da error y la sesión se mantiene.
- [ ] En F12 no hay errores de CORS.

Pruebas de seguridad (deben **fallar**):

- [ ] `http://TU_ELASTIC_IP/api/usuarios` sin sesión → **401**.
- [ ] `http://TU_ELASTIC_IP/swagger-ui.html` → **404** (Swagger apagado).
- [ ] `Test-NetConnection TU_ELASTIC_IP -Port 3306` → `TcpTestSucceeded : False`.
- [ ] Login con `admin@pulsofest.com / admin123` (clave de desarrollo) **no** funciona.

## Día a día

- **Volver al lab:** Start Lab → la EC2 y los contenedores arrancan solos (`restart: unless-stopped`). Espera 1–2 min.
- **Actualizar backend:** `git push` en el PC; en la EC2: `cd pulsofest/backend && git pull && docker build -t pulsofest-api . && docker compose -f docker-compose.prod.yml --env-file .env.prod up -d`.
- **Actualizar front:** `npm run build`, borrar todos los objetos del bucket y subir de nuevo el contenido de `dist/`.
- **Cambiar un secreto o CORS:** editar `.env.prod` y repetir `up -d`.
- `ADMIN_PASSWORD` solo se usa la primera vez (BD vacía). Después, la clave se cambia desde el panel admin.

## Checklist de seguridad

| Área | Verificación |
|------|--------------|
| Secretos | `.env`, `.env.prod`, `.env.production`, `labsuser.pem` y credenciales fuera de GitHub |
| Secretos | `JWT_SECRET` generado con `openssl rand -base64 48`; contraseñas distintas entre sí; `chmod 600 .env.prod` |
| Red | SG: 22 solo "Mi IP", 80 abierto, nada más. MySQL sin `ports` en el compose de producción |
| Red | `CORS_ORIGINS` = URL exacta del bucket (nunca `*`); bucket solo `s3:GetObject` |
| App | `SWAGGER_ENABLED=false`; contenedor con usuario sin privilegios (`USER app`) |
| App | Contraseñas con BCrypt; órdenes guardan solo los últimos 4 dígitos (sin CVV) |
| App | Nada secreto en variables `VITE_` (quedan públicas en el JS) |

Pendientes conocidos (para comentar en la presentación): sin HTTPS (en producción real: CloudFront + certificado ACM),
sin límite de intentos de login, tokens en `localStorage` (riesgo ante XSS) y un solo servidor.

## Problemas comunes

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| "No se pudo conectar con el servidor" | Backend apagado, IP mal en `VITE_API_URL` o puerto 80 cerrado | Abrir `http://TU_ELASTIC_IP/api/productos`; si responde, revisar `.env.production`, recompilar y subir |
| Error de CORS en F12 | `CORS_ORIGINS` distinto a la URL del bucket | Copiar la URL exacta a `.env.prod` y `up -d` |
| S3 da 403 | Bloqueo público activo o política con otro nombre | Revisar Permisos del bucket |
| F5 en `/carrito` da 404 | Falta documento de error | Poner `index.html` como documento de error |
| "Falta JWT_SECRET en .env.prod" | Falta la variable o el `--env-file` | Revisar archivo y repetir el comando completo |
| El contenedor `api` se reinicia | Memoria o BD | `docker compose -f docker-compose.prod.yml logs api` y `free -h` |
| `permission denied` con docker | No se recargó el grupo | `exit` y volver a entrar |
| SSH *Connection timed out* | Cambió tu IP o el lab está apagado | Iniciar lab y actualizar la regla 22 con "Mi IP" |
| *UNPROTECTED PRIVATE KEY FILE* | Permisos de `labsuser.pem` | Repetir `icacls` / `chmod 400` |
| *no space left on device* | Disco de 8 GB | Usar 20 GiB o `docker system prune` |

## Al terminar el curso

El Learner Lab se cierra el 30/12/2026. Antes: respaldo con `mysqldump` si se quiere, **Terminar** la EC2,
**Liberar** la IP elástica, **Vaciar** y **Eliminar** el bucket.
