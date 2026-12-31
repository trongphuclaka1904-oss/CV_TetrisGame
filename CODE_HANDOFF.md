# TETRIC GAME · Code handoff

> Bản bàn giao lúc thiết kế, giữ để tra cứu. Cách chạy và cấu trúc hiện tại xem ở [README.MD](README.MD), đặc tả hiện tại ở [docs/dac-ta.md](docs/dac-ta.md).

Tài liệu này dành cho người triển khai frontend và backend. Các file SVG trong concepts/pages là phác thảo giao diện. Mỗi trang có bản sáng và bản tối với hậu tố -dark. Header, sidebar, footer, màu sắc và font đã được thống nhất trong README.MD.

## Route dự kiến

| Route | Trang | SVG concept |
|---|---|---|
| / | Trang chủ | concepts/pages/homepage-concept-light-final.svg |
| /play | Chơi | concepts/pages/play-page-concept-light-v2.svg |
| /guide | Hướng dẫn | concepts/pages/guide-page.svg |
| /leaderboard | Bảng xếp hạng | concepts/pages/leaderboard-page.svg |
| /history | Lịch sử | concepts/pages/history-page.svg |
| /ai-lab | AI Lab | concepts/pages/ai-lab-page.svg |
| /settings | Cài đặt | concepts/pages/settings-page.svg |
| /profile | Hồ sơ cá nhân | concepts/pages/profile-page.svg |
| /login | Đăng nhập | concepts/pages/login-page.svg |
| /register | Đăng ký | concepts/pages/register-page.svg |

## Thành phần dùng chung

- Sidebar thu gọn mặc định, mục hiện tại được làm nổi bật.
- Header dùng assets/layout/shared-header.svg làm tham chiếu.
- Footer dùng assets/layout/shared-footer.svg làm tham chiếu.
- Font là IBM Plex Sans.
- Hỗ trợ chế độ sáng và tối bằng cùng một bộ token màu.
- Dùng icon SVG trong assets/icons, không dùng emoji trong giao diện triển khai.
- Header giữ nút theme ở bên phải avatar.

## Phạm vi từng trang

### Hướng dẫn

Giải thích luồng bắt đầu, ba ô của tay trái (mặt đang rơi đổi chỗ với mặt trong ô được chọn), hàng chờ khối tiếp theo chỉ để xem trước, bốn cử chỉ tay phải (ngón trỏ nghiêng trái/phải, nắm tay để rơi nhanh, mở tay để dừng), luật nới tay rồi nắm lại để khối mới rơi nhanh, trạng thái mất hai tay và bàn phím dự phòng.

### Bảng xếp hạng

Có bộ lọc tuần, tháng, tất cả. Hiển thị top 3, bảng chi tiết, tên hiển thị, điểm, số trận và thời gian.

### Lịch sử

Hiển thị tổng số trận, điểm cao nhất, điểm trung bình, thứ hạng hiện tại và bảng các trận gần đây.

### AI Lab

Hiển thị khung nhận diện, điểm mốc bàn tay, cử chỉ đang nhận diện, FPS, độ trễ và confidence. AI Lab phục vụ quan sát, không thay đổi luồng chơi.

### Cài đặt

Gồm phương thức điều khiển mặc định, độ nhạy nhận diện, hướng dẫn bàn phím, chế độ sáng tối, giảm chuyển động và liên kết tài khoản.

### Hồ sơ cá nhân

Hiển thị tên đăng nhập, tên hiển thị, ngày tham gia, điểm cao nhất, số trận, thứ hạng và thành tích gần đây.

### Đăng nhập và đăng ký

Tên đăng nhập phải duy nhất. Tên hiển thị có thể trùng. Mật khẩu không được lưu dạng nguyên bản. Sau khi đăng nhập, lịch sử và điểm số liên kết bằng user_id.

## Các trạng thái cần triển khai

- Loading
- Empty state
- Error state
- Camera chưa được cấp quyền
- Không nhận diện được tay
- Tài khoản chưa đăng nhập
- Không có lịch sử
- Không có dữ liệu bảng xếp hạng
- Game over
- Tạm dừng khi mất cả hai tay

## Thứ tự triển khai đề xuất

1. Shared shell và route
2. Đăng nhập, đăng ký và session
3. Trang Chơi với dữ liệu giả
4. Luồng Computer Vision
5. Lưu lịch sử và điểm số
6. Bảng xếp hạng
7. AI Lab
8. Settings và Profile
9. Responsive và accessibility

## Tiêu chí bàn giao

- Các route mở được từ sidebar.
- Header, sidebar và footer giống bộ concept đã chốt.
- Chế độ sáng tối giữ đúng thứ bậc màu.
- Các icon có nhãn truy cập và focus bằng bàn phím.
- Các trạng thái camera và game over có giao diện riêng.
- Không ghi mật khẩu dạng nguyên bản vào database.
- Mọi bản ghi điểm số và lịch sử tham chiếu user_id.

