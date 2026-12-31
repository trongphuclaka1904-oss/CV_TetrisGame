# Cấu trúc dự án

```text
CV_TetrisGamee/
├── manage.py                  # Lệnh quản lý Django
├── requirements.txt           # Thư viện Python của web
├── Topic_Container/           # Cấu hình Django, địa chỉ chung, phần chung cho /api
├── Account_App/               # Đăng ký, đăng nhập, hồ sơ, cài đặt
├── Game_App/                  # Trang Chơi, Luyện cử chỉ, AI Lab, lịch sử, bảng xếp hạng, lưu trận
│   ├── models.py              # Bảng Match (trận đấu)
│   ├── ranking.py             # Luật xếp hạng
│   ├── views.py
│   ├── management/commands/   # seed_demo: tạo người chơi mẫu
│   ├── templates/Game_App/
│   ├── typescript/            # Mã nguồn game và nhận diện tay (sửa ở đây)
│   │   ├── src/game/          # Luật Tetris, vẽ bàn game
│   │   ├── src/cv/            # Camera, MediaPipe ở luồng riêng, dáng tay, cử chỉ
│   │   ├── src/pages/         # PlayPage, PracticePage, AiLabPage
│   │   ├── src/components/play/, src/hooks/, src/services/, src/styles/
│   │   └── package.json
│   └── static/Game_App/
│       ├── build/             # Kết quả build từ typescript/, không sửa tay
│       └── models/            # Model hand_landmarker.task
├── User_Guide_App/            # Trang chủ, hướng dẫn, trang 404
├── templates/                 # base.html, 404.html và includes/ (header, sidebar, footer, icon)
├── static/                    # css/, js/app.js, icons/, logo
├── ml/                        # Topic 8 (Rock–Paper–Scissors) và mô hình dáng tay cho game
├── .github/workflows/         # Tự chạy test mỗi lần push
├── scripts/                   # run_web.ps1, train_rps.ps1
├── docs/                      # Đặc tả, kiến trúc, API, nghiệm thu, kết quả học máy
├── assets/                    # Bản gốc thiết kế
└── concepts/pages/            # 20 SVG phác thảo
```
