# Topic 8 · Đối chiếu yêu cầu

| Yêu cầu | Thành phần |
|---|---|
| Preprocess hand images | `ml/preprocess.py` |
| Extract hand region/features | foreground + skin mask, HSV histogram, Hu moments, contour geometry trong `ml/features.py` |
| Classify gestures | SVM trong `ml/train.py` |
| Display prediction | `ml/inference.py --image` và `--webcam` |
| Classification accuracy | `metrics.json` và confusion matrix trong artifact |
| Test images/webcam | `ml/inference.py` |
| Position, scale, background, illumination | `ml/evaluate_conditions.py` |

## Ranh giới với game

`Game_App/typescript/src/cv` tiếp tục là pipeline runtime của Tetris. Pipeline Topic 8 là pipeline thực nghiệm Python, không thay thế các cử chỉ điều khiển Tetris hiện tại.
