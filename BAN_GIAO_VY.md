# Bàn giao cho Vỹ · TETRIC GAME

Cập nhật 23/12/2026, theo nhánh `Phúc`.

Phần game, nhận diện tay, trang `/play` và `/ai-lab` đã chạy được. Để thử chúng khi chưa có server, Phúc dựng tạm API giả và một trang thử nghiệm. Việc của Vỹ là thay hai phần tạm đó bằng server và giao diện chính thức (các task `V-xx` trong [PHAN_CONG.md](PHAN_CONG.md)).

**Ba điều cần biết trước khi code**

1. `apps/web` đã được khởi tạo, nên `V-04` không cần tạo lại. Vỹ chỉ thêm router, layout và font.
2. Mọi lời gọi server đi qua [services/api.ts](apps/web/src/services/api.ts). Giữ đúng tên hàm và kiểu trả về ở mục 3 thì `/play` không phải sửa gì.
3. Cử chỉ tay đã đổi so với SVG concept. Trang `/guide` phải viết theo mục 5, không theo SVG.

## 1. Chạy thử

Cần Node 22.12 trở lên (hoặc 24, 26). Nếu `main` chưa có phần này thì lấy code từ nhánh `Phúc`.

~~~bash
cd apps/web
npm install
npm run dev      # mở địa chỉ hiện ra, thường là http://localhost:5173
npm test         # unit test
npm run build    # kiểm tra kiểu và build
~~~

| Đường dẫn | Hiện có |
|---|---|
| `/play` | Trang Chơi thật, bằng camera hoặc bàn phím |
| `/ai-lab` | Trang AI Lab thật |
| Đường dẫn khác | Trang thử nghiệm tạm: đăng nhập giả, cài đặt, lịch sử, bảng xếp hạng |

- Camera chỉ mở được trên `localhost` hoặc HTTPS. Mở bằng địa chỉ IP trong mạng LAN sẽ không dùng được camera.
- Trên Windows, nếu `npm test` báo "no tests" hoặc lỗi `reading 'config'`, hãy mở terminal bằng đường dẫn có ổ đĩa viết hoa (`D:\`, không phải `d:\`).

## 2. Những phần tạm cần thay

| File tạm | Thay bằng | Task |
|---|---|---|
| [src/main.tsx](apps/web/src/main.tsx) đang mở `DevApp` | Router và layout chính thức | `V-04` |
| [src/services/api.ts](apps/web/src/services/api.ts) đang export lại API giả | Các hàm gọi server bằng `fetch` | `V-09` |
| [src/types/api.ts](apps/web/src/types/api.ts) mới có các kiểu tối thiểu | Bổ sung kiểu theo API thật | `V-09` |
| [src/dev/](apps/web/src/dev/) | Xóa cả thư mục khi hai phần trên đã xong | sau `V-09` |

`tokens.css` đã có đủ màu sáng và tối theo README. `play.css` và `lab.css` là của hai trang bên Phúc.

## 3. API mà `/play` và `/ai-lab` cần

Code của Phúc chỉ gọi bốn hàm sau. Các hàm còn lại trong `services/api.ts` chỉ phục vụ trang thử nghiệm, Vỹ đổi thoải mái.

| Hàm | Endpoint | Yêu cầu |
|---|---|---|
| `getMe()` | `GET /api/auth/me` | Trả `User`. **Gặp `401` thì trả `null`, không ném lỗi** |
| `saveMatch(match)` | `POST /api/matches` | Ném lỗi khi lưu thất bại, để giao diện hiện nút **Lưu lại** |
| `getProfile()` | `GET /api/profile` | Có `rank`: số thứ hạng, hoặc `null` khi chưa có trận nào |
| `getSettings()` | `GET /api/settings` | Có `defaultControl`, `gestureSensitivity`, `showCameraOverlay`. Ném lỗi cũng được, khi đó trang dùng giá trị mặc định |

Khi hết trận, `/play` gọi lần lượt `getMe` → `saveMatch` → `getProfile`. Dữ liệu gửi lên có dạng:

~~~json
{ "score": 1240, "linesCleared": 8, "levelReached": 1, "durationSeconds": 95, "controlMode": "camera" }
~~~

`controlMode` là `camera` chỉ khi cả trận không dùng bàn phím; ngược lại là `keyboard`.

**Hai chỗ dễ sai**

- **`getMe` ném lỗi khi gặp `401`:** khách chưa đăng nhập sẽ thấy "Chưa lưu được điểm" thay vì lời nhắc đăng nhập.
- **`gestureSensitivity` là chuỗi:** cột này kiểu `DECIMAL`, Prisma sẽ đưa ra JSON thành `"0.6"`. Server cần đổi sang số trước khi trả về.

**Còn thiếu trong bản tạm:** `register`, `updateProfile`, mật khẩu khi đăng nhập, phân trang lịch sử, bộ lọc `week/month/all`, ngày tham gia. Contract đầy đủ nằm ở mục "Đặc tả API Contract" trong [README.MD](README.MD).

Khi nối server, nên thêm proxy `/api` vào `vite.config.ts` để cookie đăng nhập hoạt động cùng địa chỉ với web.

## 4. Đưa hai trang vào layout (`V-04`)

- Gắn `PlayPage` và `AiLabPage` vào route `/play` và `/ai-lab`. Cả hai không nhận prop nào.
- Mỗi trang đã có sẵn thẻ `<main>` và chiều cao tối thiểu `100vh`. Layout nên bọc bằng `<div>`; nếu bị thừa chiều cao thì sửa `min-height` trong `play.css`.
- Hai trang chuyển sang một cột khi **cửa sổ** hẹp hơn 760 px. Khi sidebar mở rộng, phần nội dung hẹp hơn cửa sổ, nên cần xem lại bố cục lúc đó.
- Theme đổi bằng `data-theme="dark"` trên thẻ `<html>`.
- `ESC` được để dành cho sidebar. `/play` dùng `P` để tạm dừng.
- Bảng kết quả trong `PlayPage.tsx` đang dùng `<a href="/login">` và `<a href="/">`. Khi có router thì đổi sang `<Link>` để không tải lại cả trang.
- Font IBM Plex Sans chưa được nạp, mới chỉ khai báo tên trong `tokens.css`.
- Icon gốc nằm ở `assets/icons/`; `apps/web/public/assets/icons/` mới có `leaderboard.svg`.
- Rời trang thì camera tự tắt và trận đang chơi mất. Hiện chưa có hộp thoại xác nhận.

**Với trang `/settings` (`V-10`)**

- `/play` và `/ai-lab` đọc cài đặt một lần khi mở trang.
- `gestureSensitivity` nằm trong khoảng 0.30–0.95, mặc định 0.60. Số càng cao thì càng ít nhận nhầm nhưng dễ mất dấu tay.
- Hai trang này chưa dùng `reducedMotion`.

## 5. Luật điều khiển mới nhất, dùng cho `/guide` (`V-05`)

SVG `guide-page` và `play-page` vẫn vẽ bộ cử chỉ cũ. Dấu OK đã bị bỏ.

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

Vỹ có thể dùng lại [HandIcon](apps/web/src/components/play/HandIcon.tsx) và [PieceIcon](apps/web/src/components/play/PieceIcon.tsx) để vẽ bàn tay và khối. Cách dùng có sẵn trong `CameraPanel.tsx`.

## 6. Tình trạng phần của Phúc

| Phần | Tình trạng |
|---|---|
| `P-01` đến `P-06`, `P-08` đến `P-12` | Đã code xong, trên nhánh `Phúc` |
| `P-07` Lưu điểm | Đã chạy với API giả, cần thử lại với server thật |
| `S-02` Đo độ chính xác | Đã có công cụ đo ở `/ai-lab`, chưa đo trong ba điều kiện ánh sáng |

Phúc đã chơi thử bằng webcam. Chưa có số liệu độ chính xác chính thức, nên đừng ghi con số nào vào slide hay trang giới thiệu.

## 7. Kiểm tra sau khi nối

- [ ] Khách chơi hết trận: thấy lời nhắc đăng nhập, không có trận nào được lưu.
- [ ] Đã đăng nhập, chơi hết trận: thấy "Đã lưu" và thứ hạng; trận có trong `/history` và `/leaderboard`, chỉ một lần.
- [ ] Tắt server rồi để hết trận: thấy nút **Lưu lại**. Bật server và bấm lại thì lưu được.
- [ ] Đổi độ nhạy và cách điều khiển ở `/settings`, mở `/play`: cài đặt mới có tác dụng.
- [ ] Chuyển từ `/play` sang trang khác: đèn camera tắt.
- [ ] `ESC` thu gọn sidebar, không tạm dừng game.
- [ ] Đổi sáng tối: `/play` và `/ai-lab` đổi theo.
- [ ] `npm test` và `npm run build` không lỗi sau khi xóa `src/dev/`.

## 8. Ranh giới code

- `src/game/`, `src/cv/`, `src/components/play/`, `src/pages/PlayPage.tsx` và `src/pages/AiLabPage.tsx` là của Phúc. Cần đổi thì báo Phúc.
- Riêng việc đổi `<a>` sang `<Link>` và sửa chiều cao ở mục 4, Vỹ cứ sửa thẳng.
- Đổi tên hàm hoặc kiểu trả về ở mục 3 thì báo nhau trước, rồi cập nhật README.
