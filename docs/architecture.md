# Kiến trúc CV TetrisGame

Django phục vụ toàn bộ web: trang chủ, hướng dẫn, tài khoản, lịch sử và bảng xếp hạng là template; dữ liệu nằm trong SQLite qua Django ORM.

Riêng `/play` và `/ai-lab`, template chỉ dựng khung trang rồi nạp `Game_App/static/Game_App/build/game.js`. File này được build từ `Game_App/typescript` và chạy hoàn toàn trong trình duyệt: mở camera bằng `getUserMedia`, MediaPipe tìm điểm mốc bàn tay, bộ phân loại đổi thành lệnh cho game. Hình ảnh camera không gửi lên server.

Game đọc cài đặt và lưu trận qua `/api`, dùng chung cookie đăng nhập với các trang còn lại.
