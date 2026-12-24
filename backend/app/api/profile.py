from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from ..db import connection
from ..services.auth_service import current_user
router = APIRouter(prefix="/profile")

class ProfilePatch(BaseModel):
    displayName: str = Field(min_length=1, max_length=32)

@router.get("")
def profile(user=Depends(current_user)):
    with connection() as db:
        row = db.execute("SELECT COUNT(*) total, COALESCE(MAX(score), 0) best FROM matches WHERE user_id = ?", (user["id"],)).fetchone()
        rank = db.execute("SELECT COUNT(*) + 1 rank FROM (SELECT user_id, MAX(score) best FROM matches GROUP BY user_id HAVING best > ?) ranks", (row["best"],)).fetchone()["rank"]
    return {**user, "totalMatches": row["total"], "bestScore": row["best"], "rank": rank if row["total"] else None}

@router.patch("")
def update_profile(payload: ProfilePatch, user=Depends(current_user)):
    with connection() as db:
        db.execute("UPDATE users SET display_name=? WHERE id=?", (payload.displayName.strip(), user["id"]))
    return {**user, "displayName": payload.displayName.strip()}
