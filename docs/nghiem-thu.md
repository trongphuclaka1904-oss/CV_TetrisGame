# Nghiệm thu

Kiểm tra ngày 31/12/2026 trên nhánh `FIxPython`, bằng Chrome trên Windows. 26 trong 27 mục đạt, 1 mục khác thiết kế ban đầu.

Phần camera được thử tự động bằng ảnh bàn tay thay cho webcam. Vì vậy các mục có dấu * nên thử lại bằng tay thật trước buổi trình bày.

| Mã | Yêu cầu | Kiểm tra bằng | Kết quả |
|---|---|---|---|
| `TEST-ICON-001` | Icon SVG riêng, có tên hỗ trợ, đọc được ở cả sáng và tối | Trình duyệt | Đạt |
| `TEST-THEME-001` | Nút đổi sáng tối; ba thẻ ở Trang chủ cùng màu nền | Trình duyệt | Đạt |
| `TEST-HOME-001` | Trang chủ có nút Chơi ngay, bàn game minh họa, đường dẫn tới Hướng dẫn và AI Lab | Trình duyệt | Đạt |
| `TEST-HEADER-001` | Header có logo VP và tên TETRIC GAME ở mọi trang | Trình duyệt | Khác thiết kế: logo và tên nằm ở đầu thanh bên, tên chỉ hiện khi mở rộng |
| `TEST-FOOTER-001` | Footer có tên hai thành viên, tên dự án và môn học ở mọi trang | Trình duyệt | Đạt |
| `TEST-SIDEBAR-001` | Thanh bên thu gọn mặc định, icon có nhãn | Trình duyệt | Đạt |
| `TEST-SIDEBAR-002` | Mở rộng bằng nút, thu gọn bằng nút hoặc `ESC` | Trình duyệt | Đạt |
| `TEST-SIDEBAR-003` | Trang đang mở được làm nổi bật | Trình duyệt | Đạt |
| `TEST-PLAY-001` | Chơi được bằng hai tay và bằng bàn phím | Trình duyệt | Đạt * |
| `TEST-PLAY-002` | Kiểm tra camera và hai tay ngay trong trang Chơi | Trình duyệt | Đạt * |
| `TEST-PLAY-UI-001` | Có bàn game, điểm, khối tiếp theo và khu vực camera | Trình duyệt | Đạt |
| `TEST-PLAY-UI-002` | Hai vùng tay riêng; tắt camera giữa trận thì tạm dừng | Trình duyệt | Đạt * |
| `TEST-PLAY-UI-003` | Ba khối tiếp theo, chỉ để xem | Test `engine` | Đạt |
| `TEST-AUTH-001` | Chỉ lưu điểm khi đã đăng nhập | Trình duyệt, Django test | Đạt |
| `TEST-AUTH-002` | Từ chối tên đăng nhập đã có | Django test | Đạt |
| `TEST-AUTH-003` | Tên hiển thị được trùng | Django test | Đạt |
| `TEST-DATA-001` | Trận đấu gắn với mã người dùng, không gắn với tên | Django test | Đạt |
| `TEST-AI-LAB-001` | AI Lab trình bày quá trình nhận diện, không ảnh hưởng trận đấu | Trình duyệt | Đạt * |
| `TEST-ASSET-001` | Có logo VP kiểu khối Tetris | Xem file | Đạt |
| `TEST-GESTURE-001` | Một, hai, ba ngón đổi mặt với ô tương ứng, hàng chờ giữ nguyên | Test `handControls` | Đạt * |
| `TEST-GESTURE-002` | Nghiêng ngón trỏ để đi ngang, mở tay thì dừng | Test `handControls` | Đạt * |
| `TEST-GESTURE-003` | Nắm tay để rơi nhanh | Test `handControls` | Đạt * |
| `TEST-GESTURE-004` | Mất cả hai tay thì tạm dừng, thấy lại thì chơi tiếp | Trình duyệt, test `handControls` | Đạt * |
| `TEST-GESTURE-005` | Giữ nguyên cử chỉ thì khối không lật thêm | Test `handControls` | Đạt * |
| `TEST-GESTURE-006` | Cú nắm tay từ khối trước không dính sang khối mới | Test `handControls` | Đạt * |
| `TEST-QUEUE-001` | Hàng chờ chỉ dịch khi khối đã hạ cánh | Test `engine` | Đạt |
| `TEST-GAMEOVER-001` | Bảng kết quả có điểm, thứ hạng, icon chúc mừng và hai nút | Trình duyệt | Đạt |

Ngoài các mục trên, 11 trang đã được quét bằng axe ở ba cỡ màn hình, cả sáng lẫn tối: không còn lỗi tiếp cận nào và không trang nào bị tràn ngang.
