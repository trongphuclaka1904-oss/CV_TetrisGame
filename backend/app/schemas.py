from typing import Literal
from pydantic import BaseModel, Field

ControlMode = Literal["camera", "keyboard"]

class User(BaseModel):
    id: str
    username: str
    displayName: str

class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=8, max_length=128)

class Registration(Credentials):
    displayName: str | None = Field(default=None, max_length=32)

class NewMatch(BaseModel):
    score: int = Field(ge=0)
    linesCleared: int = Field(ge=0)
    levelReached: int = Field(ge=1)
    durationSeconds: int = Field(ge=0)
    controlMode: ControlMode

class Match(NewMatch):
    id: str
    playedAt: str

class Settings(BaseModel):
    defaultControl: ControlMode = "camera"
    gestureSensitivity: float = Field(ge=0.3, le=0.95)
    showCameraOverlay: bool = True
    theme: Literal["light", "dark"] = "light"
    reducedMotion: bool = False

class SettingsPatch(BaseModel):
    defaultControl: ControlMode | None = None
    gestureSensitivity: float | None = Field(default=None, ge=0.3, le=0.95)
    showCameraOverlay: bool | None = None
    theme: Literal["light", "dark"] | None = None
    reducedMotion: bool | None = None
