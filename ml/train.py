"""Huấn luyện và chấm điểm bộ phân loại Rock–Paper–Scissors.

    python -m ml.train
    python -m ml.train --no-real     # chỉ học bộ ảnh nền trắng, để thấy ảnh thật giúp được bao nhiêu
"""

from __future__ import annotations

import argparse
import json
import zlib
from pathlib import Path

import cv2
import joblib
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.decomposition import PCA
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from .dataset import Sample, discover, read_image
from .feature_schema import CLASSES, FEATURE_COUNT, FEATURE_VERSION
from .features import extract_features
from .preprocess import crop, find_hand, whole_frame

RPS_DATA = "data/rock_paper_scissors"
REAL_DATA = "data/real_hands"
ARTIFACTS = "ml/artifacts/rps"
COPIES = 3
"""Số bản biến đổi thêm của mỗi ảnh huấn luyện."""


def vary(image: np.ndarray, box, rng: np.random.Generator) -> np.ndarray:
    """Một biến thể của ảnh: tay lệch khỏi giữa khung, xa hay gần hơn, hơi nghiêng, sáng tối khác, hoặc là tay kia."""
    x, y, side = box
    size = side * rng.uniform(0.85, 1.25)
    x += (side - size) / 2 + rng.uniform(-0.12, 0.12) * side
    y += (side - size) / 2 + rng.uniform(-0.12, 0.12) * side
    turn = cv2.getRotationMatrix2D((x + size / 2, y + size / 2), rng.uniform(-15, 15), 1)
    height, width = image.shape[:2]
    varied = crop(cv2.warpAffine(image, turn, (width, height), borderMode=cv2.BORDER_REPLICATE), (x, y, size))
    if rng.random() < 0.5:
        varied = varied[:, ::-1]
    return cv2.convertScaleAbs(varied, alpha=rng.uniform(0.6, 1.3), beta=rng.uniform(-25, 25))


def features_of(sample: Sample, copies: int) -> np.ndarray:
    image = read_image(sample.path)
    box = whole_frame(image) if sample.framed else find_hand(image)
    # Hạt giống lấy từ tên file, để chạy lại lần nào cũng ra đúng kết quả cũ.
    rng = np.random.default_rng(zlib.crc32(sample.path.name.encode()))
    pictures = [crop(image, box)] + [vary(image, box, rng) for _ in range(copies)]
    return np.stack([extract_features(picture) for picture in pictures])


def load(samples: list[Sample], copies: int = 0):
    """Trả về đặc trưng, nhãn và mã bàn tay; mỗi ảnh có `1 + copies` dòng liền nhau."""
    rows = joblib.Parallel(n_jobs=-2)(joblib.delayed(features_of)(sample, copies) for sample in samples)
    labels = np.repeat([sample.label for sample in samples], 1 + copies)
    hands = np.repeat([sample.hand for sample in samples], 1 + copies)
    return np.concatenate(rows), labels, hands


def build_svm():
    # PCA giữ lại 150 chiều quan trọng nhất: bớt nhiễu và chạy nhanh hơn nhiều so với 1.764 chiều.
    # Dùng cách tính chính xác, vì cách gần đúng cho kết quả hơi khác nhau tùy số luồng của máy.
    return make_pipeline(StandardScaler(), PCA(150, svd_solver="covariance_eigh"), SVC(kernel="rbf", C=5, gamma="scale"))


def cross_validate(x, y, hands) -> float:
    """Lần lượt giấu từng bàn tay trong bộ RPS, học từ phần còn lại rồi đoán bàn tay đã giấu."""
    is_rps = np.char.startswith(hands, "hand-")
    names = np.unique(hands[is_rps])
    original = np.arange(len(y)) % (1 + COPIES) == 0

    def score(name):
        hidden = hands == name
        model = build_svm().fit(x[~hidden], y[~hidden])
        return accuracy_score(y[hidden & original], model.predict(x[hidden & original]))

    return float(np.mean(joblib.Parallel(n_jobs=4)(joblib.delayed(score)(name) for name in names)))


def evaluate(model, samples: list[Sample]) -> dict:
    x, y, _ = load(samples)
    predicted = model.predict(x)
    report = classification_report(y, predicted, labels=CLASSES, output_dict=True, zero_division=0)
    return {
        "images": len(y),
        "accuracy": round(float(accuracy_score(y, predicted)), 4),
        "confusion_matrix": confusion_matrix(y, predicted, labels=CLASSES).tolist(),
        "per_class": {name: {key: round(report[name][key], 4) for key in ("precision", "recall", "f1-score")}
                      for name in CLASSES},
    }


def train(rps: str = RPS_DATA, real: str = REAL_DATA, artifacts: str = ARTIFACTS, learn_real: bool = True) -> dict:
    has_real = Path(real).exists()
    samples = discover(rps, "train") + (discover(real, "train", framed=True) if has_real and learn_real else [])
    x, y, hands = load(samples, COPIES)
    folds = list(GroupKFold(5).split(x, y, hands))
    # SVM chỉ cho biết khoảng cách tới ranh giới; bước hiệu chỉnh đổi nó thành xác suất.
    model = CalibratedClassifierCV(build_svm(), cv=folds, ensemble=False, n_jobs=4).fit(x, y)
    metrics = {
        "feature_version": FEATURE_VERSION,
        "feature_count": FEATURE_COUNT,
        "classes": list(CLASSES),
        "train_images": len(samples),
        "train_rows_with_variations": len(y),
        "cross_validation_by_hand": round(cross_validate(x, y, hands), 4),
        "rps_test": evaluate(model, discover(rps, "test")),
    }
    if has_real:
        metrics["real_photos_test"] = evaluate(model, discover(real, "test", framed=True))
    destination = Path(artifacts)
    destination.mkdir(parents=True, exist_ok=True)
    joblib.dump({"feature_version": FEATURE_VERSION, "model": model}, destination / "model.joblib", compress=3)
    (destination / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    return metrics


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", default=RPS_DATA, help="bộ ảnh Rock–Paper–Scissors")
    parser.add_argument("--real", default=REAL_DATA, help="ảnh tay thật")
    parser.add_argument("--no-real", action="store_true", help="không học ảnh tay thật")
    parser.add_argument("--artifacts", default=ARTIFACTS)
    args = parser.parse_args()
    print(json.dumps(train(args.data, args.real, args.artifacts, not args.no_real), indent=2))
