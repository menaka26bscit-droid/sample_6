# Eduvia

Eduvia is a student benefits app with a local SQLite-backed account and progress API.

## Run locally

Python 3 is required. No third-party Python packages are needed.

```powershell
py server.py
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080). Opening `index.html` directly uses the browser-only fallback and does not connect to SQLite.

The database file is created as `eduvia.sqlite3` beside `server.py` and is ignored by Git. Set `EDUVIA_DB_PATH` to choose another local path.

## Database-backed data

- Student accounts and salted PBKDF2 password hashes
- Expiring sign-in sessions
- Student profile, applications, notifications, documents, saved benefits and information
- Learning activity answers, scores, and progress

The demo account is `maya.patel@state.edu` with password `Eduvia2026!`. New accounts can be created in the app. A user's data is stored under their account in SQLite.

The server binds to `127.0.0.1` by default. This setup is for local development; public hosting needs HTTPS and a production session and database configuration.
