#!/usr/bin/env python3
"""Local Eduvia web server and SQLite-backed account API."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("EDUVIA_DB_PATH", ROOT / "eduvia.sqlite3"))
PASSWORD_ITERATIONS = 310_000
SESSION_HOURS = 2
SESSION_DAYS = 7
MAX_BODY_BYTES = 2 * 1024 * 1024
DEFAULT_PROFILE = {
    "name": "Maya Patel",
    "email": "maya.patel@state.edu",
    "school": "State University",
    "major": "Computer Science",
    "year": "Junior",
    "studentId": "EDV-2026-88412",
    "enrollment": "full-time",
    "level": "undergrad",
    "incomeTier": "moderate",
    "housing": "off-campus",
    "commute": "transit",
    "international": False,
    "firstGen": True,
    "verified": True,
}


def connect_db() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def password_digest(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS)


def initialize_database() -> None:
    with connect_db() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                profile_json TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS student_state (
                student_id INTEGER PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
                state_json TEXT NOT NULL,
                updated_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sessions_student_id ON sessions(student_id);
            """
        )
        existing = db.execute("SELECT id FROM students WHERE email = ?", (DEFAULT_PROFILE["email"],)).fetchone()
        if not existing:
            salt = secrets.token_bytes(16)
            db.execute(
                "INSERT INTO students (email, password_salt, password_hash, profile_json, created_at) VALUES (?, ?, ?, ?, ?)",
                (
                    DEFAULT_PROFILE["email"],
                    salt,
                    password_digest("Eduvia2026!", salt),
                    json.dumps(DEFAULT_PROFILE),
                    int(time.time()),
                ),
            )


class EduviaHandler(SimpleHTTPRequestHandler):
    server_version = "EduviaLocal/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path: str) -> str:
        candidate = Path(super().translate_path(path)).resolve()
        try:
            relative = candidate.relative_to(ROOT)
        except ValueError:
            return str(ROOT / "__not_found__")
        if any(part.startswith(".") for part in relative.parts):
            return str(ROOT / "__not_found__")
        database_path = DB_PATH.resolve()
        if candidate == database_path or candidate.name.startswith(database_path.name + "-"):
            return str(ROOT / "__not_found__")
        return str(candidate)

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status: int, payload: dict) -> None:
        encoded = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise ValueError("Invalid request size") from exc
        if length <= 0 or length > MAX_BODY_BYTES:
            raise ValueError("Request body is missing or too large")
        try:
            value = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            raise ValueError("Request body must be valid JSON") from exc
        if not isinstance(value, dict):
            raise ValueError("Request body must be a JSON object")
        return value

    def authorized_student(self):
        authorization = self.headers.get("Authorization", "")
        scheme, _, token = authorization.partition(" ")
        if scheme.lower() != "bearer" or not token:
            return None
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        now = int(time.time())
        with connect_db() as db:
            db.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))
            return db.execute(
                "SELECT students.* FROM sessions JOIN students ON students.id = sessions.student_id "
                "WHERE sessions.token_hash = ? AND sessions.expires_at > ?",
                (token_hash, now),
            ).fetchone()

    def create_session(self, student_id: int, remember: bool) -> dict:
        token = secrets.token_urlsafe(32)
        now = int(time.time())
        ttl = SESSION_DAYS * 24 * 60 * 60 if remember else SESSION_HOURS * 60 * 60
        expires_at = now + ttl
        with connect_db() as db:
            db.execute(
                "INSERT INTO sessions (token_hash, student_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
                (hashlib.sha256(token.encode("utf-8")).hexdigest(), student_id, expires_at, now),
            )
        return {"token": token, "expiresAt": expires_at * 1000}

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/health":
            self.send_json(200, {"ok": True, "database": "sqlite"})
            return
        if path == "/api/state":
            student = self.authorized_student()
            if not student:
                self.send_json(401, {"error": "Sign in to access student data."})
                return
            with connect_db() as db:
                row = db.execute("SELECT state_json FROM student_state WHERE student_id = ?", (student["id"],)).fetchone()
            self.send_json(200, {"profile": json.loads(student["profile_json"]), "state": json.loads(row["state_json"]) if row else None})
            return
        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            data = self.read_json()
            if path == "/api/register":
                self.register_student(data)
            elif path == "/api/login":
                self.login_student(data)
            elif path == "/api/logout":
                self.logout_student()
            else:
                self.send_json(404, {"error": "API endpoint not found."})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except sqlite3.IntegrityError:
            self.send_json(409, {"error": "An account already exists for that email."})
        except Exception:
            self.log_error("Request failed for %s", path)
            self.send_json(500, {"error": "The database request could not be completed."})

    def register_student(self, data: dict) -> None:
        email = str(data.get("email", "")).strip().lower()
        password = data.get("password")
        profile = data.get("profile")
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            raise ValueError("Enter a valid email address.")
        if not isinstance(password, str) or len(password) < 8 or len(password) > 1024:
            raise ValueError("Password must be at least 8 characters.")
        if not isinstance(profile, dict):
            raise ValueError("Student profile is required.")
        profile = {**DEFAULT_PROFILE, **profile, "email": email}
        salt = secrets.token_bytes(16)
        now = int(time.time())
        with connect_db() as db:
            cursor = db.execute(
                "INSERT INTO students (email, password_salt, password_hash, profile_json, created_at) VALUES (?, ?, ?, ?, ?)",
                (email, salt, password_digest(password, salt), json.dumps(profile), now),
            )
            student_id = cursor.lastrowid
        session = self.create_session(student_id, bool(data.get("remember", False)))
        self.send_json(201, {**session, "email": email, "profile": profile})

    def login_student(self, data: dict) -> None:
        email = str(data.get("email", "")).strip().lower()
        password = data.get("password")
        if not isinstance(password, str) or not password:
            raise ValueError("Enter your password.")
        with connect_db() as db:
            student = db.execute("SELECT * FROM students WHERE email = ?", (email,)).fetchone()
        if not student or not hmac.compare_digest(password_digest(password, student["password_salt"]), student["password_hash"]):
            self.send_json(401, {"error": "Email or password is incorrect."})
            return
        session = self.create_session(student["id"], bool(data.get("remember", False)))
        self.send_json(200, {**session, "email": student["email"], "profile": json.loads(student["profile_json"])})

    def logout_student(self) -> None:
        authorization = self.headers.get("Authorization", "")
        _, _, token = authorization.partition(" ")
        if token:
            token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
            with connect_db() as db:
                db.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
        self.send_json(200, {"ok": True})

    def do_PUT(self) -> None:
        if urlparse(self.path).path != "/api/state":
            self.send_json(404, {"error": "API endpoint not found."})
            return
        try:
            student = self.authorized_student()
            if not student:
                self.send_json(401, {"error": "Sign in to save student data."})
                return
            state = self.read_json()
            if not isinstance(state.get("profile"), dict):
                raise ValueError("Student profile is required.")
            encoded = json.dumps(state, separators=(",", ":"))
            now = int(time.time())
            with connect_db() as db:
                db.execute(
                    "INSERT INTO student_state (student_id, state_json, updated_at) VALUES (?, ?, ?) "
                    "ON CONFLICT(student_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at",
                    (student["id"], encoded, now),
                )
                db.execute("UPDATE students SET profile_json = ? WHERE id = ?", (json.dumps(state["profile"]), student["id"]))
            self.send_json(200, {"ok": True, "updatedAt": now})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except Exception:
            self.log_error("Could not save student state")
            self.send_json(500, {"error": "Student progress could not be saved."})


def main() -> None:
    initialize_database()
    host = os.environ.get("EDUVIA_HOST", "127.0.0.1")
    port = int(os.environ.get("EDUVIA_PORT", "8080"))
    server = ThreadingHTTPServer((host, port), EduviaHandler)
    print(f"Eduvia is available at http://{host}:{port}")
    print(f"SQLite database: {DB_PATH}")
    print("Demo account: maya.patel@state.edu / Eduvia2026!")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nEduvia server stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
