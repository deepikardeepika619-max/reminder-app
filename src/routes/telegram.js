const express = require('express');
const db = require('../db');

const router = express.Router();

router.post('/webhook', async (req, res, next) => {
  try {
    const message = req.body.message;

    if (!message || !message.chat || !message.text) {
      return res.json({ ok: true });
    }

    const chatId = String(message.chat.id);
    const text = message.text.trim();

    if (text.startsWith('/start')) {
      return res.json({
        ok: true,
        reply: `Telegram chat id saved for linking: ${chatId}`,
      });
    }

    const result = await db.query(
      `INSERT INTO reminders (title, description, start_time, send_telegram)
       VALUES ($1, $2, NOW() + INTERVAL '1 hour', true)
       RETURNING *`,
      [text, `Created from Telegram chat ${chatId}`]
    );

    res.status(201).json({
      ok: true,
      reminder: result.rows[0],
      note: 'Connect Telegram Bot API sendMessage here to reply to the user.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
