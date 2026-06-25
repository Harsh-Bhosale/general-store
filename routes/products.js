// ============================================================
// routes/products.js - Product CRUD Routes
// ============================================================

const express  = require('express');
const router   = express.Router();
const db       = require('../database/db');
const { verifyToken, adminOnly } = require('../middleware/auth');

// ─── GET /api/products - List all products (public) ──────────
router.get('/', (req, res) => {
  const { category, search, sort } = req.query;
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'all') {
    query += ' AND category = ?';
    params.push(category);
  }
  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  // Sorting
  switch (sort) {
    case 'price_asc':  query += ' ORDER BY price ASC';  break;
    case 'price_desc': query += ' ORDER BY price DESC'; break;
    case 'name':       query += ' ORDER BY name ASC';   break;
    default:           query += ' ORDER BY created_at DESC';
  }

  const products = db.prepare(query).all(...params);
  res.json({ success: true, products });
});

// ─── GET /api/products/categories - Get distinct categories ──
router.get('/categories', (req, res) => {
  const categories = db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all();
  res.json({ success: true, categories: categories.map(c => c.category) });
});

// ─── GET /api/products/:id - Single product ───────────────────
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
});

// ─── POST /api/products - Create product (admin only) ─────────
router.post('/', verifyToken, adminOnly, (req, res) => {
  const { name, category, price, stock, description, image_url } = req.body;

  if (!name || !category || price === undefined || stock === undefined) {
    return res.status(400).json({ success: false, message: 'Name, category, price, and stock are required' });
  }

  const stmt = db.prepare(`
    INSERT INTO products (name, category, price, stock, description, image_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    name.trim(), category.trim(),
    parseFloat(price), parseInt(stock),
    description || '', image_url || '/images/default-product.png'
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: 'Product created', product });
});

// ─── PUT /api/products/:id - Update product (admin only) ──────
router.put('/:id', verifyToken, adminOnly, (req, res) => {
  const { name, category, price, stock, description, image_url } = req.body;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

  db.prepare(`
    UPDATE products
    SET name = ?, category = ?, price = ?, stock = ?, description = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    name ?? existing.name,
    category ?? existing.category,
    price !== undefined ? parseFloat(price) : existing.price,
    stock !== undefined ? parseInt(stock) : existing.stock,
    description ?? existing.description,
    image_url ?? existing.image_url,
    req.params.id
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json({ success: true, message: 'Product updated', product });
});

// ─── DELETE /api/products/:id - Delete product (admin only) ───
router.delete('/:id', verifyToken, adminOnly, (req, res) => {
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Product deleted' });
});

module.exports = router;
