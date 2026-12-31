# Nhận dáng bàn tay trong game

MediaPipe tìm 21 điểm mốc trên mỗi bàn tay. Game phải quyết định 21 điểm đó là một ngón, hai ngón, ba ngón, nắm tay, mở tay hay không phải cử chỉ nào. Bản hiện tại kết hợp luật viết tay với một mô hình đã học, và **nhận đúng 98,9%** cử chỉ, so với 95,4% khi chỉ dùng luật.

## Hai cách và cách kết hợp

- **Luật**: ngón tay được tính là duỗi khi đầu ngón xa cổ tay hơn khớp giữa ít nhất 10%. Dễ hiểu và chịu được tay xoay nghiêng, nhưng hay nhầm bàn tay đang nghỉ thành một lệnh.
- **Mô hình**: hồi quy logistic, học từ 13.500 bàn tay thật. Vị trí, độ lớn, hướng và bên tay được đưa về cùng một chuẩn trước khi tính.
- **Kết hợp**: giữ kết quả của luật, trừ khi mô hình cho kết quả đó dưới 10%. Mức 10% được chọn trên tập dữ liệu riêng, không phải tập kiểm tra.

Mô hình chỉ có 246 con số, tính ngay trên trình duyệt. Trang AI Lab hiện kết quả của cả hai cách để so sánh trực tiếp.

## Kết quả

Đo trên 4.800 bàn tay của những người không có trong dữ liệu huấn luyện:

| | Luật | Mô hình | Kết hợp |
|---|---:|---:|---:|
| Nhận đúng 5 dáng tay | 95,4% | 98,6% | **98,9%** |
| Dáng tay khác bị nhầm thành lệnh | 17,2% | 0,7% | **1,5%** |
| Bàn tay đang nghỉ bị nhầm thành lệnh | 31,5% | 2,5% | **6,5%** |

Tọa độ trên lấy từ chú thích của bộ dữ liệu. Đo lại bằng đúng MediaPipe chạy trong trình duyệt:

| | Luật | Mô hình | Kết hợp |
|---|---:|---:|---:|
| 1.012 bàn tay: nhận đúng | 94,2% | 97,1% | **97,4%** |
| Dáng tay khác bị nhầm thành lệnh | 16,4% | 1,2% | **1,6%** |
| 679 bàn tay xoay nghiêng 30–90°: nhận đúng | 98,5% | 92,8% | **97,8%** |

Chỉ dùng mô hình sẽ kém hơn khi tay nghiêng, mà cử chỉ sang trái và sang phải lại cần nghiêng tay. Vì vậy game kết hợp cả hai thay vì bỏ luật.

## Giới hạn

- Các số này chỉ tính những bàn tay MediaPipe đã tìm thấy. Trên ảnh đầy đủ, MediaPipe tìm thấy tay trong 93,2% trường hợp.
- Đây là kết quả trên ảnh tĩnh. Khi chơi còn có nhòe do chuyển động và độ trễ; phần đo trên trang AI Lab dùng để kiểm tra điều này với người chơi thật.

Số liệu đầy đủ: [hand-shape-results.json](hand-shape-results.json). Cách huấn luyện lại: [ml/README.md](../ml/README.md). Dữ liệu: HaGRIDv2, giấy phép CC BY-SA 4.0.
