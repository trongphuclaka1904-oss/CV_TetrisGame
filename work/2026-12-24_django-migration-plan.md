# Kế hoạch chuyển cấu trúc CV_TetrisGame sang Django

## Yêu cầu đã đọc

- Giữ nguyên logic trong `apps/web/src/game/`, `apps/web/src/cv/`, `PlayPage.tsx` và `AiLabPage.tsx`.
- Không đổi hợp đồng hàm trong `services/api.ts` và các kiểu dữ liệu frontend.
- Giữ các route frontend, game loop, camera, MediaPipe, cử chỉ, keyboard fallback và AI Lab.
- Tham khảo cấu trúc Django trong ảnh với project container, Django app, templates, static và các file `manage.py`, `settings.py`, `urls.py`, `asgi.py`, `wsgi.py`.
- Đọc và đối chiếu `README.MD`, `BAN_GIAO_VY.md`, `CODE_HANDOFF.md`, `KICH_BAN_DEMO.md`, `PHAN_CONG.md`, `project-state.md` trước khi sửa.

## Quyết định kiến trúc đề xuất

Giữ `apps/web` là frontend React/Vite. Thêm Django làm lớp host/backend song song, không port game hoặc Computer Vision sang Python. Django sẽ:

1. Phục vụ SPA shell và static assets của bản build Vite.
2. Giữ fallback cho các route `/`, `/play`, `/guide`, `/leaderboard`, `/history`, `/ai-lab`, `/settings`, `/profile`, `/login`, `/register`.
3. Có app `AI_Training_App` cho các endpoint dữ liệu tương thích với contract hiện có khi người dùng yêu cầu nối backend thật.
4. Giữ mock API hiện tại cho đến khi có quyết định rõ ràng về việc chuyển dữ liệu từ `localStorage` sang Django database.

## Tệp dự kiến tạo

- `manage.py`
- `Topic_Container/__init__.py`
- `Topic_Container/settings.py`
- `Topic_Container/urls.py`
- `Topic_Container/asgi.py`
- `Topic_Container/wsgi.py`
- `AI_Training_App/__init__.py`
- `AI_Training_App/apps.py`
- `AI_Training_App/urls.py`
- `AI_Training_App/views.py`
- `AI_Training_App/tests.py`
- `templates/base.html`
- `templates/includes/header.html`
- `templates/includes/footer.html`
- `static/` cho asset Django cần quản lý
- `requirements.txt` hoặc `pyproject.toml`

## Cách giữ nguyên logic

- Không thay đổi các module `game` và `cv`.
- Không thay đổi JSX của các trang chơi và AI Lab.
- Build Vite vào thư mục được Django phục vụ.
- Bảo toàn URL tuyệt đối `/assets/...` và `/assets/models/hand_landmarker.task`.
- Nếu chuyển API sang Django, chỉ thay implementation trong `services/api.ts`, giữ nguyên tên hàm, kiểu trả về và thứ tự gọi `getMe → saveMatch → getProfile`.

## Điểm cần người dùng xác nhận trước khi triển khai

1. Django chỉ làm host cho React và scaffold API, hay phải chuyển toàn bộ giao diện React thành Django templates?
2. Có triển khai database/API Django ngay không, hay giữ mock `localStorage` trong giai đoạn đầu?
3. Có yêu cầu tạo các thư mục tài liệu như `Documents`, `models`, `notebooks`, `report`, `results`, `Rules`, `User_Guide_App` giống ảnh không? Nếu có, cần biết nội dung mong muốn để không tạo thư mục rỗng giả.

## Kiểm thử dự kiến

- `npm.cmd run typecheck`
- `npm.cmd test -- --run`
- `npm.cmd run build`
- `python manage.py check`
- `python manage.py test`
- Kiểm tra Django phục vụ được bundle, logo, icon và model MediaPipe.
- Kiểm tra toàn bộ 10 route frontend vẫn mở được và game/CV hoạt động như trước.
