"""Thống kê dữ liệu trước khi huấn luyện: mỗi loại có bao nhiêu ảnh, của bao nhiêu bàn tay.

    python -m ml.profiling
"""

from __future__ import annotations

from collections import Counter
from pathlib import Path

from .dataset import Sample, discover
from .feature_schema import CLASSES
from .train import REAL_DATA, RPS_DATA


def count(samples: list[Sample]) -> dict:
    images = Counter(sample.label for sample in samples)
    return {"images": len(samples), "hands": len({sample.hand for sample in samples}),
            **{name: images[name] for name in CLASSES}}


if __name__ == "__main__":
    print(f"{'Bộ ảnh':36}{'Ảnh':>7}{'Bàn tay':>10}" + "".join(f"{name:>10}" for name in CLASSES))
    for root in (RPS_DATA, REAL_DATA):
        if not Path(root).exists():
            print(f"{root}: chưa có, chạy python -m ml.download_data")
            continue
        for split in ("train", "test"):
            print(f"{root + '/' + split:36}" + "".join(
                f"{value:>{width}}" for value, width in zip(count(discover(root, split)).values(), (7, 10, 10, 10, 10))))
