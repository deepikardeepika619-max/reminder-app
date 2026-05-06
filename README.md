# Reminder App

Simple Express + PostgreSQL reminder app with a frontend, REST APIs, and starter routes for Telegram integration.

## Setup

1. Create a PostgreSQL database.

```sql
CREATE DATABASE reminder_app;
```

2. Run the schema.

```bash
psql -U postgres -d reminder_app -f database.sql
```

3. Create `.env` from `.env.example` and update `DATABASE_URL`.

```bash
cp .env.example .env
```

4. Install dependencies and start the server.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## API

- `GET /api/health`
- `GET /api/users`
- `POST /api/users`
- `PATCH /api/users/:id`
- `GET /api/reminders`
- `GET /api/reminders/:id`
- `POST /api/reminders`
- `PATCH /api/reminders/:id`
- `DELETE /api/reminders/:id`
- `GET /api/reminders/due/pending`
- `POST /api/telegram/webhook`

## Next Integration Steps

- Telegram: create a bot using BotFather, add `TELEGRAM_BOT_TOKEN`, then call Telegram `sendMessage` for pending reminders.
- Google Calendar: create Google Cloud OAuth credentials, add calendar scopes, then save the returned event id in `calendar_event_id`.
