const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { user_id } = req.query;
    const params = [];
    let where = '';

    if (user_id) {
      params.push(user_id);
      where = 'WHERE r.user_id = $1';
    }

    const result = await db.query(
      `SELECT r.*, u.name AS user_name, u.email, u.telegram_chat_id
       FROM reminders r
       LEFT JOIN users u ON u.id = r.user_id
       ${where}
       ORDER BY r.start_time ASC`,
      params
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT r.*, u.name AS user_name, u.email, u.telegram_chat_id
       FROM reminders r
       LEFT JOIN users u ON u.id = r.user_id
       WHERE r.id = $1`,
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      user_id,
      title,
      description,
      reminder_type,
      start_time,
      end_time,
      remind_before_minutes,
      send_email,
      send_telegram,
      send_calendar,
    } = req.body;

    if (!title || !start_time) {
      return res.status(400).json({ error: 'title and start_time are required' });
    }

    const result = await db.query(
      `INSERT INTO reminders (
         user_id, title, description, reminder_type, start_time, end_time,
         remind_before_minutes, send_email, send_telegram, send_calendar
       )
       VALUES ($1, $2, $3, COALESCE($4, 'task'), $5, $6, COALESCE($7, 30),
               COALESCE($8, false), COALESCE($9, true), COALESCE($10, true))
       RETURNING *`,
      [
        user_id || null,
        title,
        description || null,
        reminder_type || null,
        start_time,
        end_time || null,
        remind_before_minutes,
        send_email,
        send_telegram,
        send_calendar,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const {
      user_id,
      title,
      description,
      reminder_type,
      start_time,
      end_time,
      remind_before_minutes,
      send_email,
      send_telegram,
      send_calendar,
      is_sent,
      calendar_event_id,
    } = req.body;

    const result = await db.query(
      `UPDATE reminders
       SET user_id = COALESCE($1, user_id),
           title = COALESCE($2, title),
           description = COALESCE($3, description),
           reminder_type = COALESCE($4, reminder_type),
           start_time = COALESCE($5, start_time),
           end_time = COALESCE($6, end_time),
           remind_before_minutes = COALESCE($7, remind_before_minutes),
           send_email = COALESCE($8, send_email),
           send_telegram = COALESCE($9, send_telegram),
           send_calendar = COALESCE($10, send_calendar),
           is_sent = COALESCE($11, is_sent),
           calendar_event_id = COALESCE($12, calendar_event_id)
       WHERE id = $13
       RETURNING *`,
      [
        user_id,
        title,
        description,
        reminder_type,
        start_time,
        end_time,
        remind_before_minutes,
        send_email,
        send_telegram,
        send_calendar,
        is_sent,
        calendar_event_id,
        req.params.id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await db.query('DELETE FROM reminders WHERE id = $1 RETURNING *', [
      req.params.id,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json({ message: 'Reminder deleted', reminder: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/due/pending', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT r.*, u.name AS user_name, u.email, u.telegram_chat_id
       FROM reminders r
       LEFT JOIN users u ON u.id = r.user_id
       WHERE r.is_sent = false
         AND r.start_time <= NOW() + (r.remind_before_minutes || ' minutes')::interval
       ORDER BY r.start_time ASC`
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
