CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    telegram_chat_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reminders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    reminder_type VARCHAR(20) DEFAULT 'task',
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    remind_before_minutes INTEGER DEFAULT 30,
    send_email BOOLEAN DEFAULT false,
    send_telegram BOOLEAN DEFAULT true,
    send_calendar BOOLEAN DEFAULT true,
    is_sent BOOLEAN DEFAULT false,
    calendar_event_id VARCHAR(200),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_start_time ON reminders(start_time);
CREATE INDEX IF NOT EXISTS idx_reminders_pending
    ON reminders(start_time, is_sent)
    WHERE is_sent = false;

INSERT INTO users (name, email, telegram_chat_id)
VALUES ('Demo User', 'demo@example.com', NULL)
ON CONFLICT (email) DO NOTHING;
