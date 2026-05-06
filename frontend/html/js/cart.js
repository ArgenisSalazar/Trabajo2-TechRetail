/* ============================================================
   TechRetail — Carrito de Compras (sessionStorage)
   ============================================================ */

const Cart = {
  KEY: 'techretail_cart',

  getItems() {
    try {
      return JSON.parse(sessionStorage.getItem(this.KEY) || '[]');
    } catch { return []; }
  },

  save(items) {
    sessionStorage.setItem(this.KEY, JSON.stringify(items));
    updateCartBadge();
  },

  addItem(product, qty = 1) {
    const items = this.getItems();
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        categoria: product.categoria,
        qty
      });
    }
    this.save(items);
    showToast(`✓ ${product.nombre} agregado al carrito`);
  },

  removeItem(productId) {
    const items = this.getItems().filter(i => i.id !== productId);
    this.save(items);
  },

  updateQty(productId, qty) {
    const items = this.getItems();
    const item = items.find(i => i.id === productId);
    if (item) {
      if (qty <= 0) {
        this.removeItem(productId);
        return;
      }
      item.qty = qty;
      this.save(items);
    }
  },

  clear() {
    sessionStorage.removeItem(this.KEY);
    updateCartBadge();
  },

  getTotal() {
    return this.getItems().reduce((sum, i) => sum + i.precio * i.qty, 0);
  },

  getCount() {
    return this.getItems().reduce((sum, i) => sum + i.qty, 0);
  }
};
