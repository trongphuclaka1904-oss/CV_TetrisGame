# PHÂN CÔNG CÔNG VIỆC · TETRIC GAME

Tài liệu phân công chi tiết cho nhóm 2 thành viên (**Nguyễn Tuấn Vỹ** · **Nguyễn Hoàng Trọng Phúc**), bám sát đặc tả trong [docs/dac-ta.md](docs/dac-ta.md).

---

## 1. Phân chia vai trò & phạm vi sở hữu

Việc tách rạch ròi thư mục code giúp 2 thành viên làm song song và hạn chế tối đa xung đột (conflict) khi merge Git.

| Thành viên | Vai trò chính | Phạm vi thư mục sở hữu |
|---|---|---|
| **Nguyễn Tuấn Vỹ** | Backend, Database, Shared UI Shell & Data Pages | `Topic_Container/`, `Account_App/`, `User_Guide_App/`, `templates/`, `static/`, phần Python của `Game_App/`, các trang `/`, `/guide`, `/leaderboard`, `/history`, `/profile`, `/settings`, `/login`, `/register` |
| **Nguyễn Hoàng Trọng Phúc** | Game Engine, Computer Vision, `/play` & `/ai-lab` | `Game_App/typescript/` (game, nhận diện tay, các trang `/play` và `/ai-lab`), unit test Vitest cho game logic & gesture classifier |

---

> **Cập nhật 31/12/2026:** mọi task code đã xong. Còn hai việc cần người thật làm:
>
> - `S-02` (Phúc): đo nhận diện bằng tay thật ở `/ai-lab`, ba điều kiện ánh sáng, mỗi lượt khoảng 49 giây.
> - `S-04` (cả nhóm): tập demo theo [KICH_BAN_DEMO.md](KICH_BAN_DEMO.md).
>
> Các task ghi **Chờ gộp** đã xong trên nhánh `FIxPython`, chờ gộp vào `main`. Dự án đã chuyển sang Django và SQLite, nên lời mô tả bên dưới (Express, PostgreSQL, Docker, `apps/web`) chỉ còn là kế hoạch ban đầu; cách chạy hiện tại xem ở [README.MD](README.MD).

---

## 2. Quy ước trạng thái

| Ký hiệu | Ý nghĩa |
|---|---|
| `⬜ Chưa làm` | Task chưa bắt đầu |
| `🔄 Đang làm` | Đang triển khai trên nhánh feature riêng |
| `👀 Chờ gộp` | Đã xong và chạy đạt test trên nhánh làm việc, chờ gộp vào `main` |
| `✅ Hoàn thành` | Đã merge vào `main` và đạt tiêu chí mục tiêu |

---

## 3. Bảng phân công chi tiết theo Milestone

### Milestone 1 · Nền móng (Shared Shell, Auth & Database)

| Mã | Phụ trách | Tên task | Yêu cầu chi tiết | Mục tiêu kết quả (DoD) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|
| `V-01` | Vỹ | Khởi tạo Backend & Docker DB | Tạo `docker-compose.yml` chạy PostgreSQL 16, file `.env.example` (không chứa secret thật), khởi tạo project `apps/api` (Express + TypeScript + Zod + Prisma) và endpoint `GET /api/health`. | Chạy `docker compose up -d` và start server không lỗi; `GET /api/health` trả `200 OK` và xác nhận kết nối PostgreSQL thành công. | — | `✅ Hoàn thành` |
| `V-02` | Vỹ | Schema & Seed PostgreSQL | Viết `prisma/schema.prisma` cho 3 bảng `users`, `game_matches`, `user_settings` đúng ràng buộc (`UNIQUE(username)`, `user_id` UUID FK, `CHECK`) và index trong `README.MD`; viết script seed 5–8 user và ~20 trận mẫu. | Migration chạy sạch trên DB trống; seed tạo đủ dữ liệu mẫu để test lịch sử và bảng xếp hạng. | `V-01` | `👀 Chờ gộp` |
| `V-03` | Vỹ | Auth API | Triển khai `POST /api/auth/register` (`409` nếu trùng `username`, hash mật khẩu bằng `bcrypt` cost 12), `POST /api/auth/login` (cấp JWT qua `HttpOnly` cookie, `SameSite=Lax`), `POST /api/auth/logout`, `GET /api/auth/me` và middleware kiểm tra đăng nhập. | Đăng ký trùng `username` bị chặn; `display_name` trùng vẫn cho phép; không lưu mật khẩu dạng plaintext; route yêu cầu auth trả `401` khi chưa đăng nhập. | `V-02` | `✅ Hoàn thành` |
| `V-04` | Vỹ | Shared UI Shell & Design Tokens | Khởi tạo `apps/web` (React 18 + Vite + TypeScript + `react-router-dom`), cấu hình font `IBM Plex Sans`, CSS Variables Light/Dark, header (logo VP, nút theme bên phải avatar), sidebar thu gọn mặc định (`☰` mở rộng, `ESC` thu gọn, tooltip, logout ở cuối), footer căn phải; sử dụng 12 icon SVG trong `assets/icons/` (không dùng emoji). | Mở được đủ 10 route khung chuẩn khớp concept SVG; chuyển đổi Light/Dark giữ đúng thứ bậc màu và độ tương phản; sidebar hoạt động đúng với `☰` và `ESC`. | — | `✅ Hoàn thành` |
| `V-05` | Vỹ | Trang Chủ, Hướng dẫn, Đăng nhập & Đăng ký | Dựng giao diện và nối Auth API cho `/`, `/guide`, `/login`, `/register`; bổ sung trạng thái Loading, Error và thông báo validation rõ ràng (ví dụ trùng `username`). | Trang chủ đúng bố cục hero + 3 thẻ cùng màu nền; người dùng đăng ký, đăng nhập, đăng xuất và thấy tên hiển thị cập nhật ở header. | `V-03`, `V-04` | `✅ Hoàn thành` |
| `P-01` | Phúc | Khởi tạo module Game & types | Tạo cấu trúc `apps/web/src/game/` gồm `types.ts`, `config.ts`, `pieces.ts` định nghĩa 7 khối Tetromino (`I, O, T, S, Z, J, L`) và 4 trạng thái xoay (`Default/0`, `1`, `2`, `3`) theo đúng chuẩn đã chốt. | Kiểu dữ liệu sạch, không lỗi TypeScript; thông số tốc độ/điểm/kích thước tập trung trong `config.ts` để dễ tinh chỉnh. | — | `✅ Hoàn thành` |
| `P-02` | Phúc | Lõi Tetris thuần logic (headless) | Cài bàn cờ `10×20`, bộ sinh khối `7-bag`, kiểm tra va chạm, *wall kick* (`±1`, `±2`), xóa dòng, cộng điểm & tăng level (10 dòng/level), quản lý trạng thái (`FALLING_NORMAL`, `MOVING_LEFT`, `MOVING_RIGHT`, `FAST_DROP`, `PAUSED`, `PAUSED_HANDS_OUT`, `GAME_OVER`), logic đổi hướng (đặt khối đang rơi sang đúng hướng `0/1/2/3` được chọn, chọn lại hướng hiện tại thì không đổi) và hàng chờ 3 khối chỉ để xem trước (chỉ dịch chuyển sau khi khối hiện tại được cố định, không có hold/swap/skip). | Engine chạy độc lập không phụ thuộc React/DOM; mọi chuyển trạng thái và cập nhật bảng điểm đều xác định (deterministic). | `P-01` | `✅ Hoàn thành` |
| `P-03` | Phúc | Unit test Game Engine | Cài đặt **Vitest** và viết test cho va chạm tường/đáy, xoay khối có wall kick, xóa 1–4 dòng, tính điểm/level, điều kiện `GAME_OVER`, đổi hướng khối đang rơi (gồm chọn lại hướng hiện tại) và hàng chờ chỉ dịch chuyển sau khi khối được cố định. | `npm test` chạy xanh 100% các test case cốt lõi của Tetris trước khi gắn giao diện. | `P-02` | `✅ Hoàn thành` |
| `P-04` | Phúc | Khởi tạo module CV & mock snapshot | Cài `@mediapipe/tasks-vision`, tạo `apps/web/src/cv/types.ts` theo đúng interface `HandDetectionSnapshot` trong `README.MD` và viết mock snapshot generator phục vụ phát triển song song khi chưa nối webcam thật. | Có thể giả lập đủ trạng thái 2 tay, mất 1 tay, mất 2 tay và từng cử chỉ để dev `/play` & `/ai-lab` mượt. | — | `✅ Hoàn thành` |

**Điểm đồng bộ cuối M1:** Chạy `docker compose up -d` + `apps/api` + `apps/web`; đăng ký/đăng nhập thành công; điều hướng được đủ 10 route Light/Dark; unit test lõi Tetris pass.

---

### Milestone 2 · Game chơi bằng bàn phím & Lưu dữ liệu

| Mã | Phụ trách | Tên task | Yêu cầu chi tiết | Mục tiêu kết quả (DoD) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|
| `V-06` | Vỹ | Matches, History & Leaderboard API | Triển khai `POST /api/matches` (validate bằng Zod, lấy `user_id` từ phiên đăng nhập), `GET /api/matches/me?page=1&limit=20` (kèm tổng trận, điểm cao nhất, trung bình, thứ hạng), và `GET /api/leaderboard?range=week\|month\|all&limit=50` (xếp theo điểm cao nhất mỗi người, bằng điểm ưu tiên `duration_seconds` ngắn hơn rồi `played_at` sớm hơn). | API trả đúng dữ liệu phân trang và bộ lọc tuần/tháng/tất cả; không tin `user_id` gửi từ client; mọi bản ghi đều gắn đúng `user_id`. | `V-03` | `👀 Chờ gộp` |
| `V-07` | Vỹ | Profile & Settings API | Triển khai `GET/PATCH /api/profile` (đổi `displayName`, thống kê thành tích) và `GET/PATCH /api/settings` (lưu `defaultControl`, `gestureSensitivity`, `showCameraOverlay`, `theme`, `reducedMotion` vào `user_settings`). | Cập nhật cài đặt hoặc `display_name` lưu bền vững vào PostgreSQL và phản hồi ngay sau khi tải lại trang. | `V-03` | `✅ Hoàn thành` |
| `V-08` | Vỹ | Trang `/leaderboard` & `/history` | Xây dựng UI `/leaderboard` (bộ lọc tuần/tháng/tất cả, top 3, bảng chi tiết) và `/history` (thẻ thống kê + bảng trận gần đây); xử lý đầy đủ empty state, loading, error và trạng thái chưa đăng nhập. | Hiển thị đúng dữ liệu từ API; khi không có dữ liệu hoặc chưa đăng nhập có giao diện hướng dẫn rõ ràng. | `V-04`, `V-06` | `✅ Hoàn thành` |
| `V-09` | Vỹ | API client dùng chung phía Web | Tạo `apps/web/src/services/api.ts` bọc `fetch` (`credentials: 'include'`), typed request/response và chuẩn hóa lỗi theo định dạng `{ error: { code, message } }`; cung cấp hàm `saveMatch(...)` rõ ràng. | Phúc và Vỹ gọi chung một tầng API thống nhất, không lặp lại code `fetch` hoặc xử lý lỗi rải rác trong component. | `V-06`, `V-07` | `✅ Hoàn thành` |
| `P-05` | Phúc | Renderer Canvas 2D | Viết renderer HTML5 Canvas 2D vẽ bàn cờ `10×20`, các khối Tetromino theo màu dễ phân biệt ở cả Light/Dark, khối đang rơi và thẻ dọc preview 3 khối tiếp theo bên trái bàn game. | Hiển thị sắc nét trên màn hình thường và HiDPI, chạy mượt 60 FPS không gây re-render React thừa. | `P-02`, `V-04` | `✅ Hoàn thành` |
| `P-06` | Phúc | Trang `/play` chế độ Bàn phím | Nối phím `←/→/A/D` (di chuyển), `↑/W` (xoay), `↓/S` (rơi nhanh), `Space` (hard drop), `P` (tạm dừng/tiếp tục — không đụng phím `ESC` thu gọn sidebar); dựng 3 thẻ điểm/cấp độ/dòng, nút Tạm dừng/Chơi lại và overlay `PAUSED` / `GAME_OVER` (điểm cuối, thứ hạng, nút Chơi lại & Trang chủ). | Chơi được trọn một trận Tetris hoàn chỉnh bằng bàn phím; không bị kẹt phím, pause/resume và replay hoạt động ổn định. | `P-05` | `✅ Hoàn thành` |
| `P-07` | Phúc | Lưu điểm khi `GAME_OVER` | Khi trận đấu kết thúc, nếu người chơi đã đăng nhập thì tự gọi `saveMatch(...)` từ `V-09` (kèm `controlMode: 'keyboard' | 'camera'`); nếu chưa đăng nhập thì giữ màn hình kết quả và nhắc đăng nhập để lưu lịch sử. | Kết thúc trận với tài khoản đăng nhập sẽ thấy ngay trận mới xuất hiện ở `/history` và cập nhật đúng `/leaderboard`. | `P-06`, `V-09` | `✅ Hoàn thành` |

**Điểm đồng bộ cuối M2:** Chơi trọn trận bằng bàn phím → `GAME_OVER` → lưu DB theo `user_id` → kiểm chứng xuất hiện đúng ở `/history` và `/leaderboard`.

---

### Milestone 3 · Computer Vision hai tay & AI Lab

| Mã | Phụ trách | Tên task | Yêu cầu chi tiết | Mục tiêu kết quả (DoD) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|
| `V-10` | Vỹ | Trang `/settings` & `/profile` | Dựng giao diện và nối API cho `/settings` (phương thức điều khiển mặc định, độ nhạy nhận diện, hiện/tắt overlay camera, sáng/tối, giảm chuyển động, liên kết tài khoản) và `/profile` (`username`, `display_name`, ngày tham gia, điểm cao nhất, số trận, thứ hạng, đổi `display_name`). | Thay đổi theme đồng bộ với nút ở header; các tùy chọn điều khiển được lưu vào DB và đọc lại được khi mở `/play`. | `V-07`, `V-09` | `✅ Hoàn thành` |
| `V-11` | Vỹ | Kiểm thử API & bảo mật | Tạo bộ test Postman/Bruno cho đủ 12 endpoint trong `README.MD`; kiểm tra các ca biên: trùng `username`, sai mật khẩu, thiếu cookie (`401`), `score` âm (`400`), kiểm tra DB không có mật khẩu plaintext và mọi query lịch sử đều lọc theo `user_id`. | Toàn bộ request test chạy đạt; không có lỗi bảo mật cơ bản hoặc rò rỉ dữ liệu giữa các tài khoản. | `V-06`, `V-07` | `✅ Hoàn thành` |
| `V-12` | Vỹ | Responsive & Accessibility | Rà soát layout các kích thước màn hình phổ biến, thêm `aria-label`/tooltip cho mọi icon SVG (nhất là khi sidebar thu gọn), kiểm tra focus ring khi điều hướng bằng bàn phím (`Tab`/`Enter`/`ESC`) và độ tương phản màu Light/Dark. | Tất cả trang không tràn ngang/chồng chữ; điều hướng và đổi theme hoàn toàn được bằng bàn phím. | `V-08`, `V-10` | `👀 Chờ gộp` |
| `P-08` | Phúc | Tích hợp Webcam & MediaPipe | Xây dựng service mở webcam bằng `getUserMedia`, chạy MediaPipe `HandLandmarker` (`numHands: 2`, `runningMode: VIDEO`), lật gương ngang khung hình (mirror) và quy đổi chính xác tay trái/tay phải theo góc nhìn người chơi; xử lý đầy đủ trạng thái *chưa cấp quyền camera*, *không tìm thấy thiết bị* và *lỗi camera*. | Nhận diện được tối đa 2 bàn tay realtime, hiển thị rõ lỗi và gợi ý chuyển sang bàn phím nếu camera bị từ chối. | `P-04` | `✅ Hoàn thành` |
| `P-09` | Phúc | Rule-based Gesture Classifier | Cài đặt thuật toán hình học từ 21 điểm mốc cho tay trái (`1/2/3` ngón → `ROTATE_1/2/3`) và tay phải (ngón trỏ nghiêng trái/phải → `LEFT`/`RIGHT`, nắm tay → `FAST_DROP`, bàn tay mở → `STOP`); áp dụng debounce `6 frame` liên tiếp, cooldown tay trái `600 ms`, đọc ngưỡng confidence từ `gestureSensitivity` trong `/settings`. | Cử chỉ chuyển mượt, ít nhảy nhầm giữa các frame; tay trái đổi hướng không làm gián đoạn trạng thái rơi/ngang của tay phải. | `P-08` | `✅ Hoàn thành` |
| `P-10` | Phúc | Unit test Gesture Classifier | Viết test Vitest với các bộ tọa độ 21 điểm mốc mẫu cho đủ 7 cử chỉ, trường hợp mất 1 tay, mất 2 tay, và nhiễu ngắn (< `6 frame`) để đảm bảo debounce hoạt động đúng. | `npm test` pass 100% test case cho cả Game Engine lẫn Gesture Classifier. | `P-09` | `✅ Hoàn thành` |
| `P-11` | Phúc | Tích hợp 2 tay vào `/play` | Thêm bước kiểm tra camera trước khi bắt đầu ngay trong `/play`; dựng khu vực **Tay trái** thành danh sách dọc 3 hàng (ba mặt còn lại của khối đang rơi + số ngón tương ứng, chọn ô nào thì mặt đang rơi đổi chỗ với mặt trong ô đó) và khu vực **Tay phải** riêng; hiển thị video nhỏ lật gương + overlay landmark (bật/tắt theo `showCameraOverlay`); cài cơ chế `PAUSED_HANDS_OUT` (mất cả 2 tay ≥ `800 ms` → tạm dừng; tự resume sau đếm ngược 2 giây khi thấy lại 2 tay hoặc bấm Tiếp tục). | Chơi trọn trận mượt bằng cả 2 tay; mất 2 tay tạm dừng đúng quy tắc; chuyển đổi giữa Camera ↔ Bàn phím rõ ràng. | `P-06`, `P-09`, `V-10` | `✅ Hoàn thành` |
| `P-12` | Phúc | Xây dựng trang `/ai-lab` | Tạo trang trình diễn Computer Vision hiển thị khung nhận diện 21 điểm mốc, cử chỉ đang nhận diện của từng tay, độ tin cậy (`confidence`), FPS, độ trễ (`latencyMs`) và thanh trượt tinh chỉnh ngưỡng thử nghiệm trực tiếp. | AI Lab hoạt động độc lập, không làm ảnh hưởng luồng chơi ở `/play`; số liệu hiển thị rõ ràng, phục vụ tốt phần thuyết trình môn học. | `P-08`, `P-09`, `V-04` | `✅ Hoàn thành` |

**Điểm đồng bộ cuối M3:** Chơi được bằng 2 tay trên camera thật, `PAUSED_HANDS_OUT` và lưu điểm (`controlMode: 'camera'`) hoạt động chính xác, `/ai-lab` hiển thị mượt đầy đủ chỉ số.

---

### Milestone 4 · Hoàn thiện, Kiểm thử & Chuẩn bị Demo

| Mã | Phụ trách | Tên task | Yêu cầu chi tiết | Mục tiêu kết quả (DoD) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|
| `S-01` | Cả nhóm | Chạy full Acceptance Test | Rà soát và chạy thực tế toàn bộ danh sách `TEST-*` trong `docs/nghiem-thu.md` (header, footer, sidebar, theme, auth, data, play, gesture, game over, AI Lab); ghi nhận và sửa dứt điểm lỗi còn tồn. | Cập nhật trạng thái các `TEST-*` đã đạt sang `PASS`; không còn lỗi nghiêm trọng (blocker). | M3 | `👀 Chờ gộp` |
| `S-02` | Phúc | Đánh giá CV thực tế cho báo cáo | Thử nghiệm nhận diện trong các điều kiện ánh sáng khác nhau (sáng đều, ngược sáng, nền phức tạp), tinh chỉnh ngưỡng mặc định nếu cần và ghi lại số liệu FPS, latency, tỷ lệ nhận diện đúng. | Có bảng số liệu thực nghiệm ngắn gọn, chính xác để đưa vào slide/báo cáo môn Computer Vision. | `P-11`, `P-12` | `🔄 Đang làm` |
| `S-03` | Vỹ | Dọn tài liệu & hướng dẫn chạy | Viết hướng dẫn cài đặt & chạy local ngắn gọn (`docker compose up`, migrate, seed, chạy `api` & `web`); sửa 2 đường dẫn concept cũ trong `CODE_HANDOFF.md` (`concepts/...` → `concepts/pages/...`). | Thành viên mới clone repo về có thể chạy đầy đủ hệ thống theo đúng hướng dẫn trong vài phút. | M3 | `👀 Chờ gộp` |
| `S-04` | Cả nhóm | Diễn tập demo & phương án dự phòng | Diễn tập kịch bản thuyết trình: Trang chủ → Đăng nhập → AI Lab → Chơi bằng 2 tay → `GAME_OVER` → Lịch sử/Bảng xếp hạng; kiểm tra thao tác chuyển sang bàn phím nếu camera/ánh sáng phòng học gặp sự cố. | Demo trơn tru từ đầu đến cuối, cả 2 thành viên đều nắm rõ luồng chạy và có sẵn phương án dự phòng. | `S-01`, `S-02`, `S-03` | `🔄 Đang làm` |

---

## 4. Quy tắc phối hợp Git

| Quy tắc | Mô tả |
|---|---|
| **Nhánh làm việc** | `main` luôn chạy ổn định. Mỗi task/nhóm task tạo nhánh riêng theo mẫu `feat/<ma-task>-<mo-ta>` hoặc `fix/<mo-ta>` (ví dụ: `feat/V-03-auth-api`, `feat/P-02-tetris-engine`). |
| **Review chéo** | Tạo Pull Request trước khi merge vào `main`; thành viên còn lại kiểm tra nhanh code/giao diện để tránh conflict và lệch contract. |
| **File không commit** | `.env`, `node_modules/`, `dist/`, dữ liệu volume PostgreSQL local. |
| **Thay đổi contract chung** | Khi cần sửa schema DB, endpoint API hoặc interface `HandDetectionSnapshot`, báo nhau trước và cập nhật đồng bộ trong `README.MD`. |
