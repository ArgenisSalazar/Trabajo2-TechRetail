/* ============================================================
   TechRetail — Autenticación (sessionStorage)
   ============================================================ */

const Auth = {
  KEY: 'techretail_user',

  login(nombre, email) {
    sessionStorage.setItem(this.KEY, JSON.stringify({ nombre, email }));
  },

  logout() {
    sessionStorage.removeItem(this.KEY);
    sessionStorage.removeItem('techretail_cart');
    window.location.href = 'login.html';
  },

  getUser() {
    try { return JSON.parse(sessionStorage.getItem(this.KEY)); } catch { return null; }
  },

  isLoggedIn() { return !!this.getUser(); },

  // Redirige a login si no está autenticado. Llama al inicio de cada página protegida.
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  // Actualiza el navbar según el estado de sesión
  renderNav() {
    const user = this.getUser();
    const navRight = document.querySelector('.nav-right');
    if (!navRight) return;
    if (user) {
      navRight.innerHTML = `
        <a href="cart.html">
          <button class="nav-cart-btn">🛒 Carrito <span class="cart-badge" style="display:none">0</span></button>
        </a>
        <div style="display:flex;align-items:center;gap:.5rem">
          <span style="color:#94a3b8;font-size:.85rem">Hola, <strong style="color:#fff">${user.nombre.split(' ')[0]}</strong></span>
          <button class="nav-user-btn" onclick="Auth.logout()">Salir</button>
        </div>`;
    } else {
      navRight.innerHTML = `
        <a href="cart.html">
          <button class="nav-cart-btn">🛒 Carrito <span class="cart-badge" style="display:none">0</span></button>
        </a>
        <a href="login.html"><button class="nav-user-btn">Ingresar</button></a>`;
    }
  }
};
