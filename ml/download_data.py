"""Tải hai bộ ảnh dùng cho Topic 8 vào thư mục `data/` (khoảng 550 MB, chạy vài phút).

    python -m ml.download_data

1. Rock–Paper–Scissors của Laurence Moroney, công bố trên TensorFlow Datasets: 2.892 ảnh bàn tay trên nền trắng.
   https://www.tensorflow.org/datasets/catalog/rock_paper_scissors
2. 2.700 ảnh tay thật lấy từ HaGRIDv2 (CC BY-SA 4.0): nền phức tạp, nhiều người, nhiều loại camera.
   https://github.com/hukenovs/hagrid
   Kho gốc nặng 119 GB nên chỉ tải đúng các ảnh liệt kê trong `ml/real_hands.csv`, rồi cắt quanh bàn tay.
"""

from __future__ import annotations

import csv
import http.client
import io
import struct
import threading
import urllib.request
import zipfile
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np

from .feature_schema import CLASSES
from .preprocess import FRAME_SCALE
from .train import REAL_DATA, RPS_DATA

RPS_ARCHIVES = {
    "train": "https://storage.googleapis.com/download.tensorflow.org/data/rps.zip",
    "test": "https://storage.googleapis.com/download.tensorflow.org/data/rps-test-set.zip",
}
REAL_LIST = Path(__file__).with_name("real_hands.csv")
REAL_HOST = "rndml-team-cv.obs.ru-moscow-1.hc.sbercloud.ru"
REAL_ARCHIVE = "/datasets/hagrid_v2/hagridv2_512.zip"
REAL_SIZE = 300
connections = threading.local()


def download_rps() -> None:
    for split, url in RPS_ARCHIVES.items():
        folder = Path(RPS_DATA) / split
        if folder.exists():
            print(f"Đã có {folder}")
            continue
        print(f"Đang tải {url}")
        with urllib.request.urlopen(url) as response:
            archive = zipfile.ZipFile(io.BytesIO(response.read()))
        for name in archive.namelist():
            # Chỉ lấy tên file, không tin đường dẫn ghi trong file nén.
            parts = name.replace("\\", "/").split("/")
            if len(parts) == 3 and parts[1] in CLASSES and parts[2].endswith(".png"):
                (folder / parts[1]).mkdir(parents=True, exist_ok=True)
                (folder / parts[1] / parts[2]).write_bytes(archive.read(name))


def read_range(start: int, length: int) -> bytes:
    """Đọc một đoạn của kho ảnh. Mỗi luồng giữ một kết nối để không phải bắt tay lại từ đầu."""
    for _ in range(4):
        try:
            if not hasattr(connections, "real"):
                connections.real = http.client.HTTPSConnection(REAL_HOST, timeout=30)
            headers = {"Range": f"bytes={start}-{start + length - 1}"}
            connections.real.request("GET", REAL_ARCHIVE, headers=headers)
            response = connections.real.getresponse()
            data = response.read()
            if response.status == 206:
                return data
        except (OSError, http.client.HTTPException):
            pass
        if hasattr(connections, "real"):
            connections.real.close()
            del connections.real
    raise OSError("Không tải được ảnh từ kho HaGRID")


def read_real_photo(row: dict) -> np.ndarray:
    size = int(row["bytes"])
    data = read_range(int(row["offset"]), size + 1024)
    # Phần đầu của mỗi file trong zip: 30 byte cố định, rồi tên file và phần mở rộng.
    name_length, extra_length = struct.unpack("<HH", data[26:30])
    if row["image"] not in data[30:30 + name_length].decode("utf-8", "replace"):
        raise ValueError("Kho HaGRID đã thay đổi, danh sách ảnh không còn đúng")
    start = 30 + name_length + extra_length
    photo = zlib.decompressobj(-15).decompress(data[start:start + size])
    return cv2.imdecode(np.frombuffer(photo, np.uint8), cv2.IMREAD_COLOR)


def download_real_photo(row: dict) -> bool:
    target = Path(REAL_DATA) / row["split"] / row["label"] / f"{row['gesture']}-{row['image']}.jpg"
    if target.exists():
        return True
    try:
        photo = read_real_photo(row)
    except (OSError, ValueError, zlib.error) as problem:
        print(f"Bỏ qua {target.name}: {problem}")
        return False
    height, width = photo.shape[:2]
    x, y, w, h = (float(row[key]) * size for key, size in
                  (("x", width), ("y", height), ("width", width), ("height", height)))
    side = round(max(w, h) * FRAME_SCALE)
    left, top = round(x + w / 2 - side / 2), round(y + h / 2 - side / 2)
    # Thêm viền đen để cắt được cả khi khung lấn ra ngoài ảnh.
    padded = cv2.copyMakeBorder(photo, side, side, side, side, cv2.BORDER_CONSTANT)
    hand = padded[top + side:top + 2 * side, left + side:left + 2 * side]
    shrink = cv2.INTER_AREA if side > REAL_SIZE else cv2.INTER_CUBIC
    target.parent.mkdir(parents=True, exist_ok=True)
    encoded = cv2.imencode(".jpg", cv2.resize(hand, (REAL_SIZE, REAL_SIZE), interpolation=shrink))[1]
    target.write_bytes(encoded.tobytes())
    return True


def download_real() -> None:
    with REAL_LIST.open(encoding="utf-8") as stream:
        rows = list(csv.DictReader(stream))
    print(f"Đang tải {len(rows)} ảnh tay thật")
    with ThreadPoolExecutor(12) as pool:
        done = sum(pool.map(download_real_photo, rows))
    print(f"Đã có {done}/{len(rows)} ảnh trong {REAL_DATA}")


if __name__ == "__main__":
    download_rps()
    download_real()
