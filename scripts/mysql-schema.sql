-- ============================================================
-- LOGISTICA APP - MySQL Database Schema
-- Motor: MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS logistica_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE logistica_db;

-- ============================================================
-- Tabla: usuarios (autenticacion JWT)
-- ============================================================
CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,  -- bcrypt hash
  nombre     VARCHAR(100) NOT NULL,
  rol        ENUM('admin','operador') NOT NULL DEFAULT 'operador',
  activo     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: clientes
-- ============================================================
CREATE TABLE clientes (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  email     VARCHAR(150) NOT NULL UNIQUE,
  telefono  VARCHAR(30)  NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: tipos_producto
-- ============================================================
CREATE TABLE tipos_producto (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: bodegas (logistica terrestre)
-- ============================================================
CREATE TABLE bodegas (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  ciudad    VARCHAR(100) NOT NULL,
  capacidad INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: puertos (logistica maritima)
-- ============================================================
CREATE TABLE puertos (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  ubicacion VARCHAR(255) NOT NULL,
  pais      VARCHAR(100) NOT NULL,
  capacidad INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: envios_terrestres
-- Placa: formato ABC123 (3 letras + 3 digitos)
-- Numero guia: alfanumerico, 10 caracteres, unico
-- Descuento: 5% si cantidad > 10
-- ============================================================
CREATE TABLE envios_terrestres (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id       INT NOT NULL,
  tipo_producto_id INT NOT NULL,
  cantidad         INT NOT NULL CHECK (cantidad > 0),
  fecha_registro   DATE NOT NULL,
  fecha_entrega    DATE NOT NULL,
  bodega_id        INT NOT NULL,
  precio_envio     DECIMAL(15,2) NOT NULL CHECK (precio_envio > 0),
  placa            VARCHAR(6) NOT NULL,
  numero_guia      VARCHAR(10) NOT NULL UNIQUE,
  precio_normal    DECIMAL(15,2) NOT NULL,
  descuento        DECIMAL(15,2) NOT NULL DEFAULT 0,
  precio_final     DECIMAL(15,2) NOT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_envio_terr_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE RESTRICT,
  CONSTRAINT fk_envio_terr_producto
    FOREIGN KEY (tipo_producto_id) REFERENCES tipos_producto(id) ON DELETE RESTRICT,
  CONSTRAINT fk_envio_terr_bodega
    FOREIGN KEY (bodega_id) REFERENCES bodegas(id) ON DELETE RESTRICT,
  CONSTRAINT chk_placa_terrestre
    CHECK (placa REGEXP '^[A-Z]{3}[0-9]{3}$'),
  CONSTRAINT chk_guia_terrestre
    CHECK (numero_guia REGEXP '^[A-Za-z0-9]{10}$')
) ENGINE=InnoDB;

-- ============================================================
-- Tabla: envios_maritimos
-- Numero flota: formato ABC1234D (3 letras + 4 digitos + 1 letra)
-- Numero guia: alfanumerico, 10 caracteres, unico
-- Descuento: 3% si cantidad > 10
-- ============================================================
CREATE TABLE envios_maritimos (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id       INT NOT NULL,
  tipo_producto_id INT NOT NULL,
  cantidad         INT NOT NULL CHECK (cantidad > 0),
  fecha_registro   DATE NOT NULL,
  fecha_entrega    DATE NOT NULL,
  puerto_id        INT NOT NULL,
  precio_envio     DECIMAL(15,2) NOT NULL CHECK (precio_envio > 0),
  numero_flota     VARCHAR(8) NOT NULL,
  numero_guia      VARCHAR(10) NOT NULL UNIQUE,
  precio_normal    DECIMAL(15,2) NOT NULL,
  descuento        DECIMAL(15,2) NOT NULL DEFAULT 0,
  precio_final     DECIMAL(15,2) NOT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_envio_mar_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE RESTRICT,
  CONSTRAINT fk_envio_mar_producto
    FOREIGN KEY (tipo_producto_id) REFERENCES tipos_producto(id) ON DELETE RESTRICT,
  CONSTRAINT fk_envio_mar_puerto
    FOREIGN KEY (puerto_id) REFERENCES puertos(id) ON DELETE RESTRICT,
  CONSTRAINT chk_flota_maritima
    CHECK (numero_flota REGEXP '^[A-Z]{3}[0-9]{4}[A-Z]$'),
  CONSTRAINT chk_guia_maritima
    CHECK (numero_guia REGEXP '^[A-Za-z0-9]{10}$')
) ENGINE=InnoDB;

-- ============================================================
-- Indices para mejorar consultas de filtrado
-- ============================================================
CREATE INDEX idx_envio_terr_cliente   ON envios_terrestres(cliente_id);
CREATE INDEX idx_envio_terr_producto  ON envios_terrestres(tipo_producto_id);
CREATE INDEX idx_envio_terr_fecha     ON envios_terrestres(fecha_registro);
CREATE INDEX idx_envio_mar_cliente    ON envios_maritimos(cliente_id);
CREATE INDEX idx_envio_mar_producto   ON envios_maritimos(tipo_producto_id);
CREATE INDEX idx_envio_mar_fecha      ON envios_maritimos(fecha_registro);

-- ============================================================
-- Datos iniciales (seed)
-- ============================================================
INSERT INTO usuarios (username, password, nombre, rol) VALUES
  ('admin', '$2b$12$LJ3m4ks9H2o1r7EXAMPLE_HASH_REPLACE_WITH_REAL', 'Administrador', 'admin');

INSERT INTO clientes (nombre, email, telefono, direccion) VALUES
  ('Transportes del Valle S.A.', 'contacto@tvalle.com',   '601-555-0100', 'Calle 45 #12-30, Bogota'),
  ('Logistica Andina Ltda.',     'info@landina.co',       '604-555-0200', 'Carrera 7 #80-15, Medellin'),
  ('Comercial Pacifico SAS',     'ventas@cpacifico.com',  '602-555-0300', 'Av. 3N #25-60, Cali');

INSERT INTO tipos_producto (nombre, descripcion) VALUES
  ('Electronica', 'Equipos electronicos y componentes'),
  ('Alimentos',   'Productos alimenticios perecederos y no perecederos'),
  ('Textiles',    'Ropa, telas y materiales textiles'),
  ('Maquinaria',  'Maquinaria pesada e industrial');

INSERT INTO bodegas (nombre, direccion, ciudad, capacidad) VALUES
  ('Bodega Central Bogota',      'Zona Industrial, Lote 15',   'Bogota',       5000),
  ('Bodega Norte Barranquilla',  'Via 40 #72-100',             'Barranquilla', 3000),
  ('Bodega Sur Cali',            'Parque Industrial, Bod. 8',  'Cali',         4000);

INSERT INTO puertos (nombre, ubicacion, pais, capacidad) VALUES
  ('Puerto de Cartagena',     'Bahia de Cartagena', 'Colombia', 10000),
  ('Puerto de Buenaventura',  'Costa Pacifica',     'Colombia',  8000),
  ('Puerto de Santa Marta',   'Costa Caribe',       'Colombia',  6000);
