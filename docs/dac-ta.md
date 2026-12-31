# Đặc tả TETRIC GAME

Tài liệu tra cứu cho người sửa code: luật điều khiển, thông số game, dữ liệu và thiết kế. Cách chạy dự án nằm ở [README](../README.MD), kết quả nghiệm thu ở [nghiem-thu.md](nghiem-thu.md).

## Logic điều khiển hai tay

Người chơi bật **Đổi vai hai tay** trong Cài đặt thì vai của tay trái và tay phải dưới đây đổi cho nhau.

### 1. Vai trò của tay trái

Tay trái chỉ quyết định **hướng của khối đang rơi**. Mỗi khối có hướng **Mặc định** khi xuất hiện và **ba hướng xoay chính** 1, 2, 3. Tay trái không tác động đến các khối tiếp theo.

| Cử chỉ tay trái | Ý nghĩa |
|---|---|
| ☝ Một ngón | Đổi chỗ mặt đang rơi với mặt ở ô 1 |
| ✌ Hai ngón | Đổi chỗ mặt đang rơi với mặt ở ô 2 |
| 🖖 Ba ngón | Đổi chỗ mặt đang rơi với mặt ở ô 3 |

Mỗi loại khối có bốn mặt: Mặc định, 1, 2 và 3. Một mặt đang rơi, ba mặt còn lại nằm trong ba ô. Mỗi cử chỉ ứng với một **ô cố định**, còn mặt nằm trong ô thay đổi theo lựa chọn của người chơi. Bàn tay trái mở không phải là lệnh.

#### Luồng đổi hướng khối đang rơi

Bảng Tay trái luôn hiển thị ba mặt còn lại của khối đang rơi để người chơi hình dung và chọn.

```text
Khi khối vừa xuất hiện

Đang rơi:         T (Mặc định)
Bảng Tay trái:    [T hướng 1]   [T hướng 2]   [T hướng 3]
Khối tiếp theo:   I → O → S

Người chơi giơ hai ngón

Đang rơi:         T (Hướng 2)
Bảng Tay trái:    [T hướng 1]   [T mặc định]  [T hướng 3]
Khối tiếp theo:   I → O → S     (không đổi)

Người chơi giơ một ngón

Đang rơi:         T (Hướng 1)
Bảng Tay trái:    [T hướng 2]   [T mặc định]  [T hướng 3]
Khối tiếp theo:   I → O → S     (không đổi)

Khối T hạ cánh và được cố định

Đang rơi:         I (Mặc định)
Bảng Tay trái:    [I hướng 1]   [I hướng 2]   [I hướng 3]
Khối tiếp theo:   O → S → khối mới
```

Quy tắc xử lý

1. Khối mới luôn xuất hiện ở hướng mặc định.
2. Khi tay trái ra cử chỉ chọn ô ổn định, khối đang rơi đổi sang mặt trong ô đó và mặt vừa rơi thế vào ô.
3. Giữ nguyên cử chỉ thì khối không đổi tiếp. Muốn chọn lại đúng ô đó, người chơi hạ tay khoảng nửa giây rồi giơ lại, và hai mặt đổi về.
4. Khối giữ nguyên vị trí hàng và cột khi đổi hướng, trừ khi wall kick cần dịch ngang.
5. Nếu mọi vị trí wall kick đều vướng, khối giữ hướng cũ và các ô không thay đổi.
6. Khi khối mới xuất hiện, ba ô về ban đầu và số ngón đang giữ từ khối trước bị bỏ qua. Người chơi đổi số ngón là chọn được ngay, không cần mở tay trái.

#### Hàng chờ Khối tiếp theo

Hàng chờ chỉ để người chơi xem trước và tính cách xếp tối ưu điểm.

1. Hàng chờ gồm 3 khối lấy theo thứ tự từ bộ sinh 7-bag, vẽ ở hướng mặc định.
2. Hàng chờ chỉ thay đổi khi khối hiện tại đã hạ cánh và được cố định: khối đầu hàng rơi xuống, các khối sau dồn lên và một khối mới được thêm vào cuối.
3. Người chơi không thể đổi, giữ lại hoặc bỏ qua khối, dù dùng camera hay bàn phím.

#### Panel hình dung lựa chọn tay trái

Panel lựa chọn hiển thị một list dọc gồm ba hàng. Mỗi hàng là một ô, gồm hình cử chỉ và mặt đang nằm trong ô. Panel tách biệt với thẻ Khối tiếp theo, cập nhật ngay sau mỗi lần đổi mặt và khi có khối mới rơi xuống.

Thẻ của cử chỉ đang giơ có viền nổi bật. Khi tay trái không ra cử chỉ chọn ô, không thẻ nào được tô viền.

### 2. Vai trò của tay phải

Tay phải dùng để điều khiển khối đang rơi.

| Cử chỉ tay phải | Lệnh | Phản hồi giao diện |
|---|---|---|
| Ngón trỏ nghiêng trái | Sang trái | Khối di chuyển từ từ sang trái |
| Ngón trỏ nghiêng phải | Sang phải | Khối di chuyển từ từ sang phải |
| Nắm tay | Rơi nhanh | Khối rơi xuống với tốc độ cao hơn |
| Bàn tay mở | Dừng lại | Khối ngừng đi ngang và rơi bình thường |

**Khi khối mới xuất hiện** (chỉ áp dụng ở chế độ camera)

- Khối mới luôn bắt đầu rơi bình thường ở hướng mặc định.
- Nắm tay còn giữ từ khối trước bị bỏ qua. Muốn rơi nhanh tiếp, người chơi nới tay khoảng `0,3 giây` rồi nắm lại, hoặc làm một cử chỉ khác rồi nắm lại. Nếu vẫn nắm quá `0,6 giây`, giao diện nhắc điều này.
- Chuyển từ nắm tay sang chỉ trái hoặc phải thì khối mới đi ngang ngay, không cần mở tay.
- Vẫn chỉ hướng cũ thì khối mới chờ `400 ms` rồi mới đi tiếp hướng đó.

Tay phải chỉ điều khiển khối khi hệ thống còn nhận diện được cử chỉ ổn định.

### 3. Quy tắc khi hai tay hoạt động cùng lúc

Hai tay có hai nhiệm vụ độc lập.

- Tay trái đổi mặt đang rơi với mặt trong ô `1`, `2` hoặc `3` (có cooldown để tránh đổi liên tục) và không tác động đến hàng chờ.
- Tay phải điều khiển chuyển động của khối đang rơi.
- Trong lúc tay trái đổi hướng, nếu tay phải không tham gia, khối vẫn rơi tự động theo tốc độ bình thường.
- Khi tay phải đang chỉ hướng, khối di chuyển ngang chậm và đều theo hướng đó.
- Khi hệ thống không còn nhận diện tay phải, chuyển động ngang dừng lại. Khối tiếp tục rơi theo tốc độ bình thường.
- Việc đổi hướng của tay trái không được làm mất trạng thái rơi của khối hiện tại. Vị trí cột chỉ thay đổi khi cần wall kick.

### 4. Thứ tự ưu tiên của trạng thái

Khi mỗi khung hình camera được xử lý, hệ thống đánh giá theo thứ tự sau.

```text
1. Không nhận diện cả hai tay (ổn định ≥ 800 ms)
   └─ Tạm dừng trận đấu (PAUSED_HANDS_OUT)

2. Nhận diện nắm tay ở tay phải (không tính cú nắm còn giữ từ khối trước)
   └─ Rơi nhanh

3. Nhận diện ngón trỏ nghiêng trái hoặc phải ở tay phải
   └─ Di chuyển ngang từ từ

4. Nhận diện cử chỉ chọn hướng mới ở tay trái, không phải cử chỉ đang giữ (hết cooldown)
   └─ Đổi hướng khối đang rơi, hàng chờ giữ nguyên

5. Chỉ nhận diện tay trái hoặc không có lệnh tay phải
   └─ Khối rơi bình thường, không di chuyển ngang
```

Nếu tay trái và tay phải cùng xuất hiện, cả hai lệnh được xử lý trong cùng một chu kỳ. Lệnh tạm dừng do mất cả hai tay có ưu tiên cao nhất.

### 5. Trạng thái trò chơi

| Trạng thái | Tay trái | Tay phải | Chuyển động khối |
|---|---|---|---|
| FALLING_NORMAL | Có thể đổi hướng khối đang rơi | Không có lệnh | Rơi bình thường |
| MOVING_LEFT | Có thể đổi hướng khối đang rơi | Ngón trỏ nghiêng trái | Rơi và đi trái từ từ |
| MOVING_RIGHT | Có thể đổi hướng khối đang rơi | Ngón trỏ nghiêng phải | Rơi và đi phải từ từ |
| FAST_DROP | Có thể đổi hướng khối đang rơi | Nắm tay | Rơi nhanh |
| PAUSED | Không nhận lệnh | Không nhận lệnh | Dừng toàn bộ do người chơi bấm nút hoặc phím `P` |
| PAUSED_HANDS_OUT | Không nhận diện | Không nhận diện | Dừng toàn bộ |
| GAME_OVER | Không nhận lệnh mới | Không nhận lệnh mới | Hiện bảng kết quả |

### 6. Đưa hai tay ra khỏi màn hình

Khi hệ thống không nhận diện được cả hai tay

- Trận đấu chuyển sang trạng thái PAUSED_HANDS_OUT.
- Khối đang rơi dừng lại.
- Không xử lý lệnh trái, phải hoặc rơi nhanh.
- Giao diện hiển thị lớp phủ **Đã tạm dừng** và lý do **Không thấy hai bàn tay**.
- Thấy lại đủ hai tay thì đếm ngược 2 giây rồi chơi tiếp. Người chơi cũng có thể bấm **Tiếp tục**.

Trạng thái này là tạm dừng, không phải thua trận.

### 7. Kết thúc trận đấu

Khi người chơi không thể đặt khối mới theo luật bàn game

- Trận đấu chuyển sang GAME_OVER.
- Khối dừng rơi.
- Không tiếp nhận cử chỉ mới.
- Hiện bảng kết quả ở giữa màn hình.
- Bảng kết quả hiển thị điểm số cuối cùng.
- Bảng kết quả hiển thị thứ hạng.
- Hiện một icon chúc mừng để tạo điểm nhấn cho kết quả.
- Có nút Chơi lại và nút quay về Trang chủ.

```text
🎉 Trận đấu kết thúc
Điểm của bạn: 12 480
Thứ hạng: #08
[ Chơi lại ]   [ Trang chủ ]
```

### 8. Luồng tổng hợp

```text
Camera xử lý hai bàn tay
          │
          ▼
Kiểm tra cả hai tay có đang hiện diện không
          │
    ┌─────┴─────┐
    │           │
   Không       Có
    │           │
    ▼           ▼
Tạm dừng   Phân loại từng tay
                │
       ┌────────┴────────┐
       │                 │
    Tay trái          Tay phải
       │                 │
Đổi mặt với ô 1/2/3  Trái / phải / rơi nhanh
       │                 │
       └────────┬────────┘
                ▼
       Cập nhật trạng thái khối
                │
                ▼
        Kiểm tra GAME_OVER
```

### 9. Thông số vận hành

- **Model nhận diện bàn tay:** MediaPipe HandLandmarker (`@mediapipe/tasks-vision`), tối đa 2 bàn tay, 21 điểm mốc mỗi bàn tay. Dáng tay được nhận bằng luật kết hợp mô hình, xem [hand-shape-model.md](hand-shape-model.md).
- **Ngưỡng confidence mặc định:** `minHandDetectionConfidence = 0.6`, `minTrackingConfidence = 0.6`.
- **Số frame ổn định (debounce):** `6 frame` liên tiếp (~200 ms ở 30 FPS) trước khi phát lệnh. Tay phải thôi cử chỉ `3 frame` là dừng lệnh.
- **Cooldown tay trái:** `600 ms` giữa hai lần đổi hướng.
- **Tốc độ rơi thường:** `800 ms/ô` ở Level 1, giảm `65 ms` mỗi level (tối thiểu `120 ms/ô`).
- **Tốc độ rơi nhanh (`FAST_DROP`):** `60 ms/ô`.
- **Tốc độ di chuyển ngang:** bước đầu ngay lập tức. Camera: chờ `400 ms` rồi lặp mỗi `300 ms`; bàn phím: lặp mỗi `200 ms`.
- **Thời gian chờ trước `PAUSED_HANDS_OUT`:** `800 ms` không thấy cả 2 tay; thoát bằng cách thấy lại 2 tay (đếm ngược 2 giây) hoặc bấm nút **Tiếp tục**.
- **Quy tắc xếp hạng sau `GAME_OVER`:** xếp theo điểm cao nhất của mỗi `user_id`; bằng điểm ưu tiên `duration_seconds` ngắn hơn, rồi `played_at` sớm hơn.

## Nhận diện tay

- **Lật gương camera (mirror):** khung hình hiển thị được lật ngang để tự nhiên như soi gương. Tay trái, tay phải luôn tính theo người chơi, không theo hình trong gương.
- **Cử chỉ:** luật đếm ngón duỗi, và một mô hình nhỏ sửa lại khi luật gần như chắc chắn sai ([hand-shape-model.md](hand-shape-model.md)).
  - Một ngón được tính là duỗi khi đầu ngón xa cổ tay hơn khớp giữa ít nhất 10%.
  - **Tay trái:** `1` ngón duỗi (chỉ trỏ) → ô `1`; `2` ngón duỗi (trỏ + giữa) → ô `2`; `3` ngón duỗi (trỏ + giữa + áp út) → ô `3`; các dáng khác, gồm bàn tay mở, không có lệnh.
  - **Tay phải:** chỉ ngón trỏ duỗi và nghiêng khỏi phương thẳng đứng `20°–110°` → `MOVING_LEFT` hoặc `MOVING_RIGHT` theo hướng nghiêng trong gương (dưới `20°` là không có lệnh); `0` ngón duỗi (nắm tay) → `FAST_DROP`; `5` ngón duỗi (bàn tay mở) → `STOP`.
- **Output chuẩn gửi sang Game Engine & `/ai-lab`:**

```ts
export type LeftGesture = 'NONE' | 'ROTATE_1' | 'ROTATE_2' | 'ROTATE_3';
export type RightGesture = 'NONE' | 'LEFT' | 'RIGHT' | 'FAST_DROP' | 'STOP';

export interface HandDetectionSnapshot {
  timestamp: number;
  leftHand: { detected: boolean; gesture: LeftGesture; confidence: number; landmarks: Point3D[] };
  rightHand: { detected: boolean; gesture: RightGesture; confidence: number; landmarks: Point3D[] };
  fps: number;
  latencyMs: number;
}
```

- **Hiển thị ở `/play`:** khung video nhỏ đã lật gương kèm overlay landmark đơn giản (có tùy chọn tắt trong `/settings`).
- **Chạy ở luồng riêng:** MediaPipe nằm trong Web Worker (`src/cv/handWorker.ts`), nên việc nhận diện không làm khựng hình của game.

## Luật game và bàn phím

- **Bàn cờ:** `10` cột × `20` hàng, `7` khối chuẩn (`I, O, T, S, Z, J, L`), bộ sinh khối **7-bag randomizer**.
- **Hệ xoay:** mỗi khối có `4` trạng thái (`Default/0`, `1`, `2`, `3`); có *wall kick* đơn giản (thử dịch `±1`, `±2` cột nếu chạm tường/khối).
- **Hàng chờ:** `3` khối tiếp theo từ 7-bag, chỉ để xem trước; chỉ dịch chuyển sau khi khối hiện tại được cố định. Không có hold, swap hoặc skip.
- **Tốc độ & level:** tăng 1 level mỗi `10` dòng xóa được; rơi thường `max(120, 800 - (level - 1) * 65)` ms/ô; `FAST_DROP` `60 ms/ô`; ngang `300 ms/bước` với camera, `200 ms/bước` với bàn phím.
- **Tính điểm:** `1` dòng = `100 × level`, `2` dòng = `300 × level`, `3` dòng = `500 × level`, `4` dòng = `800 × level`; cộng `+1` điểm/ô khi `FAST_DROP`.
- **Phím dự phòng (keyboard mode):**
  - `←` / `A`: sang trái · `→` / `D`: sang phải
  - `↑` / `W`: xoay khối đang rơi theo vòng `0 → 1 → 2 → 3 → 0` · `↓` / `S`: rơi nhanh
  - `Space`: thả rơi ngay (hard drop)
  - `P`: tạm dừng / tiếp tục (tránh trùng phím `ESC` dùng để thu gọn sidebar)

## Dữ liệu

Bảng được khai báo bằng model của Django, đó là nguồn duy nhất cho tên cột và ràng buộc:

| Bảng | Khai báo ở | Nội dung |
|---|---|---|
| Người dùng | `User` trong [Account_App/models.py](../Account_App/models.py) | `id` UUID, `username` duy nhất (3–32 ký tự), `display_name` có thể trùng, mật khẩu đã băm |
| Cài đặt | `UserSettings` trong [Account_App/models.py](../Account_App/models.py) | Cách điều khiển, đổi vai hai tay, độ nhạy 0.30–0.95 (mặc định 0.60), điểm mốc, sáng tối, giảm chuyển động |
| Trận đấu | `Match` trong [Game_App/models.py](../Game_App/models.py) | Điểm, số dòng, cấp độ, thời gian chơi, cách điều khiển, thời điểm chơi |

Đổi model thì chạy `manage.py makemigrations`, commit file migration, rồi mọi người chạy `manage.py migrate`.

Server từ chối trận có kết quả mà luật chơi không thể tạo ra, ví dụ điểm quá cao so với số dòng và thời gian (`Match.clean`).

## Thiết kế

### Thanh bên

| Thao tác | Phản hồi |
|---|---|
| Mở website | Sidebar chỉ hiện biểu tượng |
| Bấm ☰ | Sidebar mở rộng và hiện tên |
| Bấm ☰ lần nữa | Sidebar thu gọn |
| Nhấn ESC | Sidebar thu gọn |
| Di chuột lên biểu tượng | Hiện tooltip tên chức năng |
| Đang ở trang nào | Mục tương ứng được làm nổi bật |
| Bấm vào một mục | Sang trang mới, thanh bên tự thu gọn |

> 📷 **Kiểm tra camera** nằm trong bước chuẩn bị của trang **🎮 Chơi**, không tạo thêm một mục riêng trong sidebar.

### Màu

Màu theo hướng sáng, ấm và tiết chế; không dùng gradient hay neon. Mã màu trong code lấy từ [tokens.css](../static/css/tokens.css), không chép rời.

#### Chế độ sáng

| Vai trò | Màu |
|---|---|
| Nền trang | #ECE4D9 |
| Bề mặt chính | #F7F1E9 |
| Sidebar | #D8CDBE |
| Ba thẻ tính năng | #D9CFC2 |
| Chữ chính | #1F2933 |
| Nút hành động | #B6402C |
| Camera và AI Lab | #2B7A78 |
| Điểm số | #C9952E |

#### Chế độ tối

| Vai trò | Màu |
|---|---|
| Nền trang | #121516 |
| Bề mặt chính | #1B1F21 |
| Sidebar | #363C3F |
| Ba thẻ tính năng | #303638 |
| Chữ chính | #F2EFE9 |
| Nút hành động | #E06B4F |
| Camera và AI Lab | #62A9A0 |
| Điểm số | #D4A843 |

Ba thẻ tính năng dùng cùng một màu nền trong từng chế độ. Màu riêng chỉ xuất hiện ở biểu tượng và nội dung trạng thái.

### Chữ

Toàn website dùng duy nhất **IBM Plex Sans**.

- Hero title: 36px, đậm
- Tiêu đề khu vực: 21px, đậm
- Tiêu đề thẻ: 17px, bán đậm
- Nội dung: 14px
- Footer: 14px
- Các dòng cùng hàng dùng cùng cỡ chữ

### Icon

Icon được thiết kế riêng dưới dạng SVG, cùng hệ nét hình học và lấy cảm hứng từ khối Tetris.

| Icon | File | Dùng cho |
|---|---|---|
| 🏠 | assets/icons/home.svg | Trang chủ |
| ▶ | assets/icons/play.svg | Chơi |
| 📖 | assets/icons/guide.svg | Hướng dẫn |
| 🏆 | assets/icons/leaderboard.svg | Bảng xếp hạng |
| ◷ | assets/icons/history.svg | Lịch sử |
| ✦ | assets/icons/ai-lab.svg | AI Lab |
| ⚙ | assets/icons/settings.svg | Cài đặt |
| ● | assets/icons/profile.svg | Hồ sơ cá nhân |
| ↪ | assets/icons/logout.svg | Đăng xuất |
| 📷 | assets/icons/camera.svg | Kiểm tra camera |
| ⌨ | assets/icons/keyboard.svg | Điều khiển bàn phím |
| ☾/☀ | assets/icons/theme.svg | Đổi giao diện sáng tối |

Quy tắc icon

- Kích thước gốc 24 × 24.
- Dùng currentColor để tự thích nghi với chế độ sáng tối.
- Nét bo tròn, độ dày cơ bản 1.8.
- Mỗi file có title và desc để hỗ trợ khả năng tiếp cận.

### Logo

Logo VP được tạo từ các khối hình học lấy cảm hứng từ Tetris.

- 🔷 Chữ **V** đại diện cho Nguyễn Tuấn Vỹ
- 🟣 Chữ **P** đại diện cho Nguyễn Hoàng Trọng Phúc
- 🧩 Các mảnh vuông gợi liên tưởng đến những khối Tetris
- 📁 Asset logo nằm tại **assets/logo-vp-tetris.svg**

### Phác thảo ban đầu

Toàn bộ SVG phác thảo hiện được gom trong thư mục `concepts/pages`. Mỗi trang có một bản sáng và một bản tối với hậu tố `-dark`.

| Route | Trang | Concept sáng | Concept tối |
|---|---|---|---|
| `/` | Trang chủ | `concepts/pages/homepage-concept-light-final.svg` | `concepts/pages/homepage-concept-dark-final.svg` |
| `/play` | Chơi | `concepts/pages/play-page-concept-light-v2.svg` | `concepts/pages/play-page-concept-dark-v2.svg` |
| `/guide` | Hướng dẫn | `concepts/pages/guide-page.svg` | `concepts/pages/guide-page-dark.svg` |
| `/leaderboard` | Bảng xếp hạng | `concepts/pages/leaderboard-page.svg` | `concepts/pages/leaderboard-page-dark.svg` |
| `/history` | Lịch sử | `concepts/pages/history-page.svg` | `concepts/pages/history-page-dark.svg` |
| `/ai-lab` | AI Lab | `concepts/pages/ai-lab-page.svg` | `concepts/pages/ai-lab-page-dark.svg` |
| `/settings` | Cài đặt | `concepts/pages/settings-page.svg` | `concepts/pages/settings-page-dark.svg` |
| `/profile` | Hồ sơ cá nhân | `concepts/pages/profile-page.svg` | `concepts/pages/profile-page-dark.svg` |
| `/login` | Đăng nhập | `concepts/pages/login-page.svg` | `concepts/pages/login-page-dark.svg` |
| `/register` | Đăng ký | `concepts/pages/register-page.svg` | `concepts/pages/register-page-dark.svg` |

Giao diện hiện tại khác phác thảo ở vài chỗ: bộ cử chỉ mới, có thêm trang Luyện cử chỉ, và logo nằm ở đầu thanh bên thay vì trong header.
