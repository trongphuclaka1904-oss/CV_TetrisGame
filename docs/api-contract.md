# API

Chỉ game và trang Cài đặt gọi các địa chỉ này. Đăng ký, đăng nhập, đăng xuất, đổi tên, lịch sử và bảng xếp hạng là trang Django (form và template), không có API riêng.

| Địa chỉ | Trả về hoặc nhận |
|---|---|
| `GET /api/auth/me` | `{ id, username, displayName }` |
| `GET /api/profile` | Như trên, thêm `totalMatches`, `bestScore`, `rank` (`null` khi chưa có trận nào) |
| `GET /api/settings` | `{ defaultControl, swapHands, gestureSensitivity, showCameraOverlay, theme, reducedMotion }` |
| `PATCH /api/settings` | Gửi các mục cần đổi, trả về toàn bộ cài đặt |
| `POST /api/matches` | Gửi `{ score, linesCleared, levelReached, durationSeconds, controlMode }`, trả về thêm `id`, `playedAt` |

- Tất cả đều cần đăng nhập; chưa đăng nhập thì trả `401`.
- Dữ liệu sai trả `400`. Kết quả trận mà luật chơi không thể tạo ra cũng bị từ chối, ví dụ 2 tỉ điểm trong 1 giây. Lỗi có dạng `{ "error": { "code": "...", "message": "..." } }`.
- `PATCH` và `POST` phải gửi header `X-CSRFToken` lấy từ cookie `csrftoken`; thiếu thì Django trả `403`.
