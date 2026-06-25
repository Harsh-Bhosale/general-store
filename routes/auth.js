// ============================================================
// routes/auth.js - Registration & Login Routes
// ============================================================

const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../database/db');
const { JWT_SECRET } = require('../middleware/auth');

// ─── POST /api/auth/register ─────────────────────────────────
router.post('/register', (req, res) => {
  const { name, email, password, role, phone } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  // Only allow 'customer' or 'admin' roles; default to customer
  const userRole = (role === 'admin') ? 'admin' : 'customer';

  // Check if email already exists
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email is already registered' });
  }

  // Hash password & insert
  const hashed = bcrypt.hashSync(password, 10);
  const stmt = db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(name.trim(), email.toLowerCase(), hashed, userRole, phone || null);

  // Create token
  const token = jwt.sign(
    { id: result.lastInsertRowid, name: name.trim(), email: email.toLowerCase(), role: userRole },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token,
    user: { id: result.lastInsertRowid, name: name.trim(), email: email.toLowerCase(), role: userRole }
  });
});

// ─── POST /api/auth/login ─────────────────────────────────────
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const match = bcrypt.compareSync(password, user.password);
  if (!match) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    message: 'Login successful',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// ─── GET /api/auth/me ─────────────────────────────────────────
const { verifyToken } = require('../middleware/auth');
router.get('/me', verifyToken, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, user });
});

module.exports = router;
