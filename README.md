# Task Generator with Google Reminders

A simple MVP app that converts natural-language prompts into structured task data, lets you review/edit it, and then creates:

- a Google Calendar event
- a Google Task

The frontend and backend run from the same origin (`http://localhost:5000`) for easy local development.

## Features

- Prompt parsing with Gemini
- Task-only intent detection
- Editable confirmation form before sync
- Google OAuth login
- Sync to Google Calendar + Google Tasks

## Project Structure

```text
backend/
  app.js
  index.js
  agent.js
  routes/
  controllers/
  services/
  config/
  sqlite-db.js
frontend/
  index.html
  styles.css
  script.js
README.md
```

## Tech Stack

- Node.js
- Express
- Passport + Google OAuth 2.0
- Google APIs (Calendar, Tasks)
- Gemini (`@google/generative-ai`)
- SQLite
- Plain HTML/CSS/JS frontend

## Prerequisites

- Node.js 18+
- A Google Cloud project with OAuth credentials
- Gemini API key

## Environment Variables

Create `backend/.env` and configure:

```env
PORT=5000

GEMINI_API_KEY=your_gemini_api_key

CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret

SQLITE_DB_PATH="./data/task-generator.sqlite"
SESSION_SECRET="replace_with_random_secret"

# Optional: where to redirect after successful login
AUTH_SUCCESS_REDIRECT="/"
```

## Install

```bash
cd backend
npm install
```

## Run

```bash
cd backend
node index.js
```

Open:

- `http://localhost:5000`

## App Flow

1. User enters a prompt.
2. Frontend calls `POST /api/parse`.
3. If prompt is not task-related: shows message `I am here to create tasks only.` and stops.
4. If task-related: opens confirmation form with parsed JSON.
5. User confirms (or edits) and frontend calls `POST /api/sync-google`.
6. Backend creates Google Calendar event and Google Task.

## Main API Endpoints

- `GET /health`
- `GET /auth/google`
- `GET /auth/status`
- `POST /api/parse`
- `POST /api/sync-google` (requires authenticated session)

## Notes

- `backend/.env` is ignored by git.
- Do not commit real API keys or OAuth secrets.
- If OAuth callback/login fails, verify your Google Cloud OAuth redirect URI matches:
  - `http://localhost:5000/auth/google/callback`
