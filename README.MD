# Cập nhật kiến trúc triển khai

Dự án hiện được tổ chức theo mô hình hybrid. `frontend/` chạy React/Vite và giữ toàn bộ game engine, Canvas, camera và MediaPipe trong trình duyệt. `backend/` chạy FastAPI, phụ trách tài khoản, cài đặt, kết quả trận đấu và bảng xếp hạng. Camera không bị chuyển lên server nên vẫn hoạt động qua `getUserMedia()` như trước.

Chạy backend:

```powershell
cd backend
uv run --with-requirements requirements.txt uvicorn app.main:app --reload --port 8000
```

Chạy frontend ở terminal khác:

```powershell
cd frontend
npm install
npm run dev
```

Frontend proxy `/api` tới backend `127.0.0.1:8000`. Bản build sản xuất dùng `npm run build` trong `frontend/`.

# 🎮 CV TetrisGame

<p align="center">
  <img src="assets/logo-vp-tetris.svg" alt="Logo VP Tetris Game" width="180">
</p>

<h1 align="center">🧱 TETRIC GAME</h1>

<p align="center">
  Website Tetris kết hợp Computer Vision, điều khiển bằng hai bàn tay hoặc bàn phím
</p>

<p align="center">
  <strong>🎓 Class</strong> · Computer Vision
  <br>
  <strong>👥 Team</strong> · Nguyễn Tuấn Vỹ · Nguyễn Hoàng Trọng Phúc
</p>

---

## 🧭 Bản đồ ý tưởng

~~~text
                              🧱 TETRIC GAME
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
   👤 Tài khoản                  🎮 Trận đấu                   🧠 Computer Vision
        │                             │                             │
 🔐 Đăng nhập                  📷 Hai bàn tay                 🧪 AI Lab
 🏷️ Tên đăng nhập              ⌨️ Bàn phím                    📊 Nhận diện
 🪪 Tên hiển thị                🏆 Điểm số                     ⚡ Phản hồi
        │                             │                             │
        └─────────────────────────────┼─────────────────────────────┘
                                      │
                               🗄️ PostgreSQL
~~~

## 🎯 Mục tiêu dự án

Tạo một website chơi Tetris có giao diện rõ ràng, cho phép người chơi điều khiển game bằng cử chỉ của **cả hai bàn tay** thông qua camera. Bàn phím được giữ lại như một phương thức điều khiển dự phòng.

Dự án đồng thời trình bày được cách Computer Vision nhận diện bàn tay và chuyển kết quả nhận diện thành thao tác trong game.

---

## 🖥️ Khung giao diện dùng chung

Mọi trang sẽ dùng chung một bố cục gồm header, sidebar, vùng nội dung và footer.

~~~text
┌────────────────────────────────────────────────────────────────────┐
│  [ VP ]  🧱 TETRIC GAME                         👤 Tài khoản  ☰   │
├────────────┬───────────────────────────────────────────────────────┤
│            │                                                       │
│  🏠        │                                                       │
│  🎮        │                  📄 NỘI DUNG TRANG                    │
│  📖        │                                                       │
│  🏆        │          Mỗi trang có tiêu đề và nhiệm vụ riêng       │
│  🕒        │                                                       │
│  🧠        │                                                       │
│  ⚙️        │                                                       │
│  👤        │                                                       │
│            │                                                       │
├────────────┴───────────────────────────────────────────────────────┤
│        Nguyễn Tuấn Vỹ · Nguyễn Hoàng Trọng Phúc                    │
│        Project · TETRIC GAME · Class · Computer Vision              │
└────────────────────────────────────────────────────────────────────┘
~~~

### 🧱 Logo VP

Logo VP được tạo từ các khối hình học lấy cảm hứng từ Tetris.

- 🔷 Chữ **V** đại diện cho Nguyễn Tuấn Vỹ
- 🟣 Chữ **P** đại diện cho Nguyễn Hoàng Trọng Phúc
- 🧩 Các mảnh vuông gợi liên tưởng đến những khối Tetris
- 📁 Asset logo nằm tại **assets/logo-vp-tetris.svg**

---

## 🧭 Sidebar điều hướng

Sidebar có hai trạng thái. Trạng thái mặc định ưu tiên không gian nội dung.

### 🔹 Trạng thái thu gọn

~~~text
┌──────┐
│  ☰   │
├──────┤
│  🏠  │  Trang chủ
│  🎮  │  Chơi
│  📖  │  Hướng dẫn
│  🏆  │  Bảng xếp hạng
│  🕒  │  Lịch sử
├──────┤
│  🧠  │  AI Lab
│  ⚙️  │  Cài đặt
│  👤  │  Hồ sơ cá nhân
└──────┘
~~~

### 🔸 Trạng thái mở rộng

~~~text
┌──────────────────────┐
│  ☰   🧱 TETRIC GAME  │
├──────────────────────┤
│  🏠   Trang chủ      │
│  🎮   Chơi           │
│  📖   Hướng dẫn      │
│  🏆   Bảng xếp hạng  │
│  🕒   Lịch sử        │
├──────────────────────┤
│  🧠   AI Lab         │
│  ⚙️   Cài đặt        │
│  👤   Hồ sơ cá nhân  │
│  ↪   Đăng xuất       │
└──────────────────────┘
~~~

### ⚙️ Quy tắc tương tác sidebar

| Thao tác | Phản hồi |
|---|---|
| Mở website | Sidebar chỉ hiện biểu tượng |
| Bấm ☰ | Sidebar mở rộng và hiện tên |
| Bấm ☰ lần nữa | Sidebar thu gọn |
| Nhấn ESC | Sidebar thu gọn |
| Di chuột lên biểu tượng | Hiện tooltip tên chức năng |
| Đang ở trang nào | Mục tương ứng được làm nổi bật |
| Bắt đầu trận đấu | Có thể thu gọn sidebar để tăng diện tích bàn game |

> 📷 **Kiểm tra camera** nằm trong bước chuẩn bị của trang **🎮 Chơi**, không tạo thêm một mục riêng trong sidebar.

---

## 📚 Các trang chính

| Biểu tượng | Trang | Vai trò |
|---|---|---|
| 🏠 | Trang chủ | Giới thiệu dự án và nút bắt đầu |
| 🎮 | Chơi | Chuẩn bị camera, chọn điều khiển và chơi Tetris |
| 📖 | Hướng dẫn | Luật chơi, điều khiển và cách đặt tay |
| 🏆 | Bảng xếp hạng | Xem thành tích của người chơi |
| 🕒 | Lịch sử | Xem các trận đã chơi và điểm số |
| 🧠 | AI Lab | Trình bày quá trình nhận diện Computer Vision |
| ⚙️ | Cài đặt | Âm thanh, giao diện và tùy chọn điều khiển |
| 👤 | Hồ sơ cá nhân | Thông tin tài khoản và tên hiển thị |
| ↪ | Đăng xuất | Kết thúc phiên đăng nhập |

---

## 🎮 Luồng chơi dự kiến

~~~text
🔐 Đăng nhập
      │
      ▼
🎮 Mở trang Chơi
      │
      ▼
📷 Kiểm tra camera và hai bàn tay
      │
      ├── ✅ Camera sẵn sàng ──► 🧱 Bắt đầu trận đấu
      │
      └── ❌ Camera lỗi ───────► 💡 Hiển thị hướng dẫn xử lý
                                      │
                                      ▼
                              🏆 Kết thúc trận đấu
                                      │
                                      ▼
                           🗄️ Lưu điểm bằng user_id
~~~

### 🕹️ Hai phương thức điều khiển

| Phương thức | Mục đích |
|---|---|
| 📷 Camera | Nhận diện cử chỉ của cả hai bàn tay |
| ⌨️ Bàn phím | Điều khiển thay thế khi người chơi không dùng camera |
| 🖱️ Chuột | Dùng cho thao tác trên giao diện website |

Bộ cử chỉ cụ thể cho từng thao tác sẽ được chốt trong bản phác thảo chi tiết của trang **🎮 Chơi**.

---

## 👤 Tài khoản và dữ liệu

### 🪪 Hai loại tên

~~~text
┌─────────────────────────────────────────┐
│ Tài khoản người chơi                    │
├─────────────────────────────────────────┤
│ 🔑 username                              │
│    Duy nhất trong toàn hệ thống          │
│                                         │
│ 🏷️ display_name                          │
│    Tên hiển thị, có thể trùng            │
│                                         │
│ 🆔 user_id                               │
│    Mã định danh dùng liên kết dữ liệu    │
└─────────────────────────────────────────┘
~~~

Ví dụ

~~~text
username:     annguyen01
display_name: An
user_id:      UUID tự sinh
~~~

### 🔐 Quy tắc lưu dữ liệu

- Người chơi phải đăng nhập để lưu lịch sử và điểm số.
- username bắt buộc duy nhất.
- display_name có thể trùng.
- Lịch sử và điểm số liên kết bằng user_id.
- Không dùng tên hiển thị làm khóa liên kết chính.
- PostgreSQL là cơ sở dữ liệu của hệ thống.
- Mật khẩu phải được lưu dưới dạng mã băm.

---

## 🧠 AI Lab

AI Lab là khu vực dành cho việc trình bày Computer Vision.

~~~text
📷 Camera
   │
   ▼
🖐️ Phát hiện bàn tay trái và tay phải
   │
   ▼
📍 Xác định điểm mốc bàn tay
   │
   ▼
🧩 Phân loại cử chỉ
   │
   ▼
🎮 Chuyển cử chỉ thành lệnh game
   │
   ▼
📊 Hiển thị kết quả và độ trễ xử lý
~~~

AI Lab có thể hiển thị thêm các thông tin như

- 👋 Vị trí hai bàn tay
- 📍 Các điểm mốc bàn tay
- 🎯 Cử chỉ đang được nhận diện
- 📈 Độ tin cậy của kết quả
- ⚡ FPS và độ trễ xử lý

---

## ✅ Quyết định thiết kế cuối

Phần này là bản chốt hiện tại cho giai đoạn ý tưởng. Chưa triển khai chức năng website.

### 🏠 Trang chủ

Trang chủ gồm các khu vực sau

- 🎯 Hero với thông điệp **Xếp gạch bằng đôi tay của bạn**
- 🎮 Nút chính **Chơi ngay**
- 📖 Nút phụ **Hướng dẫn**
- 🧱 Bàn Tetris minh họa
- 📷 Thẻ điều khiển bằng camera hoặc bàn phím
- 🏆 Thẻ lưu điểm, lịch sử và bảng xếp hạng
- 🧠 Thẻ giới thiệu AI Lab
- 🔐 Không tự bật camera khi chỉ mở Trang chủ

Concept đã chốt

- concepts/pages/homepage-concept-light-final.svg
- concepts/pages/homepage-concept-dark-final.svg

### 🎨 Bảng màu cuối

Bảng màu được giữ theo hướng sáng, ấm và tiết chế. Không dùng gradient và không phủ neon trên toàn giao diện.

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

### 🔤 Kiểu chữ cuối

Toàn website dùng duy nhất **IBM Plex Sans**.

- Hero title: 36px, đậm
- Tiêu đề khu vực: 21px, đậm
- Tiêu đề thẻ: 17px, bán đậm
- Nội dung: 14px
- Footer: 14px
- Các dòng cùng hàng dùng cùng cỡ chữ

### 🌓 Chuyển sáng tối

- Nút đổi giao diện nằm riêng trong header.
- Chế độ sáng hiển thị biểu tượng mặt trăng.
- Chế độ tối hiển thị biểu tượng mặt trời.
- Tooltip phải giải thích hành động của nút.
- Lựa chọn giao diện nên được ghi nhớ ở các lần truy cập sau.

### ↪ Tài khoản và đăng xuất

- Mục **Đăng xuất** nằm ở cuối sidebar, tách khỏi nhóm điều hướng chính.
- Khi đăng xuất, phiên đăng nhập kết thúc.
- Dữ liệu lịch sử và điểm số trong PostgreSQL vẫn giữ nguyên theo user_id.

### 🎨 Bộ icon riêng của TETRIC GAME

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
- Khi sidebar thu gọn, icon phải có tooltip hoặc nhãn hỗ trợ.
- Không dùng emoji thay cho icon SVG trong giao diện triển khai.

### 🧪 Test bổ sung cho bản chốt

#### 🎨 TEST-ICON-001 · Bộ icon riêng

- Given giao diện cần hiển thị một chức năng
- When chức năng đó xuất hiện trong sidebar hoặc khu vực điều khiển
- Then giao diện dùng icon SVG tương ứng trong assets/icons
- And icon có tên hỗ trợ và tooltip khi cần
- And icon hiển thị được ở cả hai chế độ sáng tối

**Trạng thái** PASS

#### 🌓 TEST-THEME-001 · Nút đổi giao diện

- Given người dùng đang ở Trang chủ
- When người dùng bấm nút đổi giao diện trong header
- Then giao diện chuyển giữa sáng và tối
- And chữ vẫn dễ đọc
- And ba thẻ tính năng vẫn cùng màu nền trong chế độ mới

**Trạng thái** PENDING

#### 🏠 TEST-HOME-001 · Trang chủ thu hút người chơi

- Given người dùng mở Trang chủ
- When trang được tải
- Then người dùng nhìn thấy hero, nút Chơi ngay và bàn game minh họa
- And người dùng nhìn thấy đường dẫn đến Hướng dẫn và AI Lab

**Trạng thái** PENDING

## 🧪 Acceptance tests

Các test dưới đây là tiêu chí nghiệm thu cho giai đoạn thiết kế. Trạng thái hiện tại là **PENDING** vì website chưa được triển khai.

### 🧱 Giao diện dùng chung

#### ✅ TEST-HEADER-001 · Header dùng chung

- **Given** người dùng mở một trang bất kỳ
- **When** trang được tải
- **Then** header xuất hiện
- **And** header có logo VP
- **And** header có tên TETRIC GAME

**Trạng thái** **PENDING**

#### ✅ TEST-FOOTER-001 · Footer dùng chung

- **Given** người dùng mở một trang bất kỳ
- **When** người dùng xem phần cuối trang
- **Then** footer hiển thị Nguyễn Tuấn Vỹ
- **And** footer hiển thị Nguyễn Hoàng Trọng Phúc
- **And** footer hiển thị Project · TETRIC GAME
- **And** footer hiển thị Class · Computer Vision

**Trạng thái** **PENDING**

### 🧭 Sidebar

#### 🔹 TEST-SIDEBAR-001 · Sidebar thu gọn mặc định

- **Given** người dùng mở website
- **When** sidebar ở trạng thái mặc định
- **Then** sidebar chỉ hiển thị biểu tượng
- **And** mỗi biểu tượng có tooltip hoặc nhãn hỗ trợ

**Trạng thái** **PENDING**

#### 🔸 TEST-SIDEBAR-002 · Mở rộng và thu gọn sidebar

- **Given** sidebar đang thu gọn
- **When** người dùng bấm nút mở rộng
- **Then** sidebar hiển thị biểu tượng và tên chức năng
- **When** người dùng bấm nút thu gọn hoặc nhấn ESC
- **Then** sidebar trở về trạng thái thu gọn

**Trạng thái** **PENDING**

#### 🟡 TEST-SIDEBAR-003 · Trang hiện tại

- **Given** người dùng đang ở một trang
- **When** sidebar được hiển thị
- **Then** mục tương ứng được làm nổi bật

**Trạng thái** **PENDING**

### 🎮 Trận đấu và camera

#### 📷 TEST-PLAY-001 · Điều khiển trận đấu

- **Given** người chơi bắt đầu một trận đấu
- **When** camera sẵn sàng
- **Then** người chơi có thể điều khiển bằng hai bàn tay
- **When** người chơi chọn bàn phím
- **Then** người chơi có thể điều khiển bằng bàn phím

**Trạng thái** **PENDING**

#### 🟢 TEST-PLAY-002 · Kiểm tra camera trước trận đấu

- **Given** người chơi mở mục 🎮 Chơi
- **When** người chơi ở bước chuẩn bị
- **Then** có thể kiểm tra camera
- **And** có thể kiểm tra khả năng nhận diện hai bàn tay
- **And** mục kiểm tra camera không đứng riêng trong sidebar

**Trạng thái** **PENDING**

### 🔐 Tài khoản

#### 🔒 TEST-AUTH-001 · Đăng nhập để lưu dữ liệu

- **Given** người dùng chưa đăng nhập
- **When** người dùng kết thúc trận đấu
- **Then** hệ thống không lưu lịch sử và điểm số cho tài khoản
- **Given** người dùng đã đăng nhập
- **When** người dùng kết thúc trận đấu hợp lệ
- **Then** hệ thống lưu lịch sử và điểm số

**Trạng thái** **PENDING**

#### 🆔 TEST-AUTH-002 · Tên đăng nhập duy nhất

- **Given** một username đã tồn tại
- **When** người dùng đăng ký bằng username đó
- **Then** hệ thống từ chối đăng ký
- **And** yêu cầu chọn tên khác

**Trạng thái** **PENDING**

#### 🏷️ TEST-AUTH-003 · Tên hiển thị có thể trùng

- **Given** một display_name đã được sử dụng
- **When** người dùng khác chọn cùng display_name
- **Then** hệ thống vẫn cho phép nếu username là duy nhất

**Trạng thái** **PENDING**

### 🗄️ Dữ liệu

#### 🔗 TEST-DATA-001 · Liên kết bằng user_id

- **Given** tài khoản đã được tạo
- **When** hệ thống lưu lịch sử hoặc điểm số
- **Then** bản ghi được liên kết bằng user_id
- **And** tên hiển thị không được dùng làm khóa liên kết chính

**Trạng thái** **PENDING**

### 🧠 AI Lab và asset

#### 🧪 TEST-AI-LAB-001 · Trang AI Lab

- **Given** người dùng mở mục 🧠 AI Lab
- **When** trang được tải
- **Then** trang trình bày quá trình nhận diện Computer Vision
- **And** AI Lab không làm thay đổi luồng chơi chính

**Trạng thái** **PASS**

#### 🎨 TEST-ASSET-001 · Logo VP

- **Given** mã nguồn cần dùng logo chung
- **When** giao diện tải asset logo
- **Then** file assets/logo-vp-tetris.svg tồn tại
- **And** logo thể hiện được V và P
- **And** logo có phong cách khối Tetris

**Trạng thái** **PASS**

---

## 🎮 Phác thảo trang Chơi

Phần này chốt bố cục hiển thị và luồng điều khiển chính của trang Chơi. Các thông số triển khai như model, ngưỡng nhận diện, tốc độ và cách tính điểm chi tiết vẫn để mở cho giai đoạn code.

Concept đã tạo

- concepts/pages/play-page-concept-light-v2.svg
- concepts/pages/play-page-concept-dark-v2.svg

### Bố cục chính

- 🧭 Sidebar chung ở bên trái, mục **Chơi** được làm nổi bật.
- 🧱 Các trang phác thảo tiếp theo tiếp tục dùng đúng header, sidebar và footer chung đã chốt.
- 🧾 Header hiển thị tên trang, trạng thái camera, nút đổi giao diện và tài khoản.
- 🧱 Khu vực bàn game là vùng nội dung chính.
- 🏆 Ba thẻ thông tin hiển thị điểm, cấp độ và số dòng.
- 🧩 Khối tiếp theo nằm trong một thẻ dọc bên trái bàn game, hiển thị 3 khối sắp rơi và chỉ để xem trước.
- 📷 Khu vực camera nằm bên phải và chia thành tay trái, tay phải.
- 🟢 Trạng thái camera hiển thị rõ camera đang sẵn sàng hay cần xử lý.
- ⏸️ Có nút Tạm dừng và Chơi lại trên đầu vùng chơi.

### Khu vực camera

Camera panel dự kiến gồm

- **Tay trái** hiển thị thành một danh sách dọc gồm đúng ba hàng. Mỗi hàng vẽ **khối đang rơi** ở hướng 1, 2 hoặc 3 kèm biểu tượng số ngón tay tương ứng.
- **Tay phải** nằm trong khu vực riêng để hiển thị trạng thái điều khiển trái, phải hoặc rơi nhanh.
- Trạng thái nhận diện riêng cho mỗi tay.
- Phương thức hiện tại là Camera hoặc Bàn phím.
- Nút **Tắt camera** / **Bật camera** ngay dưới khung hình, dùng được bất cứ lúc nào. Tắt giữa trận thì trận tạm dừng; bật lại rồi bấm **Tiếp tục** để chơi tiếp.
- Khu vực mở rộng cho tín hiệu camera, điểm mốc bàn tay và thông tin xử lý.

Bản phác thảo đã đưa danh sách Tay trái thẳng vào camera panel. Hai concept dùng chung bố cục này

- concepts/pages/play-page-concept-light-v2.svg
- concepts/pages/play-page-concept-dark-v2.svg

Các nhãn như **Đã nhận diện** và **Đang chờ** chỉ là trạng thái minh họa. Chưa chốt điều kiện tạo ra từng trạng thái.

### Những trạng thái giao diện cần thiết kế tiếp

- 🟢 Sẵn sàng trước trận đấu.
- 🎮 Đang chơi.
- ⏸️ Đang tạm dừng.
- 📷 Camera bị tắt hoặc chưa được cấp quyền.
- 🖐️ Chưa nhận diện một hoặc hai bàn tay.
- ⚠️ Camera gặp lỗi.
- 🏁 Kết thúc trận đấu.

### Những phần chưa chốt trong trang Chơi

- Model và bộ dữ liệu nhận diện bàn tay.
- Ngưỡng confidence và số frame ổn định trước khi phát lệnh.
- Bàn game có bao nhiêu cột và hàng trên giao diện.
- Hiển thị camera trực tiếp hay chỉ hiển thị trạng thái nhận diện.
- Tốc độ rơi, tốc độ di chuyển ngang và thời gian chờ khi mất cả hai tay.
- Cách phản hồi khi camera mất tín hiệu hoặc quyền camera bị từ chối.

### Test giao diện sơ bộ

#### 🎮 TEST-PLAY-UI-001 · Bố cục trang Chơi

- Given người dùng mở mục Chơi
- Then nhìn thấy bàn game, điểm số, khối tiếp theo và khu vực camera
- And mục Chơi được làm nổi bật trên sidebar

Trạng thái PENDING

#### 📷 TEST-PLAY-UI-002 · Khu vực camera hai tay

- Given trang Chơi đang hiển thị
- Then khu vực camera có vùng tay trái và tay phải
- And vùng Tay trái hiển thị ba hàng lựa chọn xếp dọc, mỗi hàng có hình khối và biểu tượng số ngón tương ứng
- And trạng thái của mỗi tay có vị trí riêng
- And camera có trạng thái sẵn sàng hoặc cần xử lý
- When người chơi bấm Tắt camera giữa trận
- Then webcam ngừng hoạt động và trận đấu tạm dừng

Trạng thái PASS

#### 🧩 TEST-PLAY-UI-003 · Khối tiếp theo

- Given người chơi đang ở trang Chơi
- Then khu vực Khối tiếp theo nằm gần bàn game
- And khu vực này hiển thị đúng 3 khối sắp rơi theo thứ tự, ở hướng mặc định
- And các khối được thể hiện bằng hình ảnh dễ nhận diện
- And người chơi không có thao tác nào để đổi hoặc bỏ qua khối

Trạng thái PASS

## 🧠 Logic điều khiển hai tay

Phần này chuyển bộ phác thảo cử chỉ thành một luồng logic dễ triển khai. Đây là bản đặc tả ý tưởng, chưa chốt model Computer Vision, ngưỡng tin cậy hoặc tốc độ cụ thể.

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

~~~text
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
~~~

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

Concept panel được đưa trực tiếp vào khu vực Tay trái của hai bản phác thảo trang Chơi

- concepts/pages/play-page-concept-light-v2.svg
- concepts/pages/play-page-concept-dark-v2.svg

Khi đưa vào giao diện thật, thẻ của cử chỉ đang giơ cần có viền nổi bật. Khi tay trái không ra cử chỉ chọn ô, không thẻ nào được tô viền.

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

Tay phải chỉ điều khiển khối khi hệ thống còn nhận diện được cử chỉ ổn định. Tốc độ ngang chính xác và tốc độ rơi nhanh sẽ chốt sau khi thử nghiệm thực tế.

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

~~~text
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
~~~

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
- Cách tiếp tục trận đấu sẽ chốt sau. Đề xuất ban đầu là nhận diện lại hai tay hoặc nhấn nút tiếp tục.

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

Nội dung dự kiến

~~~text
🎉 Trận đấu kết thúc
Điểm của bạn: 12 480
Thứ hạng: #08
[ Chơi lại ]   [ Trang chủ ]
~~~

### 8. Luồng tổng hợp

~~~text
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
~~~

### 9. Thông số vận hành đã chốt (mặc định, cấu hình được)

- **Model nhận diện bàn tay:** MediaPipe HandLandmarker (`@mediapipe/tasks-vision`), tối đa 2 bàn tay, 21 điểm mốc/bàn tay + bộ phân loại cử chỉ hình học (rule-based).
- **Ngưỡng confidence mặc định:** `minHandDetectionConfidence = 0.6`, `minTrackingConfidence = 0.6`.
- **Số frame ổn định (debounce):** `6 frame` liên tiếp (~200 ms ở 30 FPS) trước khi phát lệnh. Tay phải thôi cử chỉ `3 frame` là dừng lệnh.
- **Cooldown tay trái:** `600 ms` giữa hai lần đổi hướng.
- **Tốc độ rơi thường:** `800 ms/ô` ở Level 1, giảm `65 ms` mỗi level (tối thiểu `120 ms/ô`).
- **Tốc độ rơi nhanh (`FAST_DROP`):** `60 ms/ô`.
- **Tốc độ di chuyển ngang:** bước đầu ngay lập tức. Camera: chờ `400 ms` rồi lặp mỗi `300 ms`; bàn phím: lặp mỗi `200 ms`.
- **Thời gian chờ trước `PAUSED_HANDS_OUT`:** `800 ms` không thấy cả 2 tay; thoát bằng cách thấy lại 2 tay (đếm ngược 2 giây) hoặc bấm nút **Tiếp tục**.
- **Quy tắc xếp hạng sau `GAME_OVER`:** xếp theo điểm cao nhất của mỗi `user_id`; bằng điểm ưu tiên `duration_seconds` ngắn hơn, rồi `played_at` sớm hơn.

### 🧪 Test logic dự kiến

#### 🤲 TEST-GESTURE-001 · Tay trái chọn hướng

- Given một khối đang rơi
- When hệ thống nhận diện 1, 2 hoặc 3 ngón ở tay trái
- Then khối đang rơi đổi sang mặt trong ô tương ứng
- And mặt vừa rơi hiện ra ở ô đó
- And hàng chờ Khối tiếp theo không thay đổi

Trạng thái PENDING

#### 👉 TEST-GESTURE-002 · Tay phải di chuyển ngang

- Given hệ thống nhận diện ngón trỏ nghiêng trái hoặc phải ở tay phải
- Then khối di chuyển từ từ theo hướng tương ứng
- When tay phải mở ra hoặc không còn được nhận diện
- Then chuyển động ngang dừng lại và khối tiếp tục rơi bình thường

Trạng thái PENDING

#### 👌 TEST-GESTURE-003 · Tay phải rơi nhanh

- Given người chơi vừa nắm tay phải trong lúc khối hiện tại đang rơi
- Then khối chuyển sang trạng thái rơi nhanh

Trạng thái PENDING

#### ⏸️ TEST-GESTURE-004 · Mất cả hai tay

- Given hệ thống không nhận diện được cả hai tay
- Then trận đấu chuyển sang PAUSED_HANDS_OUT
- And khối dừng rơi
- And giao diện hiển thị lý do tạm dừng

Trạng thái PASS

#### 🔒 TEST-GESTURE-005 · Giữ nguyên cử chỉ tay trái

- Given người chơi vừa giơ một ngón để đổi mặt
- When người chơi tiếp tục giữ một ngón qua thời gian cooldown
- Then khối và ba ô không đổi thêm
- When người chơi hạ tay rồi giơ lại một ngón
- Then khối và ô 1 đổi về như trước

Trạng thái PASS

#### 🔓 TEST-GESTURE-006 · Nắm tay không dính sang khối mới

- Given người chơi đang nắm tay phải và khối hiện tại vừa hạ cánh
- When khối mới xuất hiện và tay phải vẫn nắm
- Then khối mới rơi bình thường và giao diện nhắc nới tay rồi nắm lại
- When người chơi chuyển sang chỉ trái hoặc phải
- Then khối mới đi ngang ngay, không cần mở tay
- When người chơi nắm tay lại
- Then khối mới rơi nhanh

Trạng thái PENDING

#### 🧩 TEST-QUEUE-001 · Hàng chờ chỉ để xem trước

- Given khối T đang rơi và hàng chờ là I, O, S
- When người chơi đổi hướng, di chuyển hoặc cho khối rơi nhanh nhưng khối chưa hạ cánh
- Then hàng chờ vẫn là I, O, S
- When khối T hạ cánh và được cố định
- Then khối I rơi xuống ở hướng mặc định
- And hàng chờ gồm O, S và một khối mới từ 7-bag

Trạng thái PASS

#### 🏁 TEST-GAMEOVER-001 · Bảng kết quả

- Given trận đấu kết thúc vì người chơi thua
- Then hệ thống hiển thị điểm số cuối cùng
- And hệ thống hiển thị thứ hạng
- And hệ thống hiển thị icon chúc mừng
- And có nút Chơi lại và Trang chủ

Trạng thái PENDING

## 🛠️ Phương án kỹ thuật & kế hoạch đã chốt

Phần này chốt đầy đủ công nghệ, dữ liệu, API, luật game, cấu trúc repo và quy ước nhóm để **2 thành viên có thể bắt tay triển khai song song ngay**.

### 1. Kiến trúc & Tech Stack

| Tầng | Lựa chọn đã chốt | Lý do chọn |
|---|---|---|
| **Frontend** | **React 18 + Vite + TypeScript** + `react-router-dom` | Nhẹ, nhanh, cùng ngôn ngữ TypeScript với backend, không tốn chi phí SSR |
| **Styling** | **CSS Variables (Design Tokens)** | Khớp 1-1 với bảng màu Light/Dark, dễ duy trì, không phụ thuộc UI kit nặng |
| **Game Render** | **HTML5 Canvas 2D** | Mượt ở 60 FPS, tách biệt hoàn toàn logic game khỏi React re-render |
| **Computer Vision** | **`@mediapipe/tasks-vision` (HandLandmarker)** chạy **client-side** (WebGL/WASM) + rule-based classifier (TypeScript) | Độ trễ thấp (30+ FPS), không stream video lên server, dễ giải thích khi bảo vệ môn CV và chỉnh ngưỡng trực tiếp ở `/ai-lab` |
| **Backend** | **Node.js + Express + TypeScript** + **Zod** | Phổ biến, dễ học, dùng chung type/contract với frontend |
| **ORM & Migration** | **Prisma ORM** | Type-safe, migration & seed PostgreSQL gọn gàng |
| **Xác thực** | **JWT lưu trong `HttpOnly` cookie** (`SameSite=Lax`) + mã hóa mật khẩu **`bcrypt` (cost 12)** | An toàn hơn `localStorage`, đăng xuất đơn giản bằng xóa cookie |
| **Database** | **PostgreSQL 16** (chạy local bằng **Docker Compose**) | Đúng yêu cầu dự án, đồng nhất môi trường giữa 2 thành viên |
| **Kiểm thử** | **Vitest** (logic Tetris & gesture classifier) + **Postman/Bruno** (API) | Test nhanh logic lõi trước khi nối UI/camera |

~~~text
[ Trình duyệt người dùng ]
  ├── React UI (10 route, Light/Dark, SVG icons)
  ├── Game Engine (Canvas 2D, 10×20, 7-bag)
  └── CV Pipeline (Webcam → MediaPipe HandLandmarker → Gesture Classifier)
          │
          │ HTTPS / JSON + HttpOnly Cookie
          ▼
[ Backend Express + TypeScript ]
  ├── Auth / Profile / Settings
  ├── Matches / History / Leaderboard
  └── Prisma ORM
          │
          ▼
[ PostgreSQL 16 (Docker Compose) ]
~~~

> **Lưu ý:** Python/OpenCV không bắt buộc cho runtime web; nếu nhóm cần vẽ biểu đồ hoặc đánh giá độ chính xác cử chỉ trong báo cáo môn học thì có thể dùng script Python riêng đọc dữ liệu log xuất từ `/ai-lab`.

### 2. Thiết kế Database Schema (PostgreSQL)

~~~sql
-- 1. Người dùng
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(32) NOT NULL UNIQUE,      -- duy nhất toàn hệ thống
  password_hash TEXT NOT NULL,                    -- bcrypt hash, không lưu plaintext
  display_name  VARCHAR(50) NOT NULL,             -- có thể trùng
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Lịch sử trận đấu & điểm số
CREATE TABLE game_matches (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score            INTEGER NOT NULL CHECK (score >= 0),
  lines_cleared    INTEGER NOT NULL DEFAULT 0 CHECK (lines_cleared >= 0),
  level_reached    INTEGER NOT NULL DEFAULT 1 CHECK (level_reached >= 1),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
  control_mode     VARCHAR(16) NOT NULL CHECK (control_mode IN ('camera', 'keyboard')),
  played_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_matches_leaderboard ON game_matches (played_at DESC, score DESC);
CREATE INDEX idx_matches_user_history ON game_matches (user_id, played_at DESC);

-- 3. Cài đặt người dùng
CREATE TABLE user_settings (
  user_id              UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  default_control      VARCHAR(16) NOT NULL DEFAULT 'camera' CHECK (default_control IN ('camera', 'keyboard')),
  gesture_sensitivity  DECIMAL(3,2) NOT NULL DEFAULT 0.60 CHECK (gesture_sensitivity BETWEEN 0.30 AND 0.95),
  show_camera_overlay  BOOLEAN NOT NULL DEFAULT TRUE,
  theme                VARCHAR(8) NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  reduced_motion       BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
~~~

- **Seed data:** tạo sẵn 5–8 tài khoản mẫu và ~20 trận đấu để kiểm thử `/leaderboard` (`week`, `month`, `all`) và `/history`.

### 3. Đặc tả API Contract (REST JSON)

| Nhóm | Method & Route | Auth | Mô tả |
|---|---|---|---|
| **Health** | `GET /api/health` | Không | Kiểm tra server & kết nối DB |
| **Auth** | `POST /api/auth/register` | Không | `{ username, password, displayName }` → `201` (trả `409` nếu trùng `username`) |
| **Auth** | `POST /api/auth/login` | Không | `{ username, password }` → set `HttpOnly` cookie, trả thông tin user |
| **Auth** | `POST /api/auth/logout` | Có | Xóa cookie phiên đăng nhập |
| **Auth** | `GET /api/auth/me` | Có | Lấy thông tin user đang đăng nhập (`401` nếu chưa đăng nhập) |
| **Profile** | `GET /api/profile` | Có | Thông tin tài khoản + tổng trận, điểm cao nhất, thứ hạng hiện tại |
| **Profile** | `PATCH /api/profile` | Có | Đổi `displayName` |
| **Settings** | `GET /api/settings` | Có | Lấy cấu hình trong `user_settings` |
| **Settings** | `PATCH /api/settings` | Có | Cập nhật `defaultControl`, `gestureSensitivity`, `showCameraOverlay`, `theme`, `reducedMotion` |
| **Matches** | `POST /api/matches` | Có | Lưu trận đấu `{ score, linesCleared, levelReached, durationSeconds, controlMode }` |
| **History** | `GET /api/matches/me?page=1&limit=20` | Có | Thống kê cá nhân + danh sách trận gần đây (phân trang) |
| **Leaderboard** | `GET /api/leaderboard?range=week\|month\|all&limit=50` | Không | Top người chơi theo điểm cao nhất trong khoảng thời gian |

Quy ước chung:
- Mọi lỗi trả dạng `{ error: { code: string, message: string } }`.
- Mã HTTP chuẩn: `200`, `201`, `400` (dữ liệu sai), `401` (chưa đăng nhập), `409` (trùng `username`), `500` (lỗi hệ thống).
- Chưa đăng nhập vẫn chơi được ở `/play`, nhưng không gọi `POST /api/matches` (hiển thị nhắc đăng nhập để lưu điểm).

### 4. Đặc tả kỹ thuật Computer Vision

- **Lật gương camera (mirror):** khung hình hiển thị được lật ngang để tự nhiên như soi gương. Bộ nhận diện phải quy đổi `handedness` theo góc nhìn thực tế của người chơi (tay trái nằm nửa trái, tay phải nằm nửa phải).
- **Định nghĩa cử chỉ hình học (từ 21 điểm mốc MediaPipe):**
  - Trạng thái từng ngón (duỗi/gập) dựa vào khoảng cách từ đầu ngón (`TIP`) đến cổ tay (`WRIST`) so với khớp giữa (`PIP`).
  - **Tay trái:** `1` ngón duỗi (chỉ trỏ) → ô `1`; `2` ngón duỗi (trỏ + giữa) → ô `2`; `3` ngón duỗi (trỏ + giữa + áp út) → ô `3`; các dáng khác, gồm bàn tay mở, không có lệnh.
  - **Tay phải:** chỉ ngón trỏ duỗi và nghiêng khỏi phương thẳng đứng `20°–110°` → `MOVING_LEFT` hoặc `MOVING_RIGHT` theo hướng nghiêng trong gương (dưới `20°` là không có lệnh); `0` ngón duỗi (nắm tay) → `FAST_DROP`; `5` ngón duỗi (bàn tay mở) → `STOP`.
- **Output chuẩn gửi sang Game Engine & `/ai-lab`:**

~~~ts
export type LeftGesture = 'NONE' | 'ROTATE_1' | 'ROTATE_2' | 'ROTATE_3';
export type RightGesture = 'NONE' | 'LEFT' | 'RIGHT' | 'FAST_DROP' | 'STOP';

export interface HandDetectionSnapshot {
  timestamp: number;
  leftHand: { detected: boolean; gesture: LeftGesture; confidence: number; landmarks: Point3D[] };
  rightHand: { detected: boolean; gesture: RightGesture; confidence: number; landmarks: Point3D[] };
  fps: number;
  latencyMs: number;
}
~~~

- **Hiển thị ở `/play`:** khung video nhỏ đã lật gương kèm overlay landmark đơn giản (có tùy chọn tắt trong `/settings`).

### 5. Thông số Game Engine & Bàn phím dự phòng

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

### 6. Design Tokens (CSS Variables)

~~~css
:root {
  --font-sans: 'IBM Plex Sans', system-ui, sans-serif;
  --bg-page: #ECE4D9;
  --bg-surface: #F7F1E9;
  --bg-sidebar: #D8CDBE;
  --bg-card: #D9CFC2;
  --text-primary: #1F2933;
  --accent-action: #B6402C;
  --accent-cv: #2B7A78;
  --accent-score: #C9952E;
}

[data-theme='dark'] {
  --bg-page: #121516;
  --bg-surface: #1B1F21;
  --bg-sidebar: #363C3F;
  --bg-card: #303638;
  --text-primary: #F2EFE9;
  --accent-action: #E06B4F;
  --accent-cv: #62A9A0;
  --accent-score: #D4A843;
}
~~~

### 7. Quy định kiến trúc thư mục & Quy ước Git nhóm

Cấu trúc monorepo được chốt chi tiết đến cấp `src/` để hai thành viên đặt file thống nhất và không giẫm chân nhau:

~~~text
CV_TetrisGamee/
├── docker-compose.yml                # PostgreSQL 16 local
├── .env.example                      # Mẫu biến môi trường (không commit .env thật)
├── .gitignore                        # Loại trừ .env, node_modules, dist, volume DB
├── apps/
│   ├── web/                          # Frontend: React 18 + Vite + TS (UI, Game, CV)
│   │   ├── public/
│   │   │   └── assets/               # Bản phục vụ tĩnh cho logo/icon/models nếu cần
│   │   ├── src/
│   │   │   ├── app/                  # Router, providers (AuthContext, ThemeContext)
│   │   │   ├── components/
│   │   │   │   ├── layout/           # Shell dùng chung: Header, Sidebar, Footer, AppLayout
│   │   │   │   └── ui/               # Component tái sử dụng: Button, Card, Modal, StateView, Icon
│   │   │   ├── pages/                # 10 trang ứng với 10 route
│   │   │   │   ├── HomePage.tsx      # /
│   │   │   │   ├── PlayPage.tsx      # /play
│   │   │   │   ├── GuidePage.tsx     # /guide
│   │   │   │   ├── LeaderboardPage.tsx # /leaderboard
│   │   │   │   ├── HistoryPage.tsx   # /history
│   │   │   │   ├── AiLabPage.tsx     # /ai-lab
│   │   │   │   ├── SettingsPage.tsx  # /settings
│   │   │   │   ├── ProfilePage.tsx   # /profile
│   │   │   │   ├── LoginPage.tsx     # /login
│   │   │   │   └── RegisterPage.tsx  # /register
│   │   │   ├── game/                 # Lõi Tetris (thuần TS + Canvas renderer, không dính React)
│   │   │   │   ├── types.ts          # Kiểu Board, Piece, GameState, RotationIndex
│   │   │   │   ├── config.ts         # Kích thước 10×20, tốc độ, điểm, debounce/cooldown
│   │   │   │   ├── pieces.ts         # 7 khối Tetromino & 4 hướng xoay (Default, 1, 2, 3)
│   │   │   │   ├── engine.ts         # Vòng lặp logic, va chạm, wall kick, đổi hướng, hàng chờ, tính điểm
│   │   │   │   ├── renderer.ts       # Canvas 2D renderer cho bàn game & 3 khối tiếp theo
│   │   │   │   └── __tests__/        # Unit test Vitest cho Game Engine
│   │   │   ├── cv/                   # Computer Vision client-side (thuần TS)
│   │   │   │   ├── types.ts          # HandDetectionSnapshot, LeftGesture, RightGesture
│   │   │   │   ├── camera.ts         # Xin quyền getUserMedia, mirror video, xử lý lỗi
│   │   │   │   ├── landmarker.ts     # Wrapper MediaPipe HandLandmarker (2 tay, 21 điểm mốc)
│   │   │   │   ├── classifier.ts     # Rule-based phân loại cử chỉ + debounce
│   │   │   │   ├── tracker.ts       # Nối webcam → điểm mốc → cử chỉ → snapshot
│   │   │   │   ├── handControls.ts  # Chuyển snapshot thành lệnh game: bỏ qua lệnh còn giữ từ khối trước, cooldown, tạm dừng khi mất tay
│   │   │   │   ├── overlay.ts       # Vẽ điểm mốc lên khung hình
│   │   │   │   ├── measure.ts       # Đo tỷ lệ nhận đúng cho báo cáo (AI Lab)
│   │   │   │   ├── mock.ts           # Mock snapshot để dev /play & /ai-lab không cần webcam
│   │   │   │   └── __tests__/        # Unit test Vitest cho Gesture Classifier
│   │   │   ├── hooks/                # Custom hooks (useAuth, useTheme, useGameLoop, useHandTracking)
│   │   │   ├── services/             # Giao tiếp backend (api.ts dùng chung)
│   │   │   ├── styles/               # tokens.css (Light/Dark), global.css, layout.css
│   │   │   ├── types/                # Shared frontend types (User, Match, Settings, API error)
│   │   │   └── main.tsx              # Entry point React
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── api/                          # Backend: Express + TypeScript + Prisma + Zod
│       ├── prisma/
│       │   ├── schema.prisma         # 3 bảng: users, game_matches, user_settings
│       │   ├── migrations/           # Lịch sử migration PostgreSQL
│       │   └── seed.ts               # Dữ liệu mẫu (5–8 user, ~20 trận)
│       ├── src/
│       │   ├── config/               # env.ts (validate biến môi trường), prisma.ts
│       │   ├── middlewares/          # auth.ts (verify HttpOnly JWT), errorHandler.ts, validate.ts
│       │   ├── modules/              # Chia theo feature (routes, controller, service, schema)
│       │   │   ├── auth/             # register, login, logout, me
│       │   │   ├── profile/          # GET/PATCH /api/profile
│       │   │   ├── settings/         # GET/PATCH /api/settings
│       │   │   ├── matches/          # POST /api/matches, GET /api/matches/me
│       │   │   └── leaderboard/      # GET /api/leaderboard
│       │   ├── utils/                # password.ts (bcrypt), jwt.ts
│       │   ├── app.ts                # Khởi tạo Express, CORS, cookie-parser, gắn routes
│       │   └── server.ts             # Entry point listen port
│       ├── .env.example
│       ├── package.json
│       └── tsconfig.json
├── assets/                           # Nguồn gốc thiết kế: logo, 12 SVG icon, header/footer SVG
├── concepts/pages/                   # 20 SVG phác thảo (10 route × light/dark)
├── .project-backup/                  # Backup lịch sử thiết kế
├── README.MD
├── BAN_GIAO_VY.md
├── CODE_HANDOFF.md
├── PHAN_CONG.md
├── KICH_BAN_DEMO.md
└── project-state.md
~~~

**Quy tắc đặt file & ranh giới module:**

- **Tách biệt logic và UI:** `apps/web/src/game/` và `apps/web/src/cv/` là TypeScript thuần, **không import React/component**; UI ở `pages/` kết nối qua `hooks/`.
- **Quy ước đặt tên:** Component/Page dùng `PascalCase.tsx`; hook dùng `useCamelCase.ts`; service/logic/module dùng `camelCase.ts`; test đặt trong `__tests__/*.test.ts`.
- **Backend theo module (`apps/api/src/modules/<feature>/`):** mỗi module gồm `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.schema.ts` (Zod) — không viết logic SQL/Prisma trực tiếp trong route.
- **Một nguồn dữ liệu duy nhất cho icon/design:** không copy mã màu rời rạc vào từng file CSS/TSX — luôn dùng CSS variable từ `src/styles/tokens.css`.
- **Ranh giới tránh conflict Git:** Vỹ phụ trách `apps/api/`, `styles/`, `components/`, `services/`, và 8 trang dữ liệu/tài khoản; Phúc phụ trách `game/`, `cv/`, `PlayPage.tsx`, `AiLabPage.tsx`.

**Quy ước Git nhóm:**

- **Nhánh Git:** `main` luôn chạy ổn định; mỗi tính năng tạo nhánh riêng (`feat/<ten-viec>`, `fix/<ten-loi>`), tạo Pull Request và review chéo trước khi merge vào `main`.
- **Không commit:** `.env`, `node_modules/`, `dist/`, dữ liệu volume PostgreSQL local.
- **Quy ước commit:** ngắn gọn, rõ mục tiêu (ví dụ: `feat(api): add register and login endpoints`).

### 8. Milestones triển khai (2 thành viên làm song song)

| Giai đoạn | Mục tiêu | Đầu ra đạt chuẩn (Done) |
|---|---|---|
| **M1 · Nền móng** | Khởi tạo repo, Docker PostgreSQL, shared shell & auth | Chạy được DB + API auth + 10 route shell Light/Dark giống SVG |
| **M2 · Game & Dữ liệu** | Tetris Canvas (bàn phím) + lưu điểm + lịch sử + leaderboard | Chơi trọn trận bằng bàn phím, lưu DB theo `user_id`, xem xếp hạng |
| **M3 · Computer Vision** | Tích hợp MediaPipe 2 tay vào `/play` & xây `/ai-lab` | Điều khiển được 2 tay mượt, `PAUSED_HANDS_OUT` hoạt động, chỉnh ngưỡng ở `/ai-lab` |
| **M4 · Hoàn thiện** | Settings, Profile, states lỗi/rỗng, test & diễn tập demo | Đạt toàn bộ acceptance test chính, sẵn sàng fallback bàn phím khi thuyết trình |

---

## 🧱 SVG dùng chung cho Header và Footer

Hai SVG này là mẫu giao diện dùng chung cho toàn bộ website.

- assets/layout/shared-header.svg
- assets/layout/shared-footer.svg

### Header dùng chung

- Logo VP ở bên trái.
- Tên dự án TETRIC GAME.
- Tiêu đề trang hiện tại.
- Lời chào tài khoản.
- Avatar chữ A.
- Nút đổi sáng tối nằm bên phải avatar.
- Nút mở hoặc thu gọn sidebar.
- Font dùng IBM Plex Sans.

### Footer dùng chung

Footer căn phải toàn bộ nội dung và giữ nguyên các thông tin đã chốt

- Nguyễn Tuấn Vỹ · Nguyễn Hoàng Trọng Phúc
- Project · TETRIC GAME
- Class · Computer Vision

Hai SVG là asset phác thảo trực quan. Khi triển khai giao diện, cấu trúc này sẽ được chuyển thành component dùng chung và màu sẽ lấy theo token của chế độ sáng hoặc tối.

## 🧰 Bộ phác thảo bàn giao cho người code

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

Tài liệu bàn giao đầy đủ nằm tại CODE_HANDOFF.md.

Mọi concept dùng chung header, sidebar, footer, IBM Plex Sans và hệ màu đã chốt. Các concept này mô tả giao diện và trạng thái cần có. Logic Computer Vision và kết nối PostgreSQL được triển khai ở bước sau.

## 🗂️ Cấu trúc tài liệu hiện tại

~~~text
CV_TetrisGame/
├── 📄 README.MD
├── 📝 project-state.md
├── 🗂️ concepts/
│   └── 📄 pages/
│       ├── homepage-concept-light-final.svg / homepage-concept-dark-final.svg
│       ├── play-page-concept-light-v2.svg / play-page-concept-dark-v2.svg
│       ├── guide-page.svg / guide-page-dark.svg
│       ├── leaderboard-page.svg / leaderboard-page-dark.svg
│       ├── history-page.svg / history-page-dark.svg
│       ├── ai-lab-page.svg / ai-lab-page-dark.svg
│       ├── settings-page.svg / settings-page-dark.svg
│       ├── profile-page.svg / profile-page-dark.svg
│       ├── login-page.svg / login-page-dark.svg
│       └── register-page.svg / register-page-dark.svg
├── 🎨 assets/
│   ├── 🧱 logo-vp-tetris.svg
│   ├── 🧩 icons/
│       ├── home.svg
│       ├── play.svg
│       ├── guide.svg
│       ├── leaderboard.svg
│       ├── history.svg
│       ├── ai-lab.svg
│       ├── settings.svg
│       ├── profile.svg
│       ├── logout.svg
│       ├── camera.svg
│       ├── keyboard.svg
│       └── theme.svg
│   └── 🧱 layout/
│       ├── shared-header.svg
│       └── shared-footer.svg
└── 🛟 .project-backup/
    └── 📦 2026-12-21-before-design-spec/
~~~

> ✅ Tài liệu đã chốt đầy đủ phương án thiết kế, công nghệ, schema PostgreSQL, API contract, thông số CV/game và quy ước nhóm. Sẵn sàng chuyển sang giai đoạn phân công và triển khai code.












