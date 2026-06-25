// ============================================================
// server.js - Main Express Application Entry Point
// ============================================================

require('dotenv').config();
const express = require('express');
const path    = require('path');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Serve view files
app.use('/views', express.static(path.join(__dirname, 'views')));

// ─── API Routes ───────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart',     require('./routes/cart'));
app.use('/api/orders',   require('./routes/orders'));

// ─── Page Routes ─────────────────────────────────────────────
// Landing page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Auth pages
app.get('/login',    (req, res) => res.sendFile(path.join(__dirname, 'views', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'views', 'register.html')));

// Customer pages
app.get('/shop',     (req, res) => res.sendFile(path.join(__dirname, 'views', 'customer', 'shop.html')));
app.get('/cart',     (req, res) => res.sendFile(path.join(__dirname, 'views', 'customer', 'cart.html')));
app.get('/checkout', (req, res) => res.sendFile(path.join(__dirname, 'views', 'customer', 'checkout.html')));
app.get('/orders',   (req, res) => res.sendFile(path.join(__dirname, 'views', 'customer', 'orders.html')));

// Admin pages
app.get('/admin',          (req, res) => res.sendFile(path.join(__dirname, 'views', 'admin', 'dashboard.html')));
app.get('/admin/products', (req, res) => res.sendFile(path.join(__dirname, 'views', 'admin', 'products.html')));
app.get('/admin/orders',   (req, res) => res.sendFile(path.join(__dirname, 'views', 'admin', 'orders.html')));

// 404 fallback
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', 'index.html'));
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   🛒  General Store - Server Started     ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║   URL:   http://localhost:${PORT}             ║`);
  console.log('║   Admin: admin@generalstore.com          ║');
  console.log('║   Pass:  admin123                        ║');
  console.log('╚══════════════════════════════════════════╝\n');
});
