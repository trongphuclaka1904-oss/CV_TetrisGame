"""Nhận diện Rock–Paper–Scissors từ ảnh đã lưu hoặc webcam.

    python -m ml.inference --webcam
    python -m ml.inference --image duong/dan/anh.png
"""

from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path

import cv2
import joblib
import numpy as np

from .dataset import read_image
from .feature_schema import FEATURE_VERSION
from .features import extract_features
from .preprocess import crop, hand_image

MODEL = "ml/artifacts/rps/model.joblib"
# Dưới mức này thì nói là chưa rõ, không đoán bừa.
MIN_CONFIDENCE = 0.6
UNKNOWN = "unknown"
FRAME_COLOR = (90, 200, 90)


class RPSClassifier:
    def __init__(self, model_path: str | Path = MODEL):
        if not Path(model_path).exists():
            raise FileNotFoundError(f"Chưa có mô hình {model_path}. Chạy: python -m ml.train")
        saved = joblib.load(model_path)
        if not isinstance(saved, dict) or saved.get("feature_version") != FEATURE_VERSION:
            raise ValueError("Mô hình được huấn luyện bằng phiên bản mã cũ. Chạy lại: python -m ml.train")
        self.model = saved["model"]
        self.classes = [str(name) for name in self.model.classes_]

    def probabilities(self, hand: np.ndarray) -> np.ndarray:
        """Xác suất của từng lớp cho ảnh vuông quanh bàn tay."""
        return self.model.predict_proba(extract_features(hand).reshape(1, -1))[0]

    def decide(self, probabilities: np.ndarray) -> tuple[str, float]:
        best = int(np.argmax(probabilities))
        confidence = float(probabilities[best])
        return (self.classes[best] if confidence >= MIN_CONFIDENCE else UNKNOWN), confidence

    def predict(self, image: np.ndarray, framed: bool | None = None) -> tuple[str, float]:
        return self.decide(self.probabilities(hand_image(image, framed)))


def frame_box(width: int, height: int) -> tuple[int, int, int]:
    """Khung đặt tay nằm bên phải hình đã lật gương, đủ xa để không dính khuôn mặt."""
    side = int(height * 0.6)
    return width - side - int(width * 0.04), int(height * 0.2), side


def draw(frame: np.ndarray, box, label: str, probabilities: np.ndarray, classes: list[str]) -> None:
    x, y, side = box
    known = label != UNKNOWN
    cv2.rectangle(frame, (x, y), (x + side, y + side), FRAME_COLOR if known else (160, 160, 160), 3)
    cv2.rectangle(frame, (0, 0), (250, 40 + 30 * len(classes) + 10), (40, 40, 40), -1)
    cv2.putText(frame, label.upper() if known else "?", (12, 32), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
    for row, (name, probability) in enumerate(zip(classes, probabilities)):
        top = 50 + row * 30
        cv2.putText(frame, name, (12, top + 14), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (230, 230, 230), 1)
        cv2.rectangle(frame, (95, top), (95 + int(140 * probability), top + 16), FRAME_COLOR, -1)


def webcam(classifier: RPSClassifier, camera_index: int = 0) -> None:
    camera = cv2.VideoCapture(camera_index)
    if not camera.isOpened():
        raise RuntimeError("Không mở được webcam. Hãy đóng ứng dụng khác đang dùng camera.")
    title = "Topic 8 - dat ban tay vao khung, nhan Q de thoat"
    # Lấy trung bình vài khung hình để chữ không nhấp nháy.
    recent: deque[np.ndarray] = deque(maxlen=8)
    try:
        while True:
            ok, frame = camera.read()
            if not ok:
                break
            frame = cv2.flip(frame, 1)
            box = frame_box(frame.shape[1], frame.shape[0])
            recent.append(classifier.probabilities(crop(frame, box)))
            average = np.mean(recent, axis=0)
            label, _ = classifier.decide(average)
            draw(frame, box, label, average, classifier.classes)
            cv2.imshow(title, frame)
            pressed = cv2.waitKey(1) & 0xFF
            closed = cv2.getWindowProperty(title, cv2.WND_PROP_VISIBLE) < 1
            if pressed in (ord("q"), ord("Q"), 27) or closed:
                break
    finally:
        camera.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--model", default=MODEL)
    parser.add_argument("--image")
    parser.add_argument("--webcam", action="store_true")
    parser.add_argument("--camera", type=int, default=0, help="số thứ tự camera nếu máy có nhiều camera")
    args = parser.parse_args()
    if not (args.webcam or args.image):
        parser.error("cần --webcam hoặc --image")
    classifier = RPSClassifier(args.model)
    if args.webcam:
        webcam(classifier, args.camera)
    else:
        label, confidence = classifier.predict(read_image(args.image))
        print(json.dumps({"gesture": label, "confidence": round(confidence, 3)}))
