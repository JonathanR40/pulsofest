-- ============================================================================
-- PulsoFest — Modelo de base de datos (MySQL 8.4)
--
-- IMPORTANTE: NO es obligatorio ejecutar este script.
-- Spring Boot (Hibernate, ddl-auto: update) crea estas mismas tablas al iniciar,
-- y DataSeeder.java carga los datos de ejemplo si están vacías.
-- Este archivo documenta el modelo y sirve para crear la BD a mano si se desea:
--   docker exec -i pulsofest-mysql mysql -upulsofest -ppulsofest123 pulsofest < schema.sql
-- ============================================================================

CREATE DATABASE IF NOT EXISTS pulsofest CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE pulsofest;

-- Usuarios de la tienda. La contraseña se guarda SOLO como hash BCrypt (60 caracteres).
CREATE TABLE IF NOT EXISTS usuarios (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    nombre      VARCHAR(80)  NOT NULL,
    email       VARCHAR(120) NOT NULL,
    password    VARCHAR(100) NOT NULL,              -- hash BCrypt, nunca texto plano
    rol         VARCHAR(20)  NOT NULL,              -- ADMIN | USUARIO
    telefono    VARCHAR(20)  NULL,
    creado_en   DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_usuarios_email UNIQUE (email)
);

-- Tipos de evento (mantenedor de categorías)
CREATE TABLE IF NOT EXISTS categorias (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    nombre       VARCHAR(40)  NOT NULL,
    descripcion  VARCHAR(150) NOT NULL,
    color        VARCHAR(7)   NOT NULL,             -- #RRGGBB
    icono        VARCHAR(40)  NOT NULL,             -- clase de Bootstrap Icons (bi-...)
    PRIMARY KEY (id),
    CONSTRAINT uk_categorias_nombre UNIQUE (nombre)
);

-- Salones (en la API se llaman "productos")
CREATE TABLE IF NOT EXISTS productos (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    nombre         VARCHAR(60)  NOT NULL,
    categoria_id   BIGINT       NOT NULL,
    descripcion    VARCHAR(250) NOT NULL,
    precio         INT          NOT NULL,           -- CLP por evento
    precio_oferta  INT          NULL,               -- NULL = sin oferta
    capacidad      INT          NOT NULL,           -- personas
    imagen         VARCHAR(500) NULL,
    destacado      BIT(1)       NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_productos_nombre UNIQUE (nombre),
    CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id)
);

-- Reservas (órdenes) con su pago simulado
CREATE TABLE IF NOT EXISTS ordenes (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    codigo            VARCHAR(20)  NOT NULL,        -- PF-XXXXXX
    usuario_id        BIGINT       NOT NULL,
    cliente_nombre    VARCHAR(80)  NOT NULL,
    cliente_email     VARCHAR(120) NOT NULL,
    cliente_telefono  VARCHAR(20)  NOT NULL,
    fecha_evento      DATE         NOT NULL,
    comentarios       VARCHAR(300) NULL,
    total             INT          NOT NULL,        -- calculado por el servidor
    metodo_pago       VARCHAR(20)  NOT NULL,        -- CREDITO | DEBITO | TRANSFERENCIA
    ultimos4          VARCHAR(4)   NULL,            -- solo 4 dígitos; el CVV nunca se guarda
    estado            VARCHAR(20)  NOT NULL,        -- PAGADA | RECHAZADA | CANCELADA
    motivo_rechazo    VARCHAR(200) NULL,
    fecha             DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_ordenes_codigo UNIQUE (codigo),
    CONSTRAINT fk_ordenes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

-- Detalle de cada reserva. Guarda una COPIA del nombre y precio del salón:
-- producto_id no tiene FK para que borrar un salón no borre el historial.
CREATE TABLE IF NOT EXISTS orden_items (
    id               BIGINT      NOT NULL AUTO_INCREMENT,
    orden_id         BIGINT      NOT NULL,
    producto_id      BIGINT      NOT NULL,
    nombre           VARCHAR(60) NOT NULL,
    precio_unitario  INT         NOT NULL,
    cantidad         INT         NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_orden_items_orden FOREIGN KEY (orden_id) REFERENCES ordenes (id) ON DELETE CASCADE
);
