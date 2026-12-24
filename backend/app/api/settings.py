from fastapi import APIRouter, Depends

from ..db import connection
from ..schemas import Settings, SettingsPatch
from ..services.auth_service import current_user

router = APIRouter(prefix="/settings")


def read_settings(db, user_id):
    row = db.execute("SELECT data FROM settings WHERE user_id=?", (user_id,)).fetchone()
    return Settings.model_validate_json(row["data"]) if row else Settings()


@router.get("")
def get_settings(user=Depends(current_user)):
    with connection() as db:
        return read_settings(db, user["id"])


@router.patch("")
def update_settings(payload: SettingsPatch, user=Depends(current_user)):
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        settings = read_settings(db, user["id"]).model_copy(update=payload.model_dump(exclude_none=True))
        db.execute("INSERT OR REPLACE INTO settings VALUES (?, ?)",
                   (user["id"], settings.model_dump_json()))
        return settings
