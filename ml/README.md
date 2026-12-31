# Phần học máy

Thư mục này có hai mô hình độc lập:

| Mô hình | Dùng ở đâu | Đầu vào | Cách học |
|---|---|---|---|
| Rock–Paper–Scissors (Topic 8) | Chạy riêng bằng Python | Ảnh bàn tay | HOG + SVM |
| Dáng tay cho game | Trang Chơi, Luyện cử chỉ và AI Lab | 21 điểm mốc của MediaPipe | Hồi quy logistic, kết hợp với luật |

Số liệu và giải thích của Topic 8 nằm ở [docs/topic8-hand-gesture.md](../docs/topic8-hand-gesture.md), của dáng tay trong game ở [docs/hand-shape-model.md](../docs/hand-shape-model.md).

## Chạy Topic 8

Một lệnh cho tất cả: cài thư viện, tải dữ liệu, huấn luyện và đo. Lần đầu cần mạng, khoảng 550 MB.

```powershell
.\scripts\train_rps.ps1
```

Thử với webcam. Đặt một bàn tay vào khung vuông bên phải hình, nhấn `Q` để thoát:

```powershell
.venv\Scripts\python -m ml.inference --webcam
```

Chạy riêng từng bước:

```powershell
.venv\Scripts\python -m pip install -r ml/requirements.txt
.venv\Scripts\python -m ml.download_data          # tải vào data/
.venv\Scripts\python -m ml.profiling              # đếm ảnh và bàn tay
.venv\Scripts\python -m ml.train                  # mô hình và metrics.json vào ml/artifacts/rps/
.venv\Scripts\python -m ml.evaluate_conditions    # conditions.csv vào ml/artifacts/rps/
.venv\Scripts\python -m ml.inference --image duong\dan\anh.png
```

`data/` và `ml/artifacts/` không nằm trong Git, vì dữ liệu có ảnh người thật và ai cũng tạo lại được bằng các lệnh trên.

## Huấn luyện lại mô hình dáng tay của game

Không cần tải gì thêm, vì tọa độ điểm mốc đã có sẵn trong `hand_landmarks.npz`:

```powershell
.venv\Scripts\python -m ml.train_landmarks
cd Game_App\typescript
npm run build
```

Lệnh này ghi lại `handShapeModel.json` cho game, bộ ví dụ cho Vitest và `docs/hand-shape-results.json`.

## Test

```powershell
.venv\Scripts\python -m unittest ml.unit_tests
```

Test dùng ảnh vẽ sẵn, nên chạy được khi chưa tải dữ liệu.

## Các file

| File | Việc |
|---|---|
| `download_data.py` | Tải hai bộ ảnh; ảnh thật lấy theo danh sách `real_hands.csv` |
| `dataset.py`, `profiling.py` | Đọc danh sách ảnh, đếm ảnh |
| `preprocess.py` | Tách tay khỏi nền, bỏ cẳng tay, cắt ảnh vuông |
| `features.py`, `feature_schema.py` | Tính đặc trưng HOG |
| `train.py`, `evaluate_conditions.py`, `inference.py` | Huấn luyện, đo theo điều kiện, nhận diện |
| `landmarks.py`, `train_landmarks.py` | Mô hình dáng tay cho game |
| `hand_landmarks.LICENSE.txt` | Nguồn và giấy phép của dữ liệu HaGRIDv2 |
