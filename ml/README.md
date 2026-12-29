# Topic 8 · Hand Gesture Recognition

Pipeline độc lập cho Rock–Paper–Scissors. Runtime game trong `Game_App/typescript/src/cv` vẫn giữ nguyên và dùng MediaPipe. Pipeline này phục vụ phần yêu cầu học thuật của Topic 8 bằng OpenCV và scikit-learn.

## Cấu trúc dữ liệu

Đặt dataset TensorFlow theo dạng:

```text
data/rock_paper_scissors/
├── train/{rock,paper,scissors}/*.png
└── test/{rock,paper,scissors}/*.png
```

## Chạy

```powershell
.venv\Scripts\python -m pip install -r ml/requirements.txt
.venv\Scripts\python -m ml.train --data data/rock_paper_scissors --artifacts ml/artifacts/rps
.venv\Scripts\python -m ml.profiling --data data/rock_paper_scissors
.venv\Scripts\python -m ml.inference --model ml/artifacts/rps/model.joblib --image path/to/image.png
.venv\Scripts\python -m ml.inference --model ml/artifacts/rps/model.joblib --webcam
.venv\Scripts\python -m ml.evaluate_conditions --model ml/artifacts/rps/model.joblib --data data/rock_paper_scissors
```

`train.py` tách vùng tay bằng mask foreground/skin, chuẩn hóa crop về 32×32, trích mask, histogram HSV, Hu moments và hình học contour, sau đó huấn luyện SVM. `evaluate_conditions.py` ghi accuracy riêng cho vị trí, scale và illumination. Không ghi kết quả accuracy trước khi chạy trên dataset thật.
