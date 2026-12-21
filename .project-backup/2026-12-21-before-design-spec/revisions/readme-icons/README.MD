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

**Trạng thái** **PENDING**

#### 🎨 TEST-ASSET-001 · Logo VP

- **Given** mã nguồn cần dùng logo chung
- **When** giao diện tải asset logo
- **Then** file assets/logo-vp-tetris.svg tồn tại
- **And** logo thể hiện được V và P
- **And** logo có phong cách khối Tetris

**Trạng thái** **PASS**

---

## 📌 Những điểm chưa chốt

- 🤲 Bộ cử chỉ cụ thể cho từng thao tác trong game
- 🎯 Quy tắc tính điểm
- 🏆 Cách xếp hạng người chơi
- 🧱 Chi tiết giao diện từng trang
- 🛠️ Công nghệ frontend và backend
- 🗄️ Cấu trúc bảng PostgreSQL chi tiết

---

## 🗂️ Cấu trúc tài liệu hiện tại

~~~text
CV_TetrisGame/
├── 📄 README.MD
├── 📝 project-state.md
├── 🎨 assets/
│   └── 🧱 logo-vp-tetris.svg
└── 🛟 .project-backup/
    └── 📦 2026-12-21-before-design-spec/
~~~

> 🚀 Đây là bản đặc tả giao diện và yêu cầu ban đầu. Chưa có chức năng game nào được triển khai.
