from fastapi import APIRouter, Query
from ..db import connection
router = APIRouter(prefix="/leaderboard")

@router.get("")
def leaderboard(range: str = Query("all", pattern="^(week|month|all)$"), limit: int = Query(50, ge=1, le=100)):
    with connection() as db:
        rows = db.execute("SELECT u.display_name, MAX(m.score) best_score, COUNT(m.id) total_matches FROM users u JOIN matches m ON m.user_id = u.id GROUP BY u.id ORDER BY best_score DESC").fetchall()
    return [{"rank": i + 1, "displayName": r["display_name"], "bestScore": r["best_score"], "totalMatches": r["total_matches"]} for i, r in enumerate(rows[:limit])]
