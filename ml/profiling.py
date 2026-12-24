"""Dataset profiling without fitting a model."""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path

from .dataset import discover


def profile(data: str) -> dict:
    rows = discover(data, "train") if (Path(data) / "train").exists() else discover(data)
    counts = Counter(label for _, label in rows)
    return {"images": len(rows), "classes": dict(sorted(counts.items())), "paths_checked": len(rows)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--data", required=True); parser.add_argument("--output")
    args = parser.parse_args(); result = profile(args.data); print(json.dumps(result, indent=2))
    if args.output: Path(args.output).write_text(json.dumps(result, indent=2), encoding="utf-8")
