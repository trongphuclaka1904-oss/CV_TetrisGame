"""Đặc trưng HOG: mô tả hình dạng bàn tay bằng hướng của các đường viền.

Không dùng màu. Đặc trưng màu từng làm mô hình học thuộc màu da của vài bàn tay
trong tập huấn luyện thay vì học hình dạng, nên gặp người mới là nhận sai.
"""

from __future__ import annotations

import cv2
import numpy as np

from .feature_schema import CELL_SIZE, CELLS, IMAGE_SIZE, ORIENTATIONS


def orientation_histograms(gray: np.ndarray) -> np.ndarray:
    """Với mỗi ô 8 × 8: cộng độ mạnh của viền vào 9 nhóm hướng từ 0° đến 180°."""
    pixels = gray.astype(np.float32)
    dx = cv2.Sobel(pixels, cv2.CV_32F, 1, 0, ksize=1)
    dy = cv2.Sobel(pixels, cv2.CV_32F, 0, 1, ksize=1)
    strength = np.hypot(dx, dy)
    # Viền nằm giữa hai nhóm hướng thì chia cho cả hai, để tay hơi nghiêng không làm số liệu nhảy.
    position = np.degrees(np.arctan2(dy, dx)) % 180 / 180 * ORIENTATIONS
    lower = np.floor(position).astype(int)
    share = position - lower
    rows, cols = np.indices(gray.shape) // CELL_SIZE
    cell = (rows * CELLS + cols) * ORIENTATIONS
    size = CELLS * CELLS * ORIENTATIONS
    total = np.bincount((cell + lower % ORIENTATIONS).ravel(), (strength * (1 - share)).ravel(), size)
    total += np.bincount((cell + (lower + 1) % ORIENTATIONS).ravel(), (strength * share).ravel(), size)
    return total.reshape(CELLS, CELLS, ORIENTATIONS)


def extract_features(hand: np.ndarray) -> np.ndarray:
    """Ảnh vuông quanh bàn tay → véc-tơ HOG. Chuẩn hóa từng khối để sáng hay tối đều cho kết quả gần nhau."""
    gray = cv2.cvtColor(hand, cv2.COLOR_BGR2GRAY) if hand.ndim == 3 else hand
    cells = orientation_histograms(cv2.resize(gray, (IMAGE_SIZE, IMAGE_SIZE), interpolation=cv2.INTER_AREA))
    blocks = np.concatenate((cells[:-1, :-1], cells[1:, :-1], cells[:-1, 1:], cells[1:, 1:]), axis=2)
    blocks = blocks / (np.linalg.norm(blocks, axis=2, keepdims=True) + 0.25)
    # Chặn ở 0,2 để một đường viền quá đậm không lấn át phần còn lại.
    blocks = np.minimum(blocks, 0.2)
    blocks /= np.linalg.norm(blocks, axis=2, keepdims=True) + 1e-6
    return blocks.astype(np.float32).ravel()
