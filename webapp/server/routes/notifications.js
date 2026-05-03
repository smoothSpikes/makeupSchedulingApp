const express = require('express');
const pool = require('../db');
const { authenticate } = require('../middleware');

const router = express.Router();

// GET /api/notifications — get current user's notifications
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT n.*, c.course_code, cs.section_number
      FROM notifications n
      LEFT JOIN makeup_sessions ms ON n.makeup_session_id = ms.makeup_session_id
      LEFT JOIN course_sections cs ON ms.section_id = cs.section_id
      LEFT JOIN courses c ON cs.course_id = c.course_id
      WHERE n.user_id = $1
      ORDER BY n.created_at DESC
    `, [req.user.user_id]);

    res.json({ notifications: result.rows });
  } catch (err) {
    console.error('Get notifications error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/notifications/unread/count — count unread notifications
router.get('/unread/count', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND read_at IS NULL`,
      [req.user.user_id]
    );

    res.json({ unread: parseInt(result.rows[0].count) });
  } catch (err) {
    console.error('Unread count error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PATCH /api/notifications/:id/read — mark notification as read
router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notifications SET read_at = NOW()
       WHERE notification_id = $1 AND user_id = $2
       RETURNING *`,
      [req.params.id, req.user.user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found.' });
    }

    res.json({ notification: result.rows[0] });
  } catch (err) {
    console.error('Mark read error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
