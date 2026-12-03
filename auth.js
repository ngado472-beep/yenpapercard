import express from 'express';
import { db } from '../db.js';
import { hashPassword, verifyPassword, setAuthCookie, clearAuthCookie } from '../auth.js';

const router = express.Router();

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.user.id);
  return res.json({ user: user || null });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ email và mật khẩu.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
  if (!user || !verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
  }
  setAuthCookie(res, user, req);
  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

router.post('/register', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Vui lòng nhập tên, email và mật khẩu từ 6 ký tự trở lên.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Email này đã được đăng ký.' });
  }
  const result = db.prepare(
    'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
  ).run(String(name).trim(), normalizedEmail, String(phone || '').trim(), hashPassword(String(password)), 'host');

  const newUser = db.prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?').get(result.lastInsertRowid);
  setAuthCookie(res, newUser, req);
  return res.status(201).json({ user: newUser });
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true });
});

export default router;
