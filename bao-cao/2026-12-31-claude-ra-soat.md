# Rà soát toàn bộ web, kỹ nhất phần xếp lịch và tính tiền

- **Ai làm:** Claude
- **Ngày:** 30 và 31/12/2026
- **Nhánh code, mã commit:** `chuan-bi-affiliate`, các commit `bbd38a2`, `e3c46ee`, `9d876b9`, đã gộp vào `main`
- **Đã lên web thật chưa:** rồi

Lần trước các bài kiểm đều đạt mà lịch vẫn sai, vì bài kiểm chỉ thử khách đi từ TP.HCM. Lần này thử thêm nơi xuất phát khác, gia đình đông bé, tới khuya, về trong ngày, và cộng tay từng dòng.

## Đã làm

**Lỗi xếp lịch và tính tiền ở trang Đà Lạt**

| Trước | Sau |
|---|---|
| Đi từ đâu cũng tới lúc 13:30 như từ TP.HCM. Nha Trang bị mất cả buổi sáng, Đà Nẵng thì được xếp đi chơi lúc còn đang trên đường | Giờ tới, giờ về tính theo số tiếng đường của từng nơi: Nha Trang cỡ 10 giờ rưỡi, Đà Nẵng cỡ 20 giờ |
| 1 người lớn, 3 bé vẫn thuê 2 xe máy, dù chỉ một người biết lái | Số xe không nhiều hơn số người lớn. Quá 2 bé một xe thì nhắc, có nút đổi sang ô tô |
| Tới khuya vẫn xếp ăn tối, chợ đêm trong phố, tính tiền xe máy từ ngày đó | Từ 20 giờ trở đi: ăn dọc đường, sáng sau mới nhận xe và tính tiền xe, chợ đêm dời sang tối sau hoặc báo không kịp |
| Đi xe nhà: tổng tiền không nói gì về xăng | Ghi "chưa gồm xăng, phí đường bộ" ngay cạnh tổng |
| Vẫn tính tiền gửi xe ở chợ đêm khi lịch không ghé chợ | Lịch có chợ đêm mới tính |
| Chuyến thứ Sáu tới Chủ nhật dùng giờ cuối tuần cho cả thứ Sáu, có thể tới cáp treo đúng giờ nghỉ trưa | Lẫn ngày thường với cuối tuần thì dùng giờ ngày thường |
| Đổi từ xe đêm sang máy bay, giá vé xe đã nhập vẫn nằm đó và bị tính là vé bay | Đổi loại vé hoặc nơi xuất phát thì xoá giá cũ |
| Về trong ngày, bắt đầu sau 13 giờ: chơi xong mới ăn trưa | Ăn trưa trước |
| Đang ở Đà Lạt, về trong ngày, không thuê xe: tính tiền ăn sáng mà lịch không hiện | Lịch có hiện bữa sáng |
| Nhập gộp cả mục khi một chiều chưa có giá thì báo "giá lạ" sai | Không báo sai nữa |
| Rời lúc 13 hay 15 giờ mà ghi là "Cuối chiều" | Ghi "Chiều" |

Thêm một câu nhắc kèm nút khi cách đi chưa hợp quãng đường: từ Hà Nội, Đà Nẵng nên bay, từ Nha Trang nên đi xe sáng.

**Lịch trình mẫu tới lúc chưa mở cửa**, sửa 3 chỗ trong 125 lịch: Cầu Đất (Đà Lạt), chợ nổi Phong Điền (Cần Thơ), một công viên ở Phú Quốc.

**Để người sau làm tiếp:** [KE-HOACH.md](../KE-HOACH.md), [CACH-TINH.md](../CACH-TINH.md), và lệnh `scripts/so-ket-qua.mjs` so 1.500 chuyến mẫu trước và sau khi sửa. Lệnh kiểm lập lịch cũng được sửa để chạy được trên máy Windows (chưa có máy Windows để chạy thử).

## Kiểm tra

- `node scripts/test-booking-planner.mjs`: 38 đạt, 0 hỏng. Có 8 bài mới, số 30 tới 37.
- Kiểm trên trình duyệt: 82 đạt, 0 hỏng.
- `node scripts/kiem-link.mjs`: 619 link trong trang, 0 hỏng.
- `node scripts/dich.mjs`: 3.379/3.379 câu cho mỗi thứ tiếng Trung, Hàn, Nhật.
- `node scripts/so-ket-qua.mjs`: 1.500 chuyến mẫu, không khác. Thử đổi giá gửi xe trên bản nháp thì lệnh báo đúng 97 chuyến khác.
- Cộng tay hai chuyến, khớp với trang: 2.680.000–2.900.000đ và 4.710.000–5.050.000đ. Từng dòng ở CACH-TINH.md, mục 9.
- Đối chiếu 125 lịch mẫu và 267 địa danh với giờ mở cửa.
- Dò 125 lịch mẫu xem có chạy đường dài ban đêm không: không lịch nào chạy đèo sau khi trời tối. Có hai chặng ô tô về phố lúc chập tối, Ninh Bình 19:10 và Buôn Ma Thuột 19:35.
- Cộng thử từng ngày của cung Hà Giang để viết việc T4: chuyến 3 ngày mà thêm Lũng Cú vào ngày đầu thì 20:20 mới tới chỗ ngủ, nên kế hoạch cấm xếp kiểu đó.
- Bấm thử ở cỡ 320, 360, 390, 768, 1366 px: không tràn ngang, không lỗi đỏ.
- Mở 7 trang trên web thật: không lỗi, không ảnh hỏng.

## Chưa làm được, vì sao

- **Chưa thử trên điện thoại thật**, mới giả lập.
- Chưa kiểm khoảng 1.000 link ra ngoài, vì máy này bị nhiều trang chặn (việc N6).
- Vé chiều về TP.HCM vẫn chưa có giá.
- Đi đường bộ từ Hà Nội hoặc tỉnh khác, giờ tới trong lịch vẫn là số tạm, trang có nhắc (việc N4).
- Giờ tới, kẹt xe, xếp hàng là ước tính, chưa ai đo.
- Luật chở trẻ em bằng xe máy đọc qua hai trang báo ([Hà Tĩnh](https://baohatinh.vn/bon-truong-hop-duoc-phep-cho-ba-bang-xe-may-tu-112025-post272164.html), [VOH](https://voh.com.vn/giao-thong/nhung-truong-hop-nao-nguoi-lai-xe-may-duoc-cho-toi-da-2-nguoi-546175.html)), chưa mở được văn bản gốc.
- Các chỗ còn thô khác: mục 11 của CACH-TINH.md.

## Cần chủ web làm gì

1. Mở trang lập lịch Đà Lạt trên điện thoại của mình, lập thử một chuyến.
2. Từ 01/01/2027 đăng ký tên miền (việc N1).
3. Rủ 5 tới 10 người dùng thử (việc N2).
4. Xem giá vé xe Đà Lạt về TP.HCM.
5. Trả lời việc T9: các lịch mẫu có đổi sang ghi khoảng giờ luôn không. (Đã trả lời trong ngày: đổi. Xem [báo cáo](./2026-12-31-claude-khoang-gio.md).)
