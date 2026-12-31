"""Quy ước đặc trưng dùng chung cho lúc huấn luyện và lúc nhận diện."""

IMAGE_SIZE = 64
CELL_SIZE = 8
ORIENTATIONS = 9
CELLS = IMAGE_SIZE // CELL_SIZE

# Mỗi khối gồm 2 × 2 ô, các khối chồng lên nhau một nửa.
FEATURE_COUNT = (CELLS - 1) ** 2 * 4 * ORIENTATIONS

# Đổi tên này khi đổi cách tính, để mô hình cũ không bị dùng nhầm với đặc trưng mới.
FEATURE_VERSION = "rps-hog-v2"

CLASSES = ("paper", "rock", "scissors")
