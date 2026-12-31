# Bàn giao cho Vỹ · TETRIC GAME

Cập nhật 31/12/2026, theo nhánh `FIxPython`. Mới so với lần trước: mục 3.

Dự án đã chuyển sang Django, cùng cấu trúc với hai project trước của nhóm. `backend/` (FastAPI) và `frontend/` (React) không còn nữa. Mọi trang và chức năng Vỹ đã làm vẫn còn, chỉ đổi chỗ và cách viết.

**Bốn điều cần biết trước khi code**

1. Chạy web bằng `manage.py runserver`, không cần Node. Các bước cài đặt nằm ở đầu [README.MD](README.MD).
2. Tài khoản và điểm trong `backend/tetris.sqlite3` cũ không chuyển sang. Đăng ký lại sau khi chạy `manage.py migrate`.
3. Lấy code mới về thì chạy `manage.py migrate` một lần, vì bảng cài đặt có thêm một cột.
4. Đừng sửa file trong `Game_App/static/Game_App/build/`. Đó là bản build từ `Game_App/typescript/`.

## 1. Phần của Vỹ giờ nằm ở đâu

| Trước đây | Bây giờ |
|---|---|
| `backend/app/api/auth.py`, `services/auth_service.py` | [Account_App/views.py](Account_App/views.py), [forms.py](Account_App/forms.py) và phần đăng nhập có sẵn của Django |
| `backend/app/api/settings.py`, `profile.py` | [Account_App/api.py](Account_App/api.py) |
| `backend/app/api/matches.py` | `save_match` trong [Game_App/views.py](Game_App/views.py) |
| `backend/app/api/leaderboard.py` | [Game_App/ranking.py](Game_App/ranking.py) |
| `backend/migrations/001_initial.sql` | [Account_App/models.py](Account_App/models.py), [Game_App/models.py](Game_App/models.py) |
| `App.tsx`, `Header`, `Sidebar`, `Footer`, `Icon` | [templates/base.html](templates/base.html), [templates/includes/](templates/includes) và [static/js/app.js](static/js/app.js) |
| `HomePage`, `GuidePage`, `NotFoundPage` | [User_Guide_App/templates/](User_Guide_App/templates/User_Guide_App), [templates/404.html](templates/404.html) |
| `LoginPage`, `RegisterPage`, `ProfilePage`, `SettingsPage` | [Account_App/templates/](Account_App/templates/Account_App) |
| `HistoryPage`, `LeaderboardPage` | [Game_App/templates/](Game_App/templates/Game_App) |
| `global.css`, `tokens.css` | [static/css/](static/css) |

## 2. Những chỗ đã đổi khi chuyển

- **Cài đặt:** tài khoản mới không còn gặp lỗi 500, độ nhạy mặc định là 0.60. Khách chỉ đổi được chế độ màu, các mục khác khóa cho tới khi đăng nhập.
- **Bảng xếp hạng:** lọc đúng tuần này (từ thứ Hai) và tháng này. Bằng điểm thì xếp ai chơi ngắn hơn, rồi ai đạt sớm hơn.
- **Khách:** đầu trang hiện nút Đăng nhập thay cho tên "An".
- **Hồ sơ:** ngày tham gia lấy từ tài khoản, không còn ghi cứng.
- **Giảm chuyển động:** trước đây chỉ lưu, giờ có tác dụng.
- **Hướng dẫn:** viết lại theo luật ở mục 5.
- **API:** đăng ký, đăng nhập, đăng xuất, đổi tên, lịch sử và bảng xếp hạng không còn địa chỉ `/api` riêng vì trang Django đọc thẳng dữ liệu. Các địa chỉ còn lại ở [docs/api-contract.md](docs/api-contract.md).

## 3. Những chỗ Phúc vừa sửa trong phần của Vỹ

- **Đăng nhập:** sai mật khẩu 5 lần thì tài khoản đó bị khóa 5 phút trên máy đang thử. Mật khẩu quá phổ biến, chỉ gồm chữ số hoặc quá giống tên đăng nhập bị từ chối.
- **Lưu trận:** server từ chối kết quả mà luật chơi không thể tạo ra, ví dụ 2 tỉ điểm trong 1 giây.
- **Lịch sử:** chia trang, mỗi trang 20 trận.
- **Bảng xếp hạng:** có thêm bộ lọc Camera và Bàn phím.
- **Dữ liệu mẫu (`V-02`):** `manage.py seed_demo` tạo 8 người chơi, `--clear` để xóa. Lệnh này không đụng tới tài khoản thật.
- **Cài đặt:** có thêm **Đổi vai hai tay** cho người thuận tay trái.
- **Giao diện:** chỉnh màu chữ ở những chỗ khó đọc, font IBM Plex Sans nằm sẵn trong dự án nên không cần mạng, thẻ AI Lab ở Trang chủ bấm được.
- **Trang mới:** `/practice/` cho người mới luyện 7 cử chỉ, mở từ trang Hướng dẫn hoặc trang Chơi.
- **GitHub:** mỗi lần push, GitHub tự chạy toàn bộ test. Thấy dấu ✗ đỏ thì mở ra xem test nào hỏng trước khi gộp.
- **Thư mục `.project-backup/`** không còn nằm trong Git. Khi lấy code mới về, thư mục này sẽ biến mất trên máy Vỹ; cần giữ thì chép ra chỗ khác trước.

## 4. Cách sửa thường gặp

| Muốn sửa | Làm |
|---|---|
| Chữ hoặc bố cục một trang | Sửa template rồi tải lại trang |
| Màu | [static/css/tokens.css](static/css/tokens.css), có cả bản sáng và tối |
| Thêm icon | Bỏ SVG vào `static/icons/`, gọi `{% include 'includes/icon.html' with name='ten-file' %}` |
| Thêm cột dữ liệu | Sửa `models.py`, chạy `manage.py makemigrations` và `migrate`, commit cả file migration |
| Kiểm tra trước khi commit | `manage.py test` |

## 5. Luật điều khiển hiện tại

SVG `guide-page` và `play-page` vẫn vẽ bộ cử chỉ cũ. Trang `/guide` đã theo bảng này.

| Tay | Cử chỉ | Tác dụng |
|---|---|---|
| Trái | Một, hai hoặc ba ngón | Đổi chỗ mặt đang rơi với mặt trong ô 1, 2 hoặc 3 |
| Phải | Ngón trỏ nghiêng trái | Sang trái |
| Phải | Ngón trỏ nghiêng phải | Sang phải |
| Phải | Nắm tay | Rơi nhanh |
| Phải | Mở bàn tay | Dừng đi ngang, rơi bình thường |

Người chơi bật **Đổi vai hai tay** thì hai cột tay đổi cho nhau.

- **Khối mới và tay phải:** cú nắm tay còn giữ từ khối trước bị bỏ qua. Muốn khối mới cũng rơi nhanh thì nới tay rồi nắm lại. Chỉ trái, chỉ phải dùng được ngay, không cần mở tay trước.
- **Mở bàn tay trái:** không có tác dụng gì.
- **Khối mới và tay trái:** ba ô về ban đầu, số ngón đang giữ từ khối trước bị bỏ qua. Đổi số ngón là chọn được ngay.
- **Giữ nguyên số ngón tay trái:** khối chỉ đổi một lần. Muốn đổi về bằng đúng số ngón đó thì hạ tay khoảng nửa giây rồi giơ lại.
- **Mất cả hai tay từ 0,8 giây:** trận tự tạm dừng. Đưa hai tay trở lại thì đếm ngược 2 giây rồi chơi tiếp.
- **Khối tiếp theo:** chỉ để xem trước, không đổi hay bỏ qua được.

| Phím | Tác dụng |
|---|---|
| `←` `→` hoặc `A` `D` | Sang trái, sang phải |
| `↑` hoặc `W` | Xoay khối |
| `↓` hoặc `S` | Rơi nhanh |
| `Space` | Thả xuống đáy ngay |
| `P` | Tạm dừng, chơi tiếp |

`ESC` dành cho thanh điều hướng, không dùng trong game.

## 6. Còn lại

- `S-02` (Phúc): đo bằng tay thật ở `/ai-lab` trong ba điều kiện ánh sáng.
- `S-04` (cả nhóm): tập demo.
- Slide có thể dùng số liệu trong [docs/hand-shape-model.md](docs/hand-shape-model.md) và [docs/topic8-hand-gesture.md](docs/topic8-hand-gesture.md). Nhớ nói rõ đó là kết quả trên ảnh có sẵn, không phải trên webcam của nhóm.

## 7. Ranh giới code

- `Game_App/typescript/` là của Phúc. Cần đổi thì báo Phúc.
- Đổi địa chỉ hoặc tên trường trong [docs/api-contract.md](docs/api-contract.md) thì báo nhau trước.
