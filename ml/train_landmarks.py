"""Huấn luyện mô hình nhận dáng bàn tay cho game và so với cách dùng luật.

    python -m ml.train_landmarks

Dữ liệu là tọa độ 21 điểm mốc rút từ HaGRIDv2, có sẵn trong `ml/hand_landmarks.npz`.
Người trong tập train, val và test hoàn toàn khác nhau.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from .landmarks import COMMANDS, SHAPES, normalize, rule_shapes

DATA = Path(__file__).with_name("hand_landmarks.npz")
GAME_CV = Path(__file__).parent.parent / "Game_App/typescript/src/cv"
MODEL_FILE = GAME_CV / "handShapeModel.json"
EXAMPLES_FILE = GAME_CV / "__tests__/handShapeExamples.json"
RESULTS_FILE = Path(__file__).parent.parent / "docs/hand-shape-results.json"

# Giữ kết quả của luật, trừ khi mô hình cho nó ít hơn mức này. Chọn trên tập val.
RULE_SUPPORT = 0.1

# Ngón cái không tính, vì nhiều người không gập hẳn ngón này khi đếm một, hai.
SHAPE_OF_GESTURE = {
    "one": "ONE", "mute": "ONE", "thumb_index": "ONE",
    "two_up": "TWO", "peace": "TWO", "two_up_inverted": "TWO", "peace_inverted": "TWO",
    "three2": "TWO", "three_gun": "TWO",
    "three": "THREE",
    "fist": "FIST",
    "palm": "OPEN", "stop": "OPEN", "stop_inverted": "OPEN",
    "call": "OTHER", "four": "OTHER", "ok": "OTHER", "rock": "OTHER", "little_finger": "OTHER",
    "middle_finger": "OTHER", "three3": "OTHER", "grabbing": "OTHER", "grip": "OTHER", "no_gesture": "OTHER",
    # like, dislike và point không dùng: khó nói chúng nên là nắm tay, một ngón hay không là gì.
}


def load(split: str) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Tọa độ, dáng tay đúng và tên cử chỉ gốc."""
    with np.load(DATA) as data:
        chosen = (data["split"] == split) & np.isin(data["gesture"], list(SHAPE_OF_GESTURE))
        points, gestures = data["points"][chosen] / 4096, data["gesture"][chosen]
    return points, np.array([SHAPE_OF_GESTURE[name] for name in gestures]), gestures


def fit():
    points, shapes, _ = load("train")
    model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000))
    return model.fit(normalize(points), shapes)


def export(model) -> dict:
    """Gộp bước chuẩn hóa vào trọng số, để trình duyệt chỉ cần nhân và cộng."""
    scaler, logistic = model[0], model[1]
    weights = logistic.coef_ / scaler.scale_
    bias = logistic.intercept_ - weights @ scaler.mean_
    return {
        "shapes": list(logistic.classes_),
        "bias": np.round(bias, 4).tolist(),
        "weights": np.round(weights, 4).tolist(),
    }


def probabilities(exported: dict, points: np.ndarray) -> np.ndarray:
    scores = normalize(points) @ np.array(exported["weights"]).T + np.array(exported["bias"])
    scores = np.exp(scores - scores.max(axis=1, keepdims=True))
    return scores / scores.sum(axis=1, keepdims=True)


def model_shapes(exported: dict, points: np.ndarray) -> np.ndarray:
    return np.array(exported["shapes"])[probabilities(exported, points).argmax(axis=1)]


def combined_shapes(exported: dict, points: np.ndarray) -> np.ndarray:
    rules = rule_shapes(points)
    chance = probabilities(exported, points)
    support = chance[np.arange(len(points)), [exported["shapes"].index(shape) for shape in rules]]
    keep_rule = (rules != "OTHER") & (support >= RULE_SUPPORT)
    return np.where(keep_rule, rules, np.array(exported["shapes"])[chance.argmax(axis=1)])


def score(predicted: np.ndarray, truth: np.ndarray, gestures: np.ndarray) -> dict:
    percent = lambda hits: round(float(np.mean(hits)) * 100, 1)
    per_shape = {shape: percent(predicted[truth == shape] == shape) for shape in SHAPES
                 if shape != "OTHER" and (truth == shape).any()}
    result = {"per_shape": per_shape, "average": round(float(np.mean(list(per_shape.values()))), 1)}
    if (truth == "OTHER").any():
        gives_command = np.isin(predicted, COMMANDS)
        result["wrong_command_on_other_poses"] = percent(gives_command[truth == "OTHER"])
        result["wrong_command_on_resting_hand"] = percent(gives_command[gestures == "no_gesture"])
    return result


def compare(exported: dict) -> dict:
    results = {}
    for split in ("val", "test", "browser", "browser_rotated"):
        points, truth, gestures = load(split)
        ways = {"rules": rule_shapes(points), "model": model_shapes(exported, points),
                "combined": combined_shapes(exported, points)}
        results[split] = {"hands": len(points), **{name: score(way, truth, gestures) for name, way in ways.items()}}
    return results


def examples(exported: dict, per_shape: int = 12) -> list[dict]:
    """Vài bàn tay thật kèm đáp án của bản Python, để kiểm thử bản TypeScript trong game."""
    points, truth, _ = load("browser")
    chosen = np.concatenate([np.flatnonzero(truth == shape)[:per_shape] for shape in SHAPES])
    chance = probabilities(exported, points[chosen])
    return [{
        "truth": str(truth[index]),
        "rule": str(rule_shapes(points[index:index + 1])[0]),
        "combined": str(combined_shapes(exported, points[index:index + 1])[0]),
        "probabilities": np.round(chance[row], 4).tolist(),
        "points": np.round(points[index], 3).tolist(),
    } for row, index in enumerate(chosen)]


if __name__ == "__main__":
    trained = export(fit())
    MODEL_FILE.write_text(json.dumps(trained) + "\n", encoding="utf-8")
    EXAMPLES_FILE.write_text(json.dumps(examples(trained)) + "\n", encoding="utf-8")
    comparison = compare(trained)
    RESULTS_FILE.write_text(json.dumps(comparison, indent=2) + "\n", encoding="utf-8")
    for split, result in comparison.items():
        print(f"\n{split}: {result['hands']} bàn tay")
        for way, name in (("rules", "Luật"), ("model", "Mô hình"), ("combined", "Kết hợp")):
            numbers = result[way]
            print(f"  {name:8} nhận đúng {numbers['average']}%  lệnh nhầm khi làm dáng khác "
                  f"{numbers.get('wrong_command_on_other_poses', '–')}%  khi tay nghỉ "
                  f"{numbers.get('wrong_command_on_resting_hand', '–')}%")
