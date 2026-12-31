"""Tìm vùng bàn tay và cắt thành ảnh vuông.

Có hai trường hợp:
- Ảnh nền trơn (bộ Rock–Paper–Scissors): tách tay khỏi nền rồi bỏ phần cẳng tay.
- Webcam hoặc nền phức tạp: người dùng đặt tay vào khung có sẵn, nên cắt đúng khung đó.
"""

from __future__ import annotations

import cv2
import numpy as np

# Cạnh khung bằng 1,5 lần bàn tay, để quanh tay còn một khoảng trống.
FRAME_SCALE = 1.5
WORKING_SIZE = 300

Box = tuple[float, float, float]
"""Khung vuông: tọa độ góc trên bên trái và độ dài cạnh."""


def to_bgr(image: np.ndarray) -> np.ndarray:
    if image is None or image.size == 0:
        raise ValueError("Không đọc được ảnh")
    return image if image.ndim == 3 else cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)


def background_distance(image: np.ndarray) -> np.ndarray:
    """Mỗi điểm ảnh khác màu nền bao nhiêu. Lấy màu nền ở mép trên và nửa trên của hai mép bên,
    vì cẳng tay luôn đi vào từ mép dưới."""
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB).astype(np.float32)
    half = lab.shape[0] // 2
    border = np.concatenate((lab[0], lab[:half, 0], lab[:half, -1]))
    distance = np.linalg.norm(lab - np.median(border, axis=0), axis=2)
    return cv2.GaussianBlur(np.clip(distance, 0, 255).astype(np.uint8), (5, 5), 0)


def has_plain_background(image: np.ndarray) -> bool:
    """Nền trơn thì gần hết mép ảnh có cùng một màu."""
    distance = background_distance(to_bgr(image))
    half = distance.shape[0] // 2
    border = np.concatenate((distance[0], distance[:half, 0], distance[:half, -1]))
    return float(np.mean(border < 25)) > 0.95


def hand_mask(image: np.ndarray) -> np.ndarray:
    """Mặt nạ trắng đen của bàn tay trên nền trơn; ngưỡng do phương pháp Otsu tự chọn."""
    distance = background_distance(image)
    otsu, _ = cv2.threshold(distance, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
    mask = np.where(distance > np.clip(otsu, 20, 60), 255, 0).astype(np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    mask = cv2.morphologyEx(cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel), cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    largest = max(contours, key=cv2.contourArea, default=None)
    hand = np.zeros_like(mask)
    if largest is not None:
        cv2.drawContours(hand, [largest], -1, 255, thickness=-1)
    return hand


def find_hand(image: np.ndarray) -> Box:
    """Khung vuông quanh bàn tay, không tính cẳng tay. Không thấy tay thì trả về cả ảnh."""
    height, width = image.shape[:2]
    scale = WORKING_SIZE / max(height, width)
    small = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    mask = hand_mask(small)
    if cv2.countNonZero(mask) < mask.size * 0.01:
        return whole_frame(image)

    # Lòng bàn tay là chỗ đặt vừa hình tròn lớn nhất. Cẳng tay cũng có thể rộng, nên chọn hình tròn cao nhất.
    padded = cv2.copyMakeBorder(mask, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    depth = cv2.distanceTransform(padded, cv2.DIST_L2, 5)[1:-1, 1:-1]
    top = int(np.nonzero((depth >= depth.max() * 0.85).any(axis=1))[0][0])
    band = depth[: int(top + depth.max()) + 1]
    palm_y = int(np.unravel_index(band.argmax(), band.shape)[0])
    wrist = int(palm_y + band.max() * 1.4)

    x, y, w, h = cv2.boundingRect(mask[:wrist])
    side = max(w, h) * FRAME_SCALE
    return (x + w / 2 - side / 2) / scale, (y + h / 2 - side / 2) / scale, side / scale


def whole_frame(image: np.ndarray) -> Box:
    """Hình vuông lớn nhất nằm giữa ảnh."""
    height, width = image.shape[:2]
    side = min(height, width)
    return (width - side) / 2, (height - side) / 2, float(side)


def crop(image: np.ndarray, box: Box, size: int = 128) -> np.ndarray:
    """Cắt khung rồi thu về ảnh vuông; phần nằm ngoài ảnh được tô màu của mép trên."""
    x, y, side = box
    left, top = max(0, int(-x) + 1), max(0, int(-y) + 1)
    right = max(0, int(x + side - image.shape[1]) + 1)
    bottom = max(0, int(y + side - image.shape[0]) + 1)
    edge = tuple(float(value) for value in np.median(image[0], axis=0))
    padded = cv2.copyMakeBorder(image, top, bottom, left, right, cv2.BORDER_CONSTANT, value=edge)
    x0, y0, length = round(x + left), round(y + top), max(1, round(side))
    return cv2.resize(padded[y0:y0 + length, x0:x0 + length], (size, size), interpolation=cv2.INTER_AREA)


def hand_image(image: np.ndarray, framed: bool | None = None) -> np.ndarray:
    """Ảnh vuông quanh bàn tay.

    `framed=True` khi tay đã nằm sẵn trong khung. Để `None` thì tự chọn theo nền của ảnh.
    """
    image = to_bgr(image)
    if framed is None:
        framed = not has_plain_background(image)
    return crop(image, whole_frame(image) if framed else find_hand(image))
