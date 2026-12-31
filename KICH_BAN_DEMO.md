# Kịch bản demo · TETRIC GAME

Bản nháp cho `S-04`, dành cho cả nhóm. Thời lượng khoảng 6 phút.

## Chuẩn bị trước giờ demo

- [ ] Chạy `manage.py seed_demo` để bảng xếp hạng có sẵn người chơi mẫu.
- [ ] Chạy web và mở sẵn hai tab: `/play` và `/ai-lab`.
- [ ] Chạy thử `python -m ml.inference --webcam` cho phần Topic 8, rồi đóng lại để nhả camera.
- [ ] Bật camera ở cả hai trang một lần để cấp quyền, sau đó tắt.
- [ ] Đóng Zoom, Teams, OBS và các ứng dụng khác đang dùng camera.
- [ ] Ngồi nơi đủ sáng, không để cửa sổ sáng sau lưng.
- [ ] Đăng nhập sẵn tài khoản demo.
- [ ] Cắm sạc, tắt chế độ tiết kiệm pin.
- [ ] Quay sẵn một video chơi bằng tay để dùng khi camera hỏng hẳn.

## Kịch bản

| Bước | Thao tác | Ý chính cần nói |
|---|---|---|
| 1. Trang chủ | Giới thiệu dự án | Chơi Tetris bằng hai bàn tay, chỉ cần webcam |
| 2. Đăng nhập | Đăng nhập tài khoản demo | Điểm và lịch sử gắn với tài khoản |
| 3. AI Lab | Bật camera, giơ từng cử chỉ | MediaPipe tìm 21 điểm mốc; nhóm viết luật và tự huấn luyện mô hình để suy ra cử chỉ. Chỉ vào hai dòng **Theo luật** và **Theo mô hình** |
| 4. AI Lab | Kéo thanh ngưỡng, chỉ vào FPS và độ trễ | Ngưỡng cao ít nhận nhầm hơn nhưng dễ mất dấu tay; hình ảnh xử lý ngay trên máy |
| 5. Chơi | Chơi bằng hai tay khoảng 1 phút | Tay trái chọn hướng, tay phải di chuyển, hai tay hoạt động cùng lúc |
| 6. Chơi | Bỏ hai tay ra rồi đưa lại vào | Game tự tạm dừng và đếm ngược chơi tiếp |
| 7. Kết thúc trận | Để thua, xem bảng kết quả | Điểm được lưu và có thứ hạng |
| 8. Lịch sử, Bảng xếp hạng | Mở hai trang | Trận vừa chơi đã xuất hiện |
| 9. Topic 8 | Tắt camera trên web, chạy `python -m ml.inference --webcam`, giơ búa, bao, kéo vào khung | Mô hình tự huấn luyện từ đầu bằng HOG và SVM, đúng 98,5% trên ảnh tay thật |

## Khi có sự cố

| Sự cố | Cách xử lý |
|---|---|
| Camera báo lỗi | Bấm **Thử lại**; không được thì chọn **Bàn phím** và chơi tiếp |
| Nhận nhầm cử chỉ | Đưa cả bàn tay vào khung, tách hai tay, tăng ánh sáng |
| Người đi qua phía sau | Nhấn `P` để tạm dừng |
| Camera hỏng hẳn | Chơi bằng bàn phím và chiếu video quay sẵn |

## Câu hỏi có thể gặp

- **Nhóm tự huấn luyện phần nào?** Hai mô hình: Rock–Paper–Scissors cho Topic 8, và mô hình nhận dáng tay từ 21 điểm mốc cho game. Phần tìm 21 điểm mốc dùng MediaPipe có sẵn.
- **Vì sao game cần cả luật lẫn mô hình?** Luật hay nhầm bàn tay đang nghỉ thành lệnh. Mô hình sửa lỗi này nhưng kém hơn khi tay nghiêng. Kết hợp thì đúng 98,9%, so với 95,4% khi chỉ dùng luật.
- **Làm sao tránh nhận nhầm?** Cử chỉ phải giữ 6 khung hình liên tiếp mới được tính, và tay trái có 0,6 giây nghỉ giữa hai lần đổi hướng.
- **Độ chính xác bao nhiêu?** Trên ảnh tay của người lạ: 98,9% cho dáng tay trong game, 98,5% cho Topic 8. Trên webcam của nhóm: dùng bảng đo ở AI Lab (`S-02`).
- **Khi nào thì nhận sai?** Topic 8 yếu nhất khi nền có hoa văn đậm hoặc ảnh mờ. Trong game, lỗi hay gặp là tay ra khỏi khung hoặc hai tay chồng lên nhau.
- **Vì sao game vẫn mượt khi bật camera?** Nhận diện chạy ở luồng riêng. Trên máy đo thử, hình tăng từ 50 lên 144 hình/giây.
