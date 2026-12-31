"""Đọc danh sách ảnh trong thư mục dạng `train/{rock,paper,scissors}` và `test/{rock,paper,scissors}`."""

from __future__ import annotations

import re
from pathlib import Path
from typing import NamedTuple

import cv2
import numpy as np

from .feature_schema import CLASSES

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp"}


class Sample(NamedTuple):
    path: Path
    label: str
    hand: str
    """Mã bàn tay. Các ảnh của cùng một bàn tay phải nằm cùng phía khi chia dữ liệu."""
    framed: bool
    """Ảnh đã được cắt theo khung đặt tay, nên không phải tìm tay nữa."""


def hand_id(path: Path) -> str:
    """Bộ Rock–Paper–Scissors đặt tên dạng `rock05ck01-119.png`: số 05 là mã bàn tay.
    Bộ ảnh thật có mỗi người một ảnh cho mỗi cử chỉ, nên lấy luôn tên file."""
    match = re.match(r"(?:test)?(?:rock|paper|scissors)(\d\d)", path.stem)
    return f"hand-{match[1]}" if match else path.stem


def discover(root: str | Path, split: str, framed: bool = False) -> list[Sample]:
    folder = Path(root) / split
    samples = [
        Sample(path, label, hand_id(path), framed)
        for label in CLASSES
        for path in sorted((folder / label).glob("*"))
        if path.suffix.lower() in IMAGE_EXTENSIONS
    ]
    if not samples:
        raise FileNotFoundError(f"Không có ảnh trong {folder}. Chạy: python -m ml.download_data")
    return samples


def read_image(path: str | Path) -> np.ndarray:
    # cv2.imread không mở được đường dẫn có dấu tiếng Việt trên Windows.
    image = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError(f"Không đọc được ảnh {path}")
    return image
