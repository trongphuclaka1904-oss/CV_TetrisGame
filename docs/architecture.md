# Kiến trúc CV TetrisGame

Frontend React/Vite giữ toàn bộ game engine, Canvas renderer và Computer Vision chạy trong trình duyệt. Camera được mở bằng `getUserMedia`, MediaPipe xử lý landmark ở client và cử chỉ được chuyển thành lệnh cho game engine.

Backend FastAPI chỉ quản lý tài khoản, cài đặt, kết quả trận đấu và bảng xếp hạng. Frontend gửi JSON qua `/api` với cookie phiên HttpOnly.
