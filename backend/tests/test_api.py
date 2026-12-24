import os
from pathlib import Path

os.environ["TETRIS_DATABASE"] = str(Path(__file__).with_name("test.sqlite3"))

from fastapi.testclient import TestClient
from app.main import app


def test_auth_and_match_flow():
    with TestClient(app) as client:
        created = client.post("/api/auth/register", json={"username": "tester", "password": "password123", "displayName": "Tester"})
        assert created.status_code == 201
        assert client.get("/api/auth/me").status_code == 200
        saved = client.post("/api/matches", json={"score": 120, "linesCleared": 1, "levelReached": 1, "durationSeconds": 30, "controlMode": "keyboard"})
        assert saved.status_code == 200
        assert len(client.get("/api/matches/me").json()) == 1
        assert client.get("/api/profile").json()["bestScore"] == 120
