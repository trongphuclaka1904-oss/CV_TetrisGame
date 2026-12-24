"""Inference for saved images and webcam frames."""

from __future__ import annotations

import argparse
from pathlib import Path

import cv2
import joblib

from .features import extract_features


class RPSClassifier:
    def __init__(self, model_path: str | Path):
        self.model = joblib.load(model_path)

    def predict(self, image):
        features = extract_features(image).reshape(1, -1)
        label = str(self.model.predict(features)[0])
        probability = float(max(self.model.predict_proba(features)[0])) if hasattr(self.model, "predict_proba") else None
        return label, probability


def webcam(model_path: str):
    classifier = RPSClassifier(model_path); camera = cv2.VideoCapture(0)
    if not camera.isOpened(): raise RuntimeError("Cannot open webcam")
    while True:
        ok, frame = camera.read()
        if not ok: break
        label, probability = classifier.predict(frame)
        text = f"{label} ({probability:.2f})" if probability is not None else label
        cv2.putText(frame, text, (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 200, 0), 2)
        cv2.imshow("RPS gesture recognition", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"): break
    camera.release(); cv2.destroyAllWindows()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(); parser.add_argument("--model", default="ml/artifacts/rps/model.joblib"); parser.add_argument("--image"); parser.add_argument("--webcam", action="store_true")
    args = parser.parse_args(); classifier = RPSClassifier(args.model)
    if args.webcam: webcam(args.model)
    elif args.image:
        label, probability = classifier.predict(cv2.imread(args.image)); print({"gesture": label, "confidence": probability})
