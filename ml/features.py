"""Classical OpenCV features used by the RPS classifier."""

from __future__ import annotations

import cv2
import numpy as np

from .feature_schema import HIST_BINS, IMAGE_SIZE
from .preprocess import extract_hand, resize_square


def extract_features(image: np.ndarray) -> np.ndarray:
    crop, mask = extract_hand(image)
    crop = resize_square(crop, IMAGE_SIZE)
    mask = resize_square(mask, IMAGE_SIZE)
    mask_float = (mask.astype(np.float32) / 255.0).reshape(-1)

    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
    histograms = []
    for channel in range(3):
        hist, _ = np.histogram(hsv[:, :, channel], bins=HIST_BINS, range=(0, 256), weights=mask_float.reshape(IMAGE_SIZE, IMAGE_SIZE))
        histograms.append(hist / max(hist.sum(), 1.0))

    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    contour = max(contours, key=cv2.contourArea, default=None)
    if contour is None:
        hu = np.zeros(7, dtype=np.float32)
        geometry = np.zeros(4, dtype=np.float32)
    else:
        moments = cv2.moments(contour)
        hu = -np.sign(cv2.HuMoments(moments).ravel()) * np.log10(np.maximum(np.abs(cv2.HuMoments(moments).ravel()), 1e-12))
        area = cv2.contourArea(contour)
        x, y, w, h = cv2.boundingRect(contour)
        hull_area = max(cv2.contourArea(cv2.convexHull(contour)), 1.0)
        geometry = np.array([area / mask.size, w / max(h, 1), area / hull_area, area / max(w * h, 1)], dtype=np.float32)
    return np.concatenate((mask_float, np.concatenate(histograms), hu.astype(np.float32), geometry)).astype(np.float32)

