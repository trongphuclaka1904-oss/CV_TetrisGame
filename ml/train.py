"""Train and evaluate the classical RPS classifier.

Example
-------
python -m ml.train --data data/rock_paper_scissors --artifacts ml/artifacts/rps
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import joblib
import numpy as np
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from .dataset import discover
from .feature_schema import FEATURE_COUNT, FEATURE_VERSION
from .features import extract_features


def load_rows(rows):
    features, labels, paths = [], [], []
    for path, label in rows:
        image = cv2.imread(str(path))
        if image is None:
            continue
        features.append(extract_features(image)); labels.append(label); paths.append(str(path))
    if not features:
        raise ValueError("No readable images")
    return np.vstack(features), np.array(labels), paths


def train(data: str, artifacts: str, seed: int = 42) -> dict:
    rows = discover(data, "train") if (Path(data) / "train").exists() else discover(data)
    x, y, paths = load_rows(rows)
    test_rows = discover(data, "test") if (Path(data) / "test").exists() else []
    if test_rows:
        x_test, y_test, _ = load_rows(test_rows)
        x_train, y_train = x, y
    else:
        x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=seed, stratify=y)
    model = Pipeline([("scale", StandardScaler()), ("classifier", SVC(kernel="rbf", C=10, gamma="scale", probability=True, random_state=seed))])
    model.fit(x_train, y_train)
    prediction = model.predict(x_test)
    labels = sorted(set(y))
    metrics = {"accuracy": float(accuracy_score(y_test, prediction)), "classes": labels, "confusion_matrix": confusion_matrix(y_test, prediction, labels=labels).tolist(), "report": classification_report(y_test, prediction, labels=labels, output_dict=True, zero_division=0), "feature_count": FEATURE_COUNT, "feature_version": FEATURE_VERSION, "train_images": len(y_train), "test_images": len(y_test)}
    destination = Path(artifacts); destination.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, destination / "model.joblib")
    (destination / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    (destination / "metadata.json").write_text(json.dumps({"feature_version": FEATURE_VERSION, "classes": labels}, indent=2), encoding="utf-8")
    return metrics


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True); parser.add_argument("--artifacts", default="ml/artifacts/rps")
    args = parser.parse_args(); print(json.dumps(train(args.data, args.artifacts), indent=2))
