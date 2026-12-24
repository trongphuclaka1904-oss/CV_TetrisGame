import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from ..db import connection
from ..schemas import NewMatch
from ..services.auth_service import current_user
router = APIRouter(prefix="/matches")

@router.post("")
def save_match(payload: NewMatch, user=Depends(current_user)):
    match_id = str(uuid.uuid4())
    played_at = datetime.now(timezone.utc).isoformat()
    with connection() as db:
        db.execute("INSERT INTO matches VALUES (?, ?, ?, ?, ?, ?, ?, ?)", (match_id, user["id"], payload.score, payload.linesCleared, payload.levelReached, payload.durationSeconds, payload.controlMode, played_at))
    return {**payload.model_dump(), "id": match_id, "playedAt": played_at}

@router.get("/me")
def my_matches(user=Depends(current_user)):
    with connection() as db:
        rows = db.execute("SELECT * FROM matches WHERE user_id = ? ORDER BY played_at DESC", (user["id"],)).fetchall()
    return [{"id": r["id"], "score": r["score"], "linesCleared": r["lines_cleared"], "levelReached": r["level_reached"], "durationSeconds": r["duration_seconds"], "controlMode": r["control_mode"], "playedAt": r["played_at"]} for r in rows]
