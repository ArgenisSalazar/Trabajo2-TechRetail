-- ============================================================
--  TechRetail — Base de Datos Inicial
--  Desarrollo de Soluciones en la Nube | TECSUP 2025
-- ============================================================

USE techretail_db;

-- ── Tabla de productos ───────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  categoria   VARCHAR(50)    NOT NULL,
  nombre      VARCHAR(200)   NOT NULL,
  descripcion TEXT,
  precio      DECIMAL(10,2)  NOT NULL,
  precio_old  DECIMAL(10,2)  DEFAULT NULL,
  stock       INT            DEFAULT 0,
  emoji       VARCHAR(10)    DEFAULT '📦',
  activo      TINYINT(1)     DEFAULT 1,
  destacado   TINYINT(1)     DEFAULT 0,
  created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Tabla de órdenes ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  product_id      INT            NOT NULL,
  cantidad        INT            NOT NULL DEFAULT 1,
  total           DECIMAL(10,2)  NOT NULL,
  cliente_email   VARCHAR(200)   DEFAULT NULL,
  status          VARCHAR(20)    DEFAULT 'pending',
  created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Datos de ejemplo (catálogo TechRetail) ───────────────
INSERT INTO products (categoria, nombre, descripcion, precio, precio_old, stock, emoji, destacado) VALUES
('Laptops',      'Laptop Lenovo IdeaPad 5',      'AMD Ryzen 5 5500U, 8GB RAM, 512GB SSD, 15.6" FHD',       2899.00, 3499.00, 15, '💻', 1),
('Laptops',      'MacBook Air M2 13"',           'Apple M2, 8GB RAM, 256GB SSD, Liquid Retina 13.6"',       5999.00, NULL,    8,  '💻', 1),
('Laptops',      'HP Victus 15 Gaming',          'Intel i5-12500H, RTX 3050, 16GB RAM, 512GB SSD',          3299.00, 3799.00, 10, '💻', 0),
('Celulares',    'Samsung Galaxy A54 5G',        '6.4" Super AMOLED, 128GB, cámara 50MP, 5000mAh',          1299.00, 1599.00, 30, '📱', 1),
('Celulares',    'iPhone 15 128GB',              'A16 Bionic, Super Retina XDR 6.1", USB-C, 48MP',          3999.00, NULL,    12, '📱', 1),
('Celulares',    'Xiaomi Redmi Note 13 Pro',     '6.67" AMOLED, 200MP, 5100mAh, carga 67W',                  899.00,  1099.00, 25, '📱', 0),
('Accesorios',  'Auriculares Sony WH-1000XM5',  'ANC líder, 30h batería, Bluetooth 5.2, plegables',          899.00, 1199.00, 20, '🎧', 1),
('Accesorios',  'Monitor LG 27" 4K IPS',        'USB-C 96W, HDR400, sRGB 99%, 60Hz',                        1799.00, NULL,    7,  '🖥️', 1),
('Periféricos', 'Teclado Mecánico Keychron K8', 'TKL, switches Brown, RGB, Bluetooth + cable',                459.00,  599.00, 18, '⌨️', 0),
('Periféricos', 'Mouse Logitech MX Master 3S',  'Sensor 8000 DPI, silencioso, multidispositivo',              349.00,  429.00, 22, '🖱️', 0),
('Almacenam.',  'SSD Samsung 970 EVO 1TB',      'NVMe M.2, 3500MB/s lectura, 2300MB/s escritura',            379.00,  499.00, 35, '💾', 0),
('Almacenam.',  'Disco Externo WD 2TB',         'USB 3.0, portátil, compatible con Windows/Mac',              199.00,  249.00, 40, '💾', 0),
('Cámaras',     'GoPro HERO12 Black',           '5.3K video, estabilización HyperSmooth, sumergible 10m',    1599.00, NULL,   9,  '📷', 0),
('Redes',        'Router TP-Link AX3000',        'WiFi 6, velocidad 3000Mbps, cobertura 200m²',               349.00,  429.00, 14, '📡', 0),
('Smart Home',   'Smart TV Samsung 55" 4K',      'Crystal UHD, Tizen OS, HDR10+, HDMI 2.1',                  1999.00, 2499.00, 6,  '📺', 1);

-- ── Órdenes de ejemplo ───────────────────────────────────
INSERT INTO orders (product_id, cantidad, total, cliente_email, status) VALUES
(1, 1, 2899.00, 'juan.perez@email.com',   'completed'),
(4, 2, 2598.00, 'maria.garcia@email.com',  'completed'),
(7, 1,  899.00, 'carlos.mendez@email.com', 'pending'),
(2, 1, 5999.00, 'ana.flores@email.com',    'processing'),
(5, 1, 3999.00, 'luis.torres@email.com',   'completed');
