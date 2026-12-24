import sqlite3
from contextlib import contextmanager

from .config import BASE_DIR, DATABASE_PATH


@contextmanager
def connection():
    db = sqlite3.connect(DATABASE_PATH)
    db.row_factory = sqlite3.Row
    try:
        db.execute("PRAGMA foreign_keys = ON")
        with db:
            yield db
    finally:
        db.close()


def initialize():
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    with connection() as db:
        sql = BASE_DIR / "migrations" / "001_initial.sql"
        db.executescript(sql.read_text(encoding="utf-8"))
