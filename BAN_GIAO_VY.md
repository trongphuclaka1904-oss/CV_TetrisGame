# Bàn giao cho Vỹ · TETRIC GAME

Cập nhật 29/12/2026, theo nhánh `FIxPython`.

Dự án đã chuyển sang Django, cùng cấu trúc với hai project trước của nhóm. `backend/` (FastAPI) và `frontend/` (React) không còn nữa. Mọi trang và chức năng Vỹ đã làm vẫn còn, chỉ đổi chỗ và cách viết.

**Ba điều cần biết trước khi code**

1. Chạy web bằng `manage.py runserver`, không cần Node. Các bước cài đặt nằm ở đầu [README.MD](README.MD).
2. Tài khoản và điểm trong `backend/tetris.sqlite3` cũ không chuyển sang. Đăng ký lại sau khi chạy `manage.py migrate`.
3. Đừng sửa file trong `Game_App/static/Game_App/build/`. Đó là bản build từ `Game_App/typescript/`.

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
- **Hướng dẫn:** viết lại theo luật ở mục 4.
- **API:** đăng ký, đăng nhập, đăng xuất, đổi tên, lịch sử và bảng xếp hạng không còn địa chỉ `/api` riêng vì trang Django đọc thẳng dữ liệu. Các địa chỉ còn lại ở [docs/api-contract.md](docs/api-contract.md).

## 3. Cách sửa thường gặp

| Muốn sửa | Làm |
|---|---|
| Chữ hoặc bố cục một trang | Sửa template rồi tải lại trang |
| Màu | [static/css/tokens.css](static/css/tokens.css), có cả bản sáng và tối |
| Thêm icon | Bỏ SVG vào `static/icons/`, gọi `{% include 'includes/icon.html' with name='ten-file' %}` |
| Thêm cột dữ liệu | Sửa `models.py`, chạy `manage.py makemigrations` và `migrate`, commit cả file migration |
| Kiểm tra trước khi commit | `manage.py test` |

## 4. Luật điều khiển hiện tại

SVG `guide-page` và `play-page` vẫn vẽ bộ cử chỉ cũ. Trang `/guide` đã theo bảng này.

| Tay | Cử chỉ | Tác dụng |
|---|---|---|
| Trái | Một, hai hoặc ba ngón | Đổi chỗ mặt đang rơi với mặt trong ô 1, 2 hoặc 3 |
| Phải | Ngón trỏ nghiêng trái | Sang trái |
| Phải | Ngón trỏ nghiêng phải | Sang phải |
| Phải | Nắm tay | Rơi nhanh |
| Phải | Mở bàn tay | Dừng đi ngang, rơi bình thường |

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

## 5. Còn lại

- `S-02`: đo độ chính xác ở `/ai-lab` trong ba điều kiện ánh sáng. Chưa có số liệu chính thức, nên đừng ghi con số nào vào slide hay trang giới thiệu.
- `S-01`, `S-04`: chạy đủ các test trong README và tập demo.
- `V-02`: chưa có dữ liệu mẫu cho bảng xếp hạng.

## 6. Ranh giới code

- `Game_App/typescript/` là của Phúc. Cần đổi thì báo Phúc.
- Đổi địa chỉ hoặc tên trường trong [docs/api-contract.md](docs/api-contract.md) thì báo nhau trước.
