const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../db');

const router = express.Router();
const JWT_SECRET = 'aui-makeup-session-secret-key-2026';

function expectedPasswordFromName(fullName) {
  // Remove common title prefixes, then use the last token as last name.
  const withoutTitle = fullName
    .replace(/^dr\.?\s+/i, '')
    .replace(/^mr\.?\s+/i, '')
    .replace(/^mrs\.?\s+/i, '')
    .replace(/^ms\.?\s+/i, '')
    .trim();

  const parts = withoutTitle.split(/\s+/).filter(Boolean);
  const lastName = (parts[parts.length - 1] || '').toLowerCase();
  return `${lastName}+123`;
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    // Find user by email
    const result = await pool.query(
      `SELECT u.user_id, u.full_name, u.email, u.password_hash, r.role_name
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE u.email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = result.rows[0];

    // Demo rule requested for this project: "lastname+123".
    // In production, replace this with bcrypt.compare(password, user.password_hash).
    const expectedPassword = expectedPasswordFromName(user.full_name);
    if (password !== expectedPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        role: user.role_name,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
  user_id: user.user_id,
  full_name: user.full_name,
  email: user.email,
  role_name: user.role_name,

      },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/auth/me — get current user from token
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided.' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const result = await pool.query(
      `SELECT u.user_id, u.full_name, u.email, r.role_name
       FROM users u
       JOIN roles r ON u.role_id = r.role_id
       WHERE u.user_id = $1`,
      [decoded.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

module.exports = router;
