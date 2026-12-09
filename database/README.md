# Base de datos — PulsoFest

Motor: **MySQL 8.4** en Docker.

| Entorno | Cómo se levanta | Dónde queda |
|---------|-----------------|-------------|
| Desarrollo | `cd backend && docker compose up -d` | `localhost:3307` (solo tu PC), BD `pulsofest`, usuario `pulsofest` / `pulsofest123` |
| Producción (AWS) | `docker-compose.prod.yml` en la EC2 | Red interna de Docker, sin puertos publicados |

## ¿Quién crea las tablas?

Spring Boot (Hibernate con `ddl-auto: update`) crea las 5 tablas al iniciar la API, y
`DataSeeder.java` inserta los datos iniciales (2 usuarios, 5 categorías, 10 salones) solo si
están vacías. **No hace falta ejecutar `schema.sql`**: queda como documentación del modelo.

## Modelo

```
usuarios 1 ──── N ordenes 1 ──── N orden_items
categorias 1 ── N productos            (orden_items.producto_id guarda el id sin FK)
```

## Ver los datos

Con **MySQL Workbench**: host `127.0.0.1`, puerto `3307`, usuario `pulsofest`, clave `pulsofest123`.

Por consola:

```bash
docker exec -it pulsofest-mysql mysql -upulsofest -ppulsofest123 pulsofest
SHOW TABLES;
SELECT id, nombre, email, rol, LEFT(password, 7) AS hash FROM usuarios;   -- se ve "$2a$10$" (BCrypt)
SELECT codigo, total, metodo_pago, ultimos4, estado FROM ordenes;
```

En la EC2 (producción):

```bash
docker exec -it pulsofest-prod-mysql-1 mysql -upulsofest -p pulsofest
```
