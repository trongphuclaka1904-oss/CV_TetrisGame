"""Đo độ chính xác khi vị trí, khoảng cách, nền và ánh sáng thay đổi.

    python -m ml.evaluate_conditions
"""

from __future__ import annotations

import argparse
import csv
import zlib
from pathlib import Path

import cv2
import joblib
import numpy as np

from .dataset import discover, read_image
from .features import extract_features
from .inference import MODEL, RPSClassifier
from .preprocess import crop, find_hand, hand_mask, whole_frame
from .train import ARTIFACTS, REAL_DATA, RPS_DATA


def textured_background(shape: tuple[int, int], rng: np.random.Generator) -> np.ndarray:
    """Nền nhiều màu và hoa văn: các mảng màu lớn, kẻ sọc và nhiễu."""
    height, width = shape
    patches = rng.integers(30, 220, (6, 6, 3), dtype=np.uint8)
    picture = cv2.resize(patches, (width, height), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    stripes = np.sin(np.arange(width) / rng.uniform(4, 12) + rng.uniform(0, 6)) * 25
    return np.clip(picture + stripes[None, :, None] + rng.normal(0, 8, (height, width, 1)), 0, 255).astype(np.uint8)


def replace_background(image: np.ndarray, background: np.ndarray) -> np.ndarray:
    """Ghép bàn tay chụp trên nền trơn sang một nền khác."""
    share = cv2.GaussianBlur(hand_mask(image), (3, 3), 0)[..., None] / 255
    return (image * share + background * (1 - share)).astype(np.uint8)


def shifted(box, dx: float, dy: float, zoom: float = 1):
    x, y, side = box
    size = side * zoom
    return x + (side - size) / 2 + dx * side, y + (side - size) / 2 + dy * side, size


def hand_pictures(image: np.ndarray, framed: bool, rng: np.random.Generator) -> dict[str, np.ndarray]:
    """Ảnh vuông quanh tay trong từng điều kiện."""
    box = whole_frame(image) if framed else find_hand(image)
    normal = crop(image, box)
    pictures = {
        "Bình thường": normal,
        "Tay lệch trái": crop(image, shifted(box, 0.12, 0)),
        "Tay lệch phải": crop(image, shifted(box, -0.12, 0)),
        "Tay ở xa": crop(image, shifted(box, 0, 0, 1.3)),
        "Tay ở gần": crop(image, shifted(box, 0, 0, 0.82)),
        "Ánh sáng tối": cv2.convertScaleAbs(normal, alpha=0.45, beta=-10),
        "Ánh sáng gắt": cv2.convertScaleAbs(normal, alpha=1.5, beta=30),
        "Ảnh mờ": cv2.GaussianBlur(normal, (0, 0), 2.5),
    }
    if not framed:
        background = textured_background(image.shape[:2], rng)
        pictures["Nền nhiều hoa văn"] = crop(replace_background(image, background), box)
    return pictures


def features_by_condition(sample) -> dict[str, np.ndarray]:
    rng = np.random.default_rng(zlib.crc32(sample.path.name.encode()))
    pictures = hand_pictures(read_image(sample.path), sample.framed, rng)
    return {name: extract_features(picture) for name, picture in pictures.items()}


def evaluate(model_path: str = MODEL, rps: str = RPS_DATA, real: str = REAL_DATA) -> list[dict]:
    classifier = RPSClassifier(model_path)
    datasets = {"Rock–Paper–Scissors": discover(rps, "test")}
    if Path(real).exists():
        datasets["Ảnh tay thật"] = discover(real, "test", framed=True)
    results = []
    for dataset, samples in datasets.items():
        rows = joblib.Parallel(n_jobs=-2)(joblib.delayed(features_by_condition)(sample) for sample in samples)
        truth = np.array([sample.label for sample in samples])
        for condition in rows[0]:
            predicted = classifier.model.predict(np.stack([row[condition] for row in rows]))
            results.append({"dataset": dataset, "condition": condition, "images": len(truth),
                            "accuracy": round(float(np.mean(predicted == truth)), 4)})
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--model", default=MODEL)
    parser.add_argument("--data", default=RPS_DATA)
    parser.add_argument("--real", default=REAL_DATA)
    parser.add_argument("--output", default=f"{ARTIFACTS}/conditions.csv")
    args = parser.parse_args()
    table = evaluate(args.model, args.data, args.real)
    with Path(args.output).open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(table[0]))
        writer.writeheader()
        writer.writerows(table)
    for row in table:
        print(f"{row['dataset']:22} {row['condition']:20} {row['accuracy']:.1%}")
