"""Dataset discovery compatible with the TensorFlow RPS directory layout."""

from __future__ import annotations

from pathlib import Path

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp"}
LABEL_ALIASES = {"rock": "rock", "paper": "paper", "scissors": "scissors"}


def discover(root: str | Path, split: str | None = None) -> list[tuple[Path, str]]:
    base = Path(root)
    if split:
        base = base / split
    rows = []
    for folder in sorted(base.iterdir() if base.exists() else []):
        if not folder.is_dir() or folder.name.lower() not in LABEL_ALIASES:
            continue
        for path in sorted(folder.rglob("*")):
            if path.suffix.lower() in IMAGE_EXTENSIONS:
                rows.append((path, LABEL_ALIASES[folder.name.lower()]))
    if not rows:
        raise FileNotFoundError(f"No rock/paper/scissors images found under {base}")
    return rows
