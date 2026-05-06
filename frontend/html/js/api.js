/* ============================================================
   TechRetail — API Client
   Centraliza todas las llamadas al backend Node.js
   ============================================================ */

const API_BASE = '/api';

const Api = {

  async getProducts() {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error('Error al obtener productos');
      const data = await res.json();
      return data.products || [];
    } catch (e) {
      console.error('API.getProducts:', e);
      return [];
    }
  },

  async getProduct(id) {
    try {
      const res = await fetch(`${API_BASE}/products/${id}`);
      if (!res.ok) throw new Error('Producto no encontrado');
      return await res.json();
    } catch (e) {
      console.error('API.getProduct:', e);
      return null;
    }
  },

  async createOrder(productId, cantidad, clienteEmail) {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, cantidad, cliente_email: clienteEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al crear orden');
      return { ok: true, data };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },

  async getOrders() {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      if (!res.ok) throw new Error('Error al obtener órdenes');
      const data = await res.json();
      return data.orders || [];
    } catch (e) {
      console.error('API.getOrders:', e);
      return [];
    }
  },

  async getHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return await res.json();
    } catch (e) {
      return { status: 'error', database: 'error', redis: 'error' };
    }
  },

  async getMetrics() {
    try {
      const res = await fetch(`${API_BASE}/metrics`);
      return await res.json();
    } catch (e) {
      return null;
    }
  }
};

/* ── Utilidades de UI ── */
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function categoryEmoji(cat) {
  const map = {
    'laptops': '💻', 'laptop': '💻',
    'smartphones': '📱', 'smartphone': '📱', 'celular': '📱',
    'audio': '🎧', 'auriculares': '🎧',
    'tablets': '📱', 'tablet': '📱',
    'monitores': '🖥️', 'monitor': '🖥️',
    'perifericos': '⌨️', 'periferico': '⌨️', 'teclado': '⌨️',
    'camaras': '📷', 'camara': '📷',
    'videojuegos': '🎮', 'gaming': '🎮',
    'almacenamiento': '💾',
    'redes': '📡',
  };
  if (!cat) return '📦';
  const key = cat.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return Object.entries(map).find(([k]) => key.includes(k))?.[1] || '📦';
}

function formatPrice(price) {
  return `S/ ${parseFloat(price).toFixed(2)}`;
}

function updateCartBadge() {
  const cart = Cart.getItems();
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'inline' : 'none';
  });
}
