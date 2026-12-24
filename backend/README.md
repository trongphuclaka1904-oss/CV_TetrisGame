# CV TetrisGame backend

Backend REST API cho tài khoản, cài đặt, trận đấu và bảng xếp hạng. Tài khoản dùng Argon2 và cookie phiên HttpOnly.

```powershell
cd backend
uv venv .venv
uv pip install --python .venv/Scripts/python.exe -r requirements.txt
uv run --with-requirements requirements.txt uvicorn app.main:app --reload --port 8000
```

Database mặc định là SQLite tại `backend/tetris.sqlite3`. Có thể đổi bằng biến môi trường `TETRIS_DATABASE`.
