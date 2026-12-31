<p align="center"><img src="assets/logo-vp-tetris.svg" alt="Logo VP" width="140"></p>

<h1 align="center">TETRIC GAME</h1>

<p align="center">Chơi Tetris bằng hai bàn tay trước webcam, hoặc bằng bàn phím.<br>
Nguyễn Tuấn Vỹ · Nguyễn Hoàng Trọng Phúc · Môn Computer Vision</p>

Tay trái đổi mặt khối, tay phải di chuyển và thả khối. Hình từ camera chỉ được xử lý trong trình duyệt, không gửi lên server. Người chơi đăng nhập thì điểm được lưu vào lịch sử và bảng xếp hạng.

## Chạy web

Cần Windows và Python 3.12. Mở PowerShell ở thư mục gốc:

```powershell
.\scripts\run_web.ps1
```

Lệnh này tự cài thư viện ở lần đầu, cập nhật dữ liệu rồi mở server tại http://127.0.0.1:8000. Nếu cổng 8000 đang được dự án khác dùng: `.\scripts\run_web.ps1 -Port 8001`.

Nếu Windows không cho chạy file `.ps1`, hãy chạy từng lệnh:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py runserver
```

Muốn bảng xếp hạng có sẵn người chơi mẫu khi trình bày:

```powershell
.venv\Scripts\python manage.py seed_demo          # chạy lại lúc nào cũng được
.venv\Scripts\python manage.py seed_demo --clear  # xóa dữ liệu mẫu, không đụng tài khoản thật
```

Camera chỉ mở được trên `localhost`, `127.0.0.1` hoặc HTTPS.

## Cách chơi

| Tay | Cử chỉ | Tác dụng |
|---|---|---|
| Trái | Một, hai hoặc ba ngón | Đổi mặt đang rơi với mặt trong ô 1, 2 hoặc 3 |
| Phải | Ngón trỏ nghiêng trái hoặc phải | Sang trái, sang phải |
| Phải | Nắm tay | Rơi nhanh |
| Phải | Mở bàn tay | Dừng lại |

Bàn phím: `←` `→` di chuyển, `↑` xoay, `↓` rơi nhanh, `Space` thả xuống đáy, `P` tạm dừng.

Người mới nên mở trang **Luyện cử chỉ** (`/practice/`) trước. Người thuận tay trái có thể bật **Đổi vai hai tay** trong Cài đặt.

## Máy nhận ra bàn tay thế nào

1. MediaPipe tìm 21 điểm mốc trên mỗi bàn tay, chạy ở luồng riêng nên game vẫn mượt.
2. Luật đếm ngón tay kết hợp với một mô hình nhóm tự huấn luyện để biết đó là cử chỉ nào.
3. Cử chỉ phải giữ ổn định vài khung hình mới thành lệnh trong game.

| Kết quả đo | |
|---|---|
| Nhận đúng dáng tay trong game, trên 4.800 bàn tay của người lạ | 98,9% |
| Topic 8, tập kiểm tra Rock–Paper–Scissors | 98,7% |
| Topic 8, 600 ảnh tay thật | 98,5% |
| Tốc độ hình khi chơi bằng camera, máy Radeon 780M | 144 hình/giây |

Cách đo và giới hạn: [dáng tay trong game](docs/hand-shape-model.md), [Topic 8](docs/topic8-hand-gesture.md). Các số này đo từ ảnh có sẵn; độ chính xác với webcam của nhóm được đo ở trang AI Lab.

## Sửa code

Cấu trúc thư mục nằm ở [project-structure.md](project-structure.md). Phần lớn web là Django. Riêng game và nhận diện tay viết bằng TypeScript trong `Game_App/typescript`, vì trình duyệt không chạy được Python. Sửa phần này cần Node 22.12 trở lên:

```powershell
cd Game_App\typescript
npm install
npm run watch     # tự build mỗi khi lưu file, tải lại trang để thấy thay đổi
npm run build     # chạy trước khi commit, rồi commit cả thư mục build
```

Chạy test:

```powershell
.venv\Scripts\python manage.py test                 # web Django
.venv\Scripts\python -m unittest ml.unit_tests      # học máy, cần cài ml/requirements.txt
cd Game_App\typescript; npm test                    # luật game và cử chỉ
```

GitHub cũng tự chạy cả ba bộ test này mỗi lần push.

| Biến môi trường | Mặc định | Ý nghĩa |
|---|---|---|
| `TETRIS_DATABASE` | `db.sqlite3` ở thư mục gốc | File dữ liệu |
| `DJANGO_DEBUG` | `1` | Đặt `0` khi đưa lên mạng |
| `DJANGO_SECRET_KEY` | Khóa chỉ dùng trên máy cá nhân | Bắt buộc đặt khóa riêng khi đưa lên mạng |

## Tài liệu

| Tài liệu | Dùng khi |
|---|---|
| [docs/dac-ta.md](docs/dac-ta.md) | Tra luật điều khiển, thông số game, dữ liệu, thiết kế |
| [docs/architecture.md](docs/architecture.md), [docs/api-contract.md](docs/api-contract.md) | Tìm hiểu các phần nối với nhau ra sao |
| [docs/topic8-hand-gesture.md](docs/topic8-hand-gesture.md), [docs/hand-shape-model.md](docs/hand-shape-model.md), [ml/README.md](ml/README.md) | Xem kết quả và chạy lại phần học máy |
| [docs/nghiem-thu.md](docs/nghiem-thu.md) | Xem các mục nghiệm thu đã đạt |
| [HUONG_DAN_TRINH_BAY.pdf](HUONG_DAN_TRINH_BAY.pdf), [KICH_BAN_DEMO.md](KICH_BAN_DEMO.md) | Chuẩn bị thuyết trình |
| [PHAN_CONG.md](PHAN_CONG.md), [BAN_GIAO_VY.md](BAN_GIAO_VY.md) | Xem việc của từng người |
