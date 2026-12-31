"""Nhận dáng bàn tay từ 21 điểm mốc: cách dùng luật và phần chuẩn bị số liệu cho mô hình.

Bản dùng trong game nằm ở `Game_App/typescript/src/cv/handShape.ts`; hai bản phải cho cùng kết quả.
"""

from __future__ import annotations

import numpy as np

SHAPES = ("FIST", "ONE", "OPEN", "OTHER", "THREE", "TWO")
COMMANDS = ("ONE", "TWO", "THREE", "FIST")
"""Các dáng tay làm khối xoay, đi ngang hoặc rơi. OPEN chỉ dừng lệnh nên nhận nhầm cũng không hại."""

WRIST, INDEX_MCP, MIDDLE_MCP, PINKY_MCP = 0, 5, 9, 17
FINGERS = ((6, 8), (10, 12), (14, 16), (18, 20))
EXTENDED_RATIO = 1.1


def distance(points: np.ndarray, a: int, b: int) -> np.ndarray:
    return np.linalg.norm(points[:, a] - points[:, b], axis=1)


def rule_shapes(points: np.ndarray) -> np.ndarray:
    """Cách cũ: ngón duỗi khi đầu ngón xa cổ tay hơn khớp giữa ít nhất 10%."""
    extended = np.stack([
        distance(points, tip, WRIST) > distance(points, joint, WRIST) * EXTENDED_RATIO for joint, tip in FINGERS
    ], axis=1)
    thumb = distance(points, 4, PINKY_MCP) > distance(points, 3, PINKY_MCP)
    code = extended @ np.array([8, 4, 2, 1])
    shapes = np.full(len(points), "OTHER", dtype="U5")
    for value, name in ((8, "ONE"), (12, "TWO"), (14, "THREE"), (0, "FIST")):
        shapes[code == value] = name
    shapes[(code == 15) & thumb] = "OPEN"
    return shapes


def normalize(points: np.ndarray) -> np.ndarray:
    """Đưa mọi bàn tay về cùng vị trí, cỡ, hướng và cùng một bên, chỉ còn lại dáng tay.

    Gốc tọa độ ở cổ tay, lòng bàn tay hướng thẳng lên, ngón út luôn nằm bên phải.
    """
    moved = points - points[:, :1]
    palm = moved[:, MIDDLE_MCP]
    length = np.maximum(np.linalg.norm(palm, axis=1), 1e-6)
    size = np.maximum(length, distance(points, INDEX_MCP, PINKY_MCP))
    up = palm / length[:, None]
    across = moved[..., 1] * up[:, 0, None] - moved[..., 0] * up[:, 1, None]
    along = moved[..., 0] * up[:, 0, None] + moved[..., 1] * up[:, 1, None]
    side = np.where(across[:, PINKY_MCP] >= across[:, INDEX_MCP], 1, -1)
    across = across * side[:, None]
    # Bỏ cổ tay vì luôn bằng 0; còn lại 20 điểm × 2 tọa độ.
    return np.concatenate((across[:, 1:], along[:, 1:]), axis=1) / size[:, None]
