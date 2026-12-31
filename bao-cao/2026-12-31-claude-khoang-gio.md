# T9: lịch trình mẫu ghi khoảng giờ theo buổi

- **Ai làm:** Claude
- **Ngày:** 31/12/2026
- **Nhánh code, mã commit:** `chuan-bi-affiliate`, `406eee5`, đã gộp vào `main`
- **Đã lên web thật chưa:** rồi

## Đã làm

| Chỗ | Trước | Giờ |
|---|---|---|
| Đầu buổi | "Sáng" | "Sáng khoảng 7 giờ đến 11 giờ rưỡi" |
| Từng nơi | "8:00 – 8:30 Tham quan khoảng 30 phút" | "Tham quan khoảng 30 phút" |
| Từng chặng | "7:45 Xe máy hoặc taxi · khoảng 10 phút" | "Xe máy hoặc taxi · khoảng 10 phút" |
| Đầu ngày | "tham quan 3 giờ 5 phút… cộng lại 5 giờ 5 phút" | "tham quan chừng 3 giờ… cộng lại chừng 5 giờ" |
| Lúc lên đường | "8:30 bắt đầu di chuyển tới Đồng Văn" | "khoảng 8 giờ rưỡi bắt đầu di chuyển tới Đồng Văn" |

- Đủ 5 thứ tiếng, cả 125 lịch.
- Hai ngày chỉ đi đường (Phong Nha, cung Đông Bắc) trước đây ghi "tham quan 0 phút", giờ bỏ phần đó.
- Phép tính giờ trong `clockOf` giữ nguyên, chỉ thêm `partsOf` để gom theo buổi.

## Kiểm tra

- `node scripts/qa-current-site.cjs`: 83 phép kiểm đều đạt. Có một phép kiểm mới: 292 ngày không buổi nào chồng giờ, không trang nào còn giờ sát từng phút. Hai câu kiểm cũ còn chờ "7:45" và "12:20" đã sửa theo cách ghi mới.
- Mở từng lịch bằng từng thứ tiếng ở màn 320 px, 625 lượt: không lỗi, không tràn ngang.
- `node scripts/test-booking-planner.mjs`: 38 đạt. `node scripts/so-ket-qua.mjs`: 1.500 chuyến không khác. `node scripts/kiem-link.mjs`: 619 link, 0 hỏng.
- Xem bằng mắt: 320, 390, 1366 px và bản in A4.

## Chưa làm được, vì sao

- Chưa mở trên điện thoại thật, chỉ thử bằng trình duyệt chỉnh khổ màn hình.

## Cần chủ web làm gì

- Mở trang Lịch trình trên điện thoại, xem cách ghi mới đã vừa ý chưa.
