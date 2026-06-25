// ============================================================
// public/js/utils.js - Shared Utility Functions
// Used by all pages for auth, API calls, toasts, and guards
// ============================================================

// ─── Auth Helpers ─────────────────────────────────────────────

/** Get stored auth token */
function getToken() {
  return localStorage.getItem('gs_token');
}

/** Get stored user object */
function getUser() {
  const u = localStorage.getItem('gs_user');
  return u ? JSON.parse(u) : null;
}

/** Logout: clear storage and redirect */
function logout() {
  localStorage.removeItem('gs_token');
  localStorage.removeItem('gs_user');
  location.href = '/login';
}

/**
 * Guard: ensure user is authenticated as customer.
 * Redirects to /login if not logged in, or to /admin if admin.
 * Returns user object if valid.
 */
function requireCustomer() {
  const user = getUser();
  const token = getToken();
  if (!user || !token) { location.href = '/login'; return null; }
  if (user.role === 'admin') { location.href = '/admin'; return null; }
  return user;
}

/**
 * Guard: ensure user is authenticated as admin.
 * Redirects to /login if not logged in, or to /shop if customer.
 * Returns user object if valid.
 */
function requireAdmin() {
  const user = getUser();
  const token = getToken();
  if (!user || !token) { location.href = '/login'; return null; }
  if (user.role !== 'admin') { location.href = '/shop'; return null; }
  return user;
}

// ─── API Helper ────────────────────────────────────────────────

/**
 * Wrapper around fetch with JWT auth header and JSON parsing.
 * Throws an Error with server message on non-2xx responses.
 */
async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  const data = await res.json();

  if (!res.ok || !data.success) {
    // If 401/403, token likely expired → logout
    if (res.status === 401 || res.status === 403) {
      logout();
    }
    throw new Error(data.message || `Request failed: ${res.status}`);
  }
  return data;
}

// ─── Toast Notifications ───────────────────────────────────────

/**
 * Show a toast notification.
 * @param {string} message - Text to display
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {number} duration - Auto-dismiss in ms (default 3500)
 */
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;

  container.appendChild(toast);

  // Auto dismiss
  setTimeout(() => {
    toast.style.animation = 'none';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100px)';
    toast.style.transition = 'all .3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);

  // Click to dismiss
  toast.addEventListener('click', () => toast.remove());
}

// ─── Cart Count ────────────────────────────────────────────────

/** Load and update the cart count badge in the navbar */
async function loadCartCount() {
  const el = document.getElementById('cartCount');
  if (!el) return;
  try {
    const data = await apiFetch('/api/cart');
    el.textContent = data.count;
    el.style.display = data.count > 0 ? 'flex' : 'none';
  } catch {
    el.style.display = 'none';
  }
}

// ─── Format Helpers ────────────────────────────────────────────

/** Format price in Indian Rupee format */
function formatPrice(amount) {
  return `₹${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Format date to readable string */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
