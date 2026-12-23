# Kịch bản demo · TETRIC GAME

Bản nháp cho `S-04`, dành cho cả nhóm. Thời lượng khoảng 5 phút. Các bước đánh dấu (*) đang dùng dữ liệu giả, sẽ cập nhật khi có server và giao diện chính thức.

## Chuẩn bị trước giờ demo

- [ ] Chạy web và mở sẵn hai tab: `/play` và `/ai-lab`.
- [ ] Bật camera ở cả hai trang một lần để cấp quyền, sau đó tắt.
- [ ] Đóng Zoom, Teams, OBS và các ứng dụng khác đang dùng camera.
- [ ] Ngồi nơi đủ sáng, không để cửa sổ sáng sau lưng.
- [ ] Đăng nhập sẵn tài khoản demo (*).
- [ ] Cắm sạc, tắt chế độ tiết kiệm pin.
- [ ] Quay sẵn một video chơi bằng tay để dùng khi camera hỏng hẳn.

## Kịch bản

| Bước | Thao tác | Ý chính cần nói |
|---|---|---|
| 1. Trang chủ (*) | Giới thiệu dự án | Chơi Tetris bằng hai bàn tay, chỉ cần webcam |
| 2. Đăng nhập (*) | Đăng nhập tài khoản demo | Điểm và lịch sử gắn với tài khoản |
| 3. AI Lab | Bật camera, giơ từng cử chỉ | MediaPipe tìm 21 điểm mốc; nhóm tự viết luật để suy ra cử chỉ từ các điểm này |
| 4. AI Lab | Kéo thanh ngưỡng, chỉ vào FPS và độ trễ | Ngưỡng cao ít nhận nhầm hơn nhưng dễ mất dấu tay; hình ảnh xử lý ngay trên máy |
| 5. Chơi | Chơi bằng hai tay khoảng 1 phút | Tay trái chọn hướng, tay phải di chuyển, hai tay hoạt động cùng lúc |
| 6. Chơi | Bỏ hai tay ra rồi đưa lại vào | Game tự tạm dừng và đếm ngược chơi tiếp |
| 7. Kết thúc trận | Để thua, xem bảng kết quả | Điểm được lưu và có thứ hạng |
| 8. Lịch sử, Bảng xếp hạng (*) | Mở hai trang | Trận vừa chơi đã xuất hiện |

## Khi có sự cố

| Sự cố | Cách xử lý |
|---|---|
| Camera báo lỗi | Bấm **Thử lại**; không được thì chọn **Bàn phím** và chơi tiếp |
| Nhận nhầm cử chỉ | Đưa cả bàn tay vào khung, tách hai tay, tăng ánh sáng |
| Người đi qua phía sau | Nhấn `P` để tạm dừng |
| Camera hỏng hẳn | Chơi bằng bàn phím và chiếu video quay sẵn |

## Câu hỏi có thể gặp

- **Vì sao không tự huấn luyện model?** Model có sẵn cho 21 điểm mốc ổn định. Phần của nhóm là luật phân loại cử chỉ, chống nhiễu và chuyển thành lệnh game.
- **Làm sao tránh nhận nhầm?** Cử chỉ phải giữ 6 khung hình liên tiếp mới được tính, và tay trái có 0,6 giây nghỉ giữa hai lần đổi hướng.
- **Độ chính xác bao nhiêu?** Dùng bảng đo ở AI Lab (`S-02`).
