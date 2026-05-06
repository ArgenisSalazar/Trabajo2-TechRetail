/**
 * TechRetail — Backend API
 * Desarrollo de Soluciones en la Nube | TECSUP 2025
 * Autor: Argenis Salazar Sihuay
 *
 * Endpoints:
 *   GET  /health         → Health check completo (DB + Redis)
 *   GET  /metrics        → Métricas de la aplicación
 *   GET  /products       → Lista de productos (con Redis cache)
 *   GET  /products/:id   → Producto por ID
 *   POST /orders         → Crear una orden
 *   GET  /orders         → Listar órdenes
 */

const express = require('express');
const mysql2 = require('mysql2/promise');
const { createClient } = require('redis');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('combined'));

// ── Leer Docker Secret ─────────────────────────────────────
function readSecret(name) {
  try {
    return fs.readFileSync(`/run/secrets/${name}`, 'utf8').trim();
  } catch {
    return process.env.DB_PASSWORD || 'TechRetail2025!';
  }
}

// ── Conexión MySQL ─────────────────────────────────────────
let dbPool = null;
async function getDB() {
  if (!dbPool) {
    dbPool = mysql2.createPool({
      host: process.env.DB_HOST || 'database',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'techretail',
      password: readSecret('db_password'),
      database: process.env.DB_NAME || 'techretail_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return dbPool;
}

// ── Conexión Redis ─────────────────────────────────────────
let redisClient = null;
async function getRedis() {
  if (!redisClient) {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'cache',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });
    redisClient.on('error', (err) => console.error('Redis error:', err));
    await redisClient.connect();
  }
  return redisClient;
}

// ── Métricas en memoria ────────────────────────────────────
const metrics = {
  requests: 0,
  cache_hits: 0,
  cache_misses: 0,
  db_queries: 0,
  errors: 0,
  started_at: new Date().toISOString(),
  hostname: os.hostname(),
};

// Middleware de conteo
app.use((req, res, next) => {
  metrics.requests++;
  next();
});

// ── GET /health ────────────────────────────────────────────
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    hostname: os.hostname(),
    replicas: process.env.HOSTNAME || os.hostname(),
    database: 'unknown',
    redis: 'unknown',
  };

  try {
    const db = await getDB();
    await db.query('SELECT 1');
    health.database = 'ok';
  } catch (e) {
    health.database = 'error';
    health.status = 'degraded';
  }

  try {
    const redis = await getRedis();
    await redis.ping();
    health.redis = 'ok';
  } catch (e) {
    health.redis = 'error';
    health.status = 'degraded';
  }

  const code = health.status === 'healthy' ? 200 : 503;
  res.status(code).json(health);
});

// ── GET /metrics ───────────────────────────────────────────
app.get('/metrics', (req, res) => {
  res.json({ ...metrics, timestamp: new Date().toISOString() });
});

// ── GET /products ──────────────────────────────────────────
app.get('/products', async (req, res) => {
  const CACHE_KEY = 'techretail:products';
  const TTL = parseInt(process.env.REDIS_TTL || '300');

  try {
    // Intentar desde cache
    const redis = await getRedis();
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      metrics.cache_hits++;
      return res.json({ products: JSON.parse(cached), source: 'cache' });
    }
    metrics.cache_misses++;

    // Desde base de datos
    const db = await getDB();
    metrics.db_queries++;
    const [rows] = await db.query(
      'SELECT * FROM products WHERE activo = 1 ORDER BY destacado DESC, id ASC LIMIT 50'
    );

    // Guardar en cache
    await redis.setEx(CACHE_KEY, TTL, JSON.stringify(rows));

    res.json({ products: rows, source: 'database' });
  } catch (e) {
    metrics.errors++;
    console.error('Error en /products:', e.message);
    // Fallback: retornar lista vacía con mensaje amigable
    res.status(500).json({ products: [], error: 'Base de datos no disponible', source: 'none' });
  }
});

// ── GET /products/:id ──────────────────────────────────────
app.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  const CACHE_KEY = `techretail:product:${id}`;

  try {
    const redis = await getRedis();
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      metrics.cache_hits++;
      return res.json(JSON.parse(cached));
    }

    const db = await getDB();
    metrics.db_queries++;
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    await redis.setEx(CACHE_KEY, 300, JSON.stringify(rows[0]));
    res.json(rows[0]);
  } catch (e) {
    metrics.errors++;
    res.status(500).json({ error: 'Error interno' });
  }
});

// ── POST /orders ───────────────────────────────────────────
app.post('/orders', async (req, res) => {
  const { product_id, cantidad, cliente_email } = req.body;

  if (!product_id || !cantidad) {
    return res.status(400).json({ error: 'product_id y cantidad son requeridos' });
  }

  try {
    const db = await getDB();
    metrics.db_queries++;
    const [product] = await db.query('SELECT * FROM products WHERE id = ?', [product_id]);

    if (product.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const total = product[0].precio * cantidad;
    const [result] = await db.query(
      'INSERT INTO orders (product_id, cantidad, total, cliente_email, status) VALUES (?, ?, ?, ?, ?)',
      [product_id, cantidad, total, cliente_email || null, 'pending']
    );

    // Invalida cache de productos
    const redis = await getRedis();
    await redis.del('techretail:products');

    res.status(201).json({
      order_id: result.insertId,
      product: product[0].nombre,
      cantidad,
      total,
      status: 'pending',
    });
  } catch (e) {
    metrics.errors++;
    console.error('Error en POST /orders:', e.message);
    res.status(500).json({ error: 'Error al crear la orden' });
  }
});

// ── GET /orders ────────────────────────────────────────────
app.get('/orders', async (req, res) => {
  try {
    const db = await getDB();
    metrics.db_queries++;
    const [rows] = await db.query(
      `SELECT o.*, p.nombre as producto
       FROM orders o
       JOIN products p ON o.product_id = p.id
       ORDER BY o.created_at DESC
       LIMIT 100`
    );
    res.json({ orders: rows, total: rows.length });
  } catch (e) {
    metrics.errors++;
    res.status(500).json({ orders: [], error: 'Error al obtener órdenes' });
  }
});

// ── Iniciar servidor ───────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`TechRetail API escuchando en puerto ${PORT}`);
  console.log(`Hostname: ${os.hostname()}`);
  console.log(`DB: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
  console.log(`Redis: ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`);
});
