# Soát web còn thiếu gì và bổ sung cho khách đi đoàn

- **Ai làm:** Claude
- **Ngày:** 30/12/2026
- **Nhánh code, mã commit:** `chuan-bi-affiliate` và `main`, commit `4041da3` và `29ce2c6`
- **Đã lên web thật chưa:** Rồi

## Đã làm

- Thêm trang [Đi đông người](https://hoangminh206bh-lab.github.io/DaoViet/di-doan.html) cho lớp, công ty, gia đình đông. Khách chọn số người, các nơi muốn đi theo thứ tự, ngày đi, ngân sách, rồi trang soạn thành một phiếu hỏi giá để chép gửi cho công ty du lịch hoặc in ra. Trang không gửi đi đâu và không lưu gì.
- Thêm trang [Về Dạo Việt](https://hoangminh206bh-lab.github.io/DaoViet/ve-dao-viet.html): giá, giờ mở cửa và ảnh lấy từ đâu, Dạo Việt không phải công ty du lịch, công ty muốn hợp tác thì gửi gì.
- Hai trang có đủ 5 thứ tiếng, vào được từ trang chủ, chân trang và menu trên điện thoại.
- Trang lập lịch Đà Lạt: giá thuê ô tô có tài xế nay đủ cả ba cỡ 4, 7 và 16 chỗ. Trước đó hai cỡ còn trống và xe 4 chỗ ghi thấp hơn bảng giá mới.
- Trang Liên hệ có thêm mục cho công ty du lịch.
- Thêm phần mô tả web và địa danh cho Google đọc.
- Sửa 5 câu ở Thác Voi bị dịch lệch chỗ nhau trong tiếng Trung, Nhật, Hàn. Lời dặn về hang sâu từng hiện thành lời dặn về bậc đá.
- `scripts/dich.mjs` nay tự báo khi một bản dịch có vẻ nằm nhầm chỗ.

## Kiểm tra

- 82 bài kiểm bằng trình duyệt: đạt hết.
- 30 bài kiểm phần tính tiền và xếp lịch Đà Lạt: đạt hết.
- 619 link trong web: không link nào hỏng.
- 3.378 câu dịch mỗi thứ tiếng: đủ. Đã so độ dài và dấu câu của từng cặp, chỉ có Thác Voi bị lệch. Cách này không bắt được câu dịch sai nghĩa.
- Trên GitHub, *Deploy* và *Browser i18n QA* đều đạt.
- Mở lại web thật bằng trình duyệt: trang chủ, Đi đông người, Về Dạo Việt, lập lịch Đà Lạt, Vũng Tàu, Hà Giang. Không báo lỗi, không tràn ngang trên màn hình 390 px.

## Chưa làm được, vì sao

- Vũng Tàu, Hà Giang và 32 vùng còn lại chưa có trang tính tiền như Đà Lạt. Cần thu thập giá từng vùng trước.
- Trang lập lịch Đà Lạt chưa dịch sang tiếng khác.
- 9 nơi ở Đà Lạt chưa đưa lên vì chưa tìm được ảnh giấy phép mở.
- 57 ảnh cần xem lại quyền và 8 ảnh chưa có link giấy phép. Danh sách ở [BANG-GIAY-PHEP.md](https://github.com/hoangminh206bh-lab/DaoViet/blob/main/docs/BANG-GIAY-PHEP.md).
- Chưa có giá vé xe chiều Đà Lạt về TP.HCM.
- Chưa thử trên điện thoại thật, chưa có người bản xứ đọc lại bản dịch.

## Cần chủ web làm gì

- Mở hai trang mới trên điện thoại thật xem có chỗ nào khó bấm hay khó hiểu.
- Bốn việc trong mục **Chờ chủ web** ở [bảng việc](../README.md).
