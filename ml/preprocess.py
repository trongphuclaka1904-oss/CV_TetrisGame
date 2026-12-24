"""Hand-region extraction for the Rock-Paper-Scissors dataset."""

from __future__ import annotations

import cv2
import numpy as np


def resize_square(image: np.ndarray, size: int = 32) -> np.ndarray:
    return cv2.resize(image, (size, size), interpolation=cv2.INTER_AREA)


def extract_hand(image: np.ndarray, padding: float = 0.12) -> tuple[np.ndarray, np.ndarray]:
    """Return a padded hand crop and its binary mask.

    The segmentation uses distance from the border background plus a skin-color
    cue. It falls back to the full frame when no reliable foreground contour is
    available, which keeps inference usable on webcam frames.
    """
    if image is None or image.size == 0:
        raise ValueError("image is empty")
    bgr = image if image.ndim == 3 else cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    border = np.concatenate((gray[0, :], gray[-1, :], gray[:, 0], gray[:, -1]))
    difference = cv2.absdiff(gray, np.full_like(gray, int(np.median(border))))
    _, foreground = cv2.threshold(difference, max(12, int(np.std(border) * 1.5)), 255, cv2.THRESH_BINARY)

    ycrcb = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb)
    skin = cv2.inRange(ycrcb, np.array([0, 130, 75], np.uint8), np.array([255, 190, 140], np.uint8))
    mask = cv2.bitwise_or(foreground, skin)
    kernel = np.ones((5, 5), np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    contour = max(contours, key=cv2.contourArea, default=None)
    if contour is None or cv2.contourArea(contour) < image.shape[0] * image.shape[1] * 0.01:
        mask = np.full(gray.shape, 255, np.uint8)
        x, y, w, h = 0, 0, image.shape[1], image.shape[0]
    else:
        mask = np.zeros_like(gray)
        cv2.drawContours(mask, [contour], -1, 255, thickness=-1)
        x, y, w, h = cv2.boundingRect(contour)

    pad_x, pad_y = int(w * padding), int(h * padding)
    x0, y0 = max(0, x - pad_x), max(0, y - pad_y)
    x1, y1 = min(image.shape[1], x + w + pad_x), min(image.shape[0], y + h + pad_y)
    return bgr[y0:y1, x0:x1], mask[y0:y1, x0:x1]
