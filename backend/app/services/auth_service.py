import secrets
import sqlite3
import uuid

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import HTTPException, Request, Response

from ..db import connection

hasher = PasswordHasher()
COOKIE = "tetris_session"
TTL = 7 * 86400


def register(payload):
    user_id = str(uuid.uuid4())
    password_hash = hasher.hash(payload.password)
    with connection() as db:
        try:
            db.execute(
                "INSERT INTO users(id, username, display_name, password_hash) VALUES (?, ?, ?, ?)",
                (user_id, payload.username, payload.displayName or payload.username, password_hash),
            )
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Tên đăng nhập đã tồn tại")
    return user_id


def authenticate(payload):
    with connection() as db:
        row = db.execute("SELECT * FROM users WHERE username=?", (payload.username,)).fetchone()
    if row:
        try:
            hasher.verify(row["password_hash"], payload.password)
            return row["id"]
        except VerifyMismatchError:
            pass
    raise HTTPException(401, "Tên đăng nhập hoặc mật khẩu chưa đúng")


def session(request: Request, response: Response, user_id=None):
    token = secrets.token_urlsafe(32)
    with connection() as db:
        db.execute("DELETE FROM sessions WHERE token=? OR expires<=unixepoch()",
                   (request.cookies.get(COOKIE),))
        if user_id is None:
            response.delete_cookie(COOKIE)
            return {"ok": True}
        db.execute("INSERT INTO sessions VALUES (?, ?, unixepoch()+?)", (token, user_id, TTL))
        response.set_cookie(COOKIE, token, max_age=TTL, httponly=True,
                            secure=request.url.scheme == "https", samesite="lax")
        return dict(db.execute(
            "SELECT id, username, display_name AS displayName FROM users WHERE id=?", (user_id,)
        ).fetchone())


def current_user(request: Request):
    with connection() as db:
        row = db.execute("""
            SELECT id, username, display_name AS displayName FROM users
            JOIN sessions ON users.id=sessions.user_id
            WHERE token=? AND expires>unixepoch()
        """, (request.cookies.get(COOKIE),)).fetchone()
    if not row:
        raise HTTPException(401, "Chưa đăng nhập")
    return dict(row)
