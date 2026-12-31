# Topic 8 · Nhận diện Rock–Paper–Scissors

Chương trình đoán đúng **98,9%** trên tập kiểm tra của bộ Rock–Paper–Scissors và **98,2%** trên 600 ảnh tay thật chưa từng thấy. Phần này chạy riêng bằng Python; game Tetris dùng bộ cử chỉ khác.

## Đối chiếu yêu cầu

| Yêu cầu | Cách làm | File |
|---|---|---|
| Tiền xử lý ảnh | Tách tay khỏi nền, bỏ cẳng tay, cắt ảnh vuông | `ml/preprocess.py` |
| Rút đặc trưng | HOG, 1.764 số cho mỗi ảnh | `ml/features.py` |
| Phân loại | PCA còn 150 chiều, rồi SVM nhân RBF | `ml/train.py` |
| Hiển thị kết quả | Tên cử chỉ và xác suất từng loại trên hình | `ml/inference.py` |
| Độ chính xác | Độ chính xác, precision, recall, F1, ma trận nhầm lẫn | `ml/artifacts/rps/metrics.json` |
| Thử bằng ảnh và webcam | `--image`, `--webcam` | `ml/inference.py` |
| Vị trí, khoảng cách, nền, ánh sáng | 9 điều kiện | `ml/evaluate_conditions.py` |

Cách chạy nằm trong [ml/README.md](../ml/README.md).

## Dữ liệu

| Bộ ảnh | Huấn luyện | Kiểm tra | Đặc điểm |
|---|---:|---:|---|
| Rock–Paper–Scissors (Laurence Moroney, TensorFlow Datasets) | 2.520 | 372 | Nền trắng, 7 bàn tay để học và 4 bàn tay để kiểm tra |
| Ảnh tay thật (trích từ HaGRIDv2) | 2.100 | 600 | Nền trong nhà, nhiều người, nhiều loại camera |

Người trong tập kiểm tra không có mặt trong tập huấn luyện.

## Các bước xử lý

1. **Tìm tay.** Trên nền trơn, máy so từng điểm ảnh với màu nền, giữ vùng lớn nhất rồi tìm lòng bàn tay để bỏ cẳng tay. Với webcam, người dùng đặt tay vào khung có sẵn, vì nền trong phòng quá phức tạp để tách tự động.
2. **HOG.** Ảnh được thu về 64 × 64 và chia ô 8 × 8. Mỗi ô ghi lại đường viền chạy theo hướng nào. HOG không dùng màu nên không phụ thuộc màu da.
3. **SVM.** Mỗi ảnh huấn luyện có thêm 3 bản biến đổi (lệch, xa gần, nghiêng, sáng tối, lật gương). Kết quả của SVM được đổi thành xác suất; dưới 60% thì chương trình báo chưa rõ.

## Kết quả

| Cách đo | Độ chính xác |
|---|---:|
| Tập kiểm tra Rock–Paper–Scissors, 372 ảnh | **98,9%** |
| Ảnh tay thật, 600 ảnh | **98,2%** |
| Lần lượt giấu từng bàn tay trong 7 bàn tay huấn luyện | 98,8% |

Ma trận nhầm lẫn: mỗi hàng là cử chỉ thật, mỗi cột là cử chỉ máy đoán.

| Rock–Paper–Scissors | paper | rock | scissors |
|---|---:|---:|---:|
| **paper** | 120 | 0 | 4 |
| **rock** | 0 | 124 | 0 |
| **scissors** | 0 | 0 | 124 |

| Ảnh tay thật | paper | rock | scissors |
|---|---:|---:|---:|
| **paper** | 195 | 0 | 5 |
| **rock** | 2 | 196 | 2 |
| **scissors** | 2 | 0 | 198 |

Lỗi hay gặp nhất là đoán bàn tay mở thành kéo.

### Hai thay đổi giúp nhiều nhất

| Phiên bản | Rock–Paper–Scissors | Ảnh tay thật |
|---|---:|---:|
| Bản đầu: màu da, histogram HSV, Hu moments | 64,5% | 33,3% |
| HOG, chỉ học ảnh nền trắng | 99,7% | 43,2% |
| HOG, học thêm ảnh tay thật | 98,9% | 98,2% |

- **Bỏ màu.** Tập huấn luyện chỉ có 7 bàn tay, nên đặc trưng màu khiến mô hình nhớ màu da thay vì hình dạng.
- **Học thêm ảnh thật.** Mô hình chỉ học ảnh nền trắng đạt điểm rất cao trên chính bộ ảnh đó nhưng gần như đoán mò trong phòng thật. Bản hiện tại chấp nhận giảm 0,8 điểm phần trăm ở bộ nền trắng để dùng được ngoài đời.

### Khi điều kiện thay đổi

Các điều kiện được tạo từ ảnh kiểm tra bằng cách dời khung, phóng to, đổi độ sáng, làm mờ hoặc ghép nền.

| Điều kiện | Rock–Paper–Scissors | Ảnh tay thật |
|---|---:|---:|
| Bình thường | 98,9% | 98,2% |
| Tay lệch trái | 99,7% | 90,0% |
| Tay lệch phải | 90,6% | 92,2% |
| Tay ở xa | 100% | 91,7% |
| Tay ở gần | 93,0% | 97,7% |
| Ánh sáng tối | 99,7% | 98,2% |
| Ánh sáng gắt | 89,8% | 92,5% |
| Ảnh mờ | 77,4% | 94,5% |
| Nền nhiều hoa văn (ghép) | 68,8% | – |

Ảnh tay thật vốn đã có nền phức tạp, nên không ghép thêm nền.

## Giới hạn

- Yếu nhất khi nền có hoa văn đậm ngay sau tay và khi ảnh mờ do tay chuyển động.
- Mỗi lần chỉ nhận một bàn tay, và chỉ biết ba cử chỉ. Giơ dáng tay khác thì máy vẫn có thể chọn dáng gần nhất.
- Các số trên đo từ ảnh có sẵn. Độ chính xác với webcam của nhóm cần đo riêng.
