const express = require('express');
const pool = require('../db');
const { authenticate } = require('../middleware');

const router = express.Router();

// GET /api/sessions — list all sessions (with filters)
router.get('/', authenticate, async (req, res) => {
  const { status, section_id } = req.query;

  try {
    let query = `
      SELECT ms.*, 
             cs.section_number, c.course_code, c.title AS course_title,
             u.full_name AS proposer_name,
             dm.mode_name AS delivery_mode,
             r.building, r.room_number
      FROM makeup_sessions ms
      JOIN course_sections cs ON ms.section_id = cs.section_id
      JOIN courses c ON cs.course_id = c.course_id
      JOIN users u ON ms.proposed_by_user_id = u.user_id
      JOIN delivery_modes dm ON ms.delivery_mode_id = dm.delivery_mode_id
      LEFT JOIN rooms r ON ms.room_id = r.room_id
    `;

    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`ms.status = $${params.length}`);
    }
    if (section_id) {
      params.push(section_id);
      conditions.push(`ms.section_id = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY ms.start_datetime DESC';

    const result = await pool.query(query, params);
    res.json({ sessions: result.rows });
  } catch (err) {
    console.error('Get sessions error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/sessions/:id — get single session with details
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ms.*, 
             cs.section_number, c.course_code, c.title AS course_title,
             u.full_name AS proposer_name,
             dm.mode_name AS delivery_mode,
             r.building, r.room_number, r.capacity
      FROM makeup_sessions ms
      JOIN course_sections cs ON ms.section_id = cs.section_id
      JOIN courses c ON cs.course_id = c.course_id
      JOIN users u ON ms.proposed_by_user_id = u.user_id
      JOIN delivery_modes dm ON ms.delivery_mode_id = dm.delivery_mode_id
      LEFT JOIN rooms r ON ms.room_id = r.room_id
      WHERE ms.makeup_session_id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    // Get approval info if exists
    const approval = await pool.query(
      `SELECT msa.*, u.full_name AS admin_name
       FROM makeup_session_approvals msa
       JOIN users u ON msa.admin_id = u.user_id
       WHERE msa.makeup_session_id = $1`,
      [req.params.id]
    );

    // Get confirmations
    const confirmations = await pool.query(
      `SELECT msc.*, u.full_name AS student_name
       FROM makeup_session_confirmations msc
       JOIN users u ON msc.student_id = u.user_id
       WHERE msc.makeup_session_id = $1`,
      [req.params.id]
    );

    res.json({
      session: result.rows[0],
      approval: approval.rows[0] || null,
      confirmations: confirmations.rows,
    });
  } catch (err) {
    console.error('Get session error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/sessions — create a new session (instructor only)
router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'Instructor') {
    return res.status(403).json({ error: 'Only instructors can propose sessions.' });
  }

  const {
    section_id, delivery_mode_id, room_id,
    meeting_link, start_datetime, end_datetime
  } = req.body;

  if (!section_id || !delivery_mode_id || !start_datetime || !end_datetime) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  try {
    // Check for room conflicts if room is specified
    if (room_id) {
      const conflict = await pool.query(`
        SELECT makeup_session_id FROM makeup_sessions
        WHERE room_id = $1
          AND status IN ('PENDING', 'APPROVED')
          AND start_datetime < $3
          AND end_datetime > $2
      `, [room_id, start_datetime, end_datetime]);

      if (conflict.rows.length > 0) {
        return res.status(409).json({
          error: 'Room conflict detected.',
          conflicting_session_id: conflict.rows[0].makeup_session_id,
        });
      }
    }

    const result = await pool.query(`
      INSERT INTO makeup_sessions
        (makeup_session_id, section_id, proposed_by_user_id, delivery_mode_id,
         room_id, meeting_link, start_datetime, end_datetime, status)
      VALUES
        ((SELECT COALESCE(MAX(makeup_session_id), 9000) + 1 FROM makeup_sessions),
         $1, $2, $3, $4, $5, $6, $7, 'PENDING')
      RETURNING *
    `, [section_id, req.user.user_id, delivery_mode_id, room_id || null,
        meeting_link || null, start_datetime, end_datetime]);

    res.status(201).json({ session: result.rows[0] });
  } catch (err) {
    console.error('Create session error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PATCH /api/sessions/:id/approve — admin approve/reject/cancel
router.patch('/:id/approve', authenticate, async (req, res) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Only admins can approve sessions.' });
  }

  const { decision, decision_comment } = req.body;

  if (!decision || !['APPROVED', 'REJECTED', 'CANCELLED'].includes(decision)) {
    return res.status(400).json({ error: 'Invalid decision. Use APPROVED, REJECTED, or CANCELLED.' });
  }

  try {
    // Update session status
    await pool.query(
      `UPDATE makeup_sessions SET status = $1, updated_at = NOW() WHERE makeup_session_id = $2`,
      [decision, req.params.id]
    );

    // Insert approval record
    const result = await pool.query(`
      INSERT INTO makeup_session_approvals
        (approval_id, makeup_session_id, admin_id, decision, decision_comment)
      VALUES
        ((SELECT COALESCE(MAX(approval_id), 7000) + 1 FROM makeup_session_approvals),
         $1, $2, $3, $4)
      RETURNING *
    `, [req.params.id, req.user.user_id, decision, decision_comment || null]);

    res.json({ approval: result.rows[0] });
  } catch (err) {
    console.error('Approve session error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/sessions/:id/confirm — student confirm/decline
router.post('/:id/confirm', authenticate, async (req, res) => {
  if (req.user.role !== 'Student') {
    return res.status(403).json({ error: 'Only students can confirm attendance.' });
  }

  const { response } = req.body;

  if (!response || !['CONFIRMED', 'DECLINED'].includes(response)) {
    return res.status(400).json({ error: 'Invalid response. Use CONFIRMED or DECLINED.' });
  }

  try {
    const result = await pool.query(`
      INSERT INTO makeup_session_confirmations
        (makeup_session_id, student_id, response)
      VALUES ($1, $2, $3)
      ON CONFLICT (makeup_session_id, student_id)
        DO UPDATE SET response = $3, responded_at = NOW()
      RETURNING *
    `, [req.params.id, req.user.user_id, response]);

    res.json({ confirmation: result.rows[0] });
  } catch (err) {
    console.error('Confirm session error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
