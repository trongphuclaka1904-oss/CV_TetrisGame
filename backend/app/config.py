from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parents[1]
DATABASE_PATH = Path(os.getenv("TETRIS_DATABASE", str(BASE_DIR / "tetris.sqlite3")))
ALLOWED_ORIGINS = os.getenv("TETRIS_ALLOWED_ORIGINS", "http://localhost:5173").split(",")
