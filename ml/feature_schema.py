"""Feature contract shared by training and inference.

The feature vector is deliberately deterministic so a saved model can be
reproduced on a laptop without a deep-learning runtime.
"""

IMAGE_SIZE = 32
HIST_BINS = 16
FEATURE_VERSION = "rps-hsv-mask-v1"

FEATURE_NAMES = (
    tuple(f"mask_{row}_{col}" for row in range(IMAGE_SIZE) for col in range(IMAGE_SIZE))
    + tuple(f"hsv_{channel}_{index}" for channel in range(3) for index in range(HIST_BINS))
    + tuple(f"hu_{index}" for index in range(7))
    + ("area_ratio", "aspect_ratio", "solidity", "extent")
)

FEATURE_COUNT = len(FEATURE_NAMES)
