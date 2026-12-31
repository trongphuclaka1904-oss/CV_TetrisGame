# Kiến trúc CV TetrisGame

Django phục vụ toàn bộ web: trang chủ, hướng dẫn, tài khoản, lịch sử và bảng xếp hạng là template; dữ liệu nằm trong SQLite qua Django ORM.

Riêng `/play`, `/practice` và `/ai-lab`, template chỉ dựng khung trang rồi nạp `Game_App/static/Game_App/build/game.js`. File này được build từ `Game_App/typescript` và chạy hoàn toàn trong trình duyệt:

1. `camera.ts` mở webcam bằng `getUserMedia`.
2. `handWorker.ts` chạy MediaPipe ở luồng riêng (Web Worker) để tìm 21 điểm mốc. Mỗi lúc chỉ có một khung hình được xử lý, khung mới đến sớm thì bỏ qua để lệnh không bị trễ dồn.
3. `handShape.ts` nhận dáng tay bằng luật kết hợp mô hình, `classifier.ts` chống nhiễu rồi đổi thành lệnh.
4. `handControls.ts` đưa lệnh vào game. Game vẽ bằng Canvas ở luồng chính.

Hình ảnh camera không gửi lên server.

Game đọc cài đặt và lưu trận qua `/api`, dùng chung cookie đăng nhập với các trang còn lại.
