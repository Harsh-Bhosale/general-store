// ============================================================
// routes/orders.js - Order Routes
// ============================================================

const express  = require('express');
const router   = express.Router();
const db       = require('../database/db');
const { verifyToken, adminOnly, customerOnly } = require('../middleware/auth');

router.use(verifyToken);

// ─── POST /api/orders - Place a new order ────────────────────
router.post('/', (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ success: false, message: 'Only customers can place orders' });
  }

  const { delivery_name, delivery_phone, delivery_address, payment_method, notes } = req.body;

  if (!delivery_name || !delivery_phone || !delivery_address || !payment_method) {
    return res.status(400).json({ success: false, message: 'Delivery details and payment method are required' });
  }

  // Get cart items
  const cartItems = db.prepare(`
    SELECT ci.quantity, p.id AS product_id, p.name, p.price, p.stock
    FROM cart_items ci JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
  `).all(req.user.id);

  if (cartItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty' });
  }

  // Check stock availability
  for (const item of cartItems) {
    if (item.stock < item.quantity) {
      return res.status(400).json({ success: false, message: `Not enough stock for "${item.name}"` });
    }
  }

  // Calculate total
  const total = cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);

  // Insert order in a transaction
  const placeOrder = db.transaction(() => {
    // Create order
    const orderResult = db.prepare(`
      INSERT INTO orders (user_id, total, delivery_name, delivery_phone, delivery_address, payment_method, payment_status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id, parseFloat(total.toFixed(2)),
      delivery_name, delivery_phone, delivery_address,
      payment_method, payment_method === 'online' ? 'paid' : 'unpaid',
      notes || null
    );

    const orderId = orderResult.lastInsertRowid;

    // Insert order items & deduct stock
    for (const item of cartItems) {
      db.prepare(`
        INSERT INTO order_items (order_id, product_id, name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
      `).run(orderId, item.product_id, item.name, item.price, item.quantity);

      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(item.quantity, item.product_id);
    }

    // Clear cart
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);

    return orderId;
  });

  const orderId = placeOrder();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);

  res.status(201).json({ success: true, message: 'Order placed successfully', order });
});

// ─── GET /api/orders - Get orders ────────────────────────────
router.get('/', (req, res) => {
  let orders;
  if (req.user.role === 'admin') {
    // Admin gets all orders with customer info
    orders = db.prepare(`
      SELECT o.*, u.name AS customer_name, u.email AS customer_email
      FROM orders o JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `).all();
  } else {
    // Customer gets their own orders
    orders = db.prepare(`
      SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC
    `).all(req.user.id);
  }

  res.json({ success: true, orders });
});

// ─── GET /api/orders/:id - Get single order with items ────────
router.get('/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  // Customers can only see their own orders
  if (req.user.role === 'customer' && order.user_id !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
  const customer = db.prepare('SELECT id, name, email, phone FROM users WHERE id = ?').get(order.user_id);

  res.json({ success: true, order: { ...order, items, customer } });
});

// ─── PUT /api/orders/:id/status - Update order status (admin) ─
router.put('/:id/status', adminOnly, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, req.params.id);
  res.json({ success: true, message: 'Order status updated', status });
});

// ─── GET /api/orders/stats/summary - Admin dashboard stats ────
router.get('/stats/summary', adminOnly, (req, res) => {
  const totalOrders   = db.prepare('SELECT COUNT(*) as cnt FROM orders').get().cnt;
  const totalRevenue  = db.prepare("SELECT SUM(total) as sum FROM orders WHERE status != 'cancelled'").get().sum || 0;
  const totalProducts = db.prepare('SELECT COUNT(*) as cnt FROM products').get().cnt;
  const totalCustomers= db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'").get().cnt;
  const pendingOrders = db.prepare("SELECT COUNT(*) as cnt FROM orders WHERE status = 'pending'").get().cnt;
  const outOfStock    = db.prepare('SELECT COUNT(*) as cnt FROM products WHERE stock = 0').get().cnt;
  const recentOrders  = db.prepare(`
    SELECT o.id, o.total, o.status, o.created_at, u.name AS customer_name
    FROM orders o JOIN users u ON u.id = o.user_id
    ORDER BY o.created_at DESC LIMIT 5
  `).all();

  res.json({
    success: true,
    stats: { totalOrders, totalRevenue: parseFloat(totalRevenue.toFixed(2)), totalProducts, totalCustomers, pendingOrders, outOfStock },
    recentOrders
  });
});

module.exports = router;
