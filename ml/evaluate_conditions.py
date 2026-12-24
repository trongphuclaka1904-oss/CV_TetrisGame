"""Measure robustness to position, scale, background and illumination."""

from __future__ import annotations

import argparse
import csv
from pathlib import Path

import cv2
import numpy as np
import joblib
from sklearn.metrics import accuracy_score

from .dataset import discover
from .features import extract_features


def variants(image):
    h, w = image.shape[:2]
    shifted = np.full_like(image, 255); shifted[int(h * .08):, int(w * .08):] = image[: h - int(h * .08), : w - int(w * .08)]
    small = cv2.resize(image, None, fx=.72, fy=.72); scaled = cv2.copyMakeBorder(small, 30, 30, 50, 50, cv2.BORDER_CONSTANT, value=(245, 245, 245))
    dark = cv2.convertScaleAbs(image, alpha=.55, beta=-20)
    bright = cv2.convertScaleAbs(image, alpha=1.25, beta=25)
    background = cv2.cvtColor(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    return {"baseline": image, "position_shift": shifted, "scale_change": scaled, "background_change": background, "dark_illumination": dark, "bright_illumination": bright}


def evaluate(model_path: str, data: str, output: str):
    model = joblib.load(model_path); rows = discover(data, "test") if (Path(data) / "test").exists() else discover(data)
    results = []
    for condition in ("baseline", "position_shift", "scale_change", "background_change", "dark_illumination", "bright_illumination"):
        truth, predictions = [], []
        for path, label in rows:
            image = cv2.imread(str(path)); image = variants(image)[condition]
            truth.append(label); predictions.append(model.predict(extract_features(image).reshape(1, -1))[0])
        results.append({"condition": condition, "images": len(truth), "accuracy": float(accuracy_score(truth, predictions))})
    with Path(output).open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=["condition", "images", "accuracy"]); writer.writeheader(); writer.writerows(results)
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--model", required=True); parser.add_argument("--data", required=True); parser.add_argument("--output", default="ml/artifacts/rps/conditions.csv")
    args = parser.parse_args(); print(evaluate(args.model, args.data, args.output))
