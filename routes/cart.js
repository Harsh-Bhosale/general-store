// ============================================================
// routes/cart.js - Shopping Cart Routes
// ============================================================

const express  = require('express');
const router   = express.Router();
const db       = require('../database/db');
const { verifyToken, customerOnly } = require('../middleware/auth');

// All cart routes require authentication (customer)
router.use(verifyToken);

// ─── GET /api/cart - Get user's cart ─────────────────────────
router.get('/', (req, res) => {
  const items = db.prepare(`
    SELECT
      ci.id       AS cart_item_id,
      ci.quantity,
      p.id        AS product_id,
      p.name,
      p.category,
      p.price,
      p.stock,
      p.image_url,
      p.description
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY ci.added_at DESC
  `).all(req.user.id);

  const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  res.json({ success: true, items, total: parseFloat(total.toFixed(2)), count: items.length });
});

// ─── POST /api/cart - Add item to cart ───────────────────────
router.post('/', (req, res) => {
  const { product_id, quantity = 1 } = req.body;

  if (!product_id) {
    return res.status(400).json({ success: false, message: 'Product ID is required' });
  }

  // Check product exists and has stock
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  if (product.stock === 0) return res.status(400).json({ success: false, message: 'Product is out of stock' });

  // Check if already in cart → increment
  const existing = db.prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?').get(req.user.id, product_id);

  if (existing) {
    const newQty = Math.min(existing.quantity + parseInt(quantity), product.stock);
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
  } else {
    const qty = Math.min(parseInt(quantity), product.stock);
    db.prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)').run(req.user.id, product_id, qty);
  }

  // Return updated cart count
  const count = db.prepare('SELECT COUNT(*) as cnt FROM cart_items WHERE user_id = ?').get(req.user.id).cnt;
  res.json({ success: true, message: 'Item added to cart', cartCount: count });
});

// ─── PUT /api/cart/:id - Update quantity ─────────────────────
router.put('/:id', (req, res) => {
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
  }

  const item = db.prepare('SELECT ci.*, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?').get(req.params.id, req.user.id);
  if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

  const newQty = Math.min(parseInt(quantity), item.stock);
  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, req.params.id);

  res.json({ success: true, message: 'Quantity updated', quantity: newQty });
});

// ─── DELETE /api/cart/:id - Remove item from cart ────────────
router.delete('/:id', (req, res) => {
  const item = db.prepare('SELECT id FROM cart_items WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

  db.prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Item removed from cart' });
});

// ─── DELETE /api/cart - Clear entire cart ────────────────────
router.delete('/', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = router;
