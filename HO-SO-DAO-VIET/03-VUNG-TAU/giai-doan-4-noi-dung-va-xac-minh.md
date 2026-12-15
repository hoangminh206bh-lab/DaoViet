# Vũng Tàu — Giai đoạn 4: rà soát nội dung, tọa độ và thông tin thực tế

- **Trạng thái:** đã cập nhật dữ liệu và trang chi tiết trên nhánh `arena/06bc2434-daoviet`, chờ chủ dự án duyệt. Chưa merge vào `main`; homepage và Đà Lạt không thay đổi.
- **Mốc kiểm tra:** 15/12/2026 (UTC). Các nguồn đã mở và đối chiếu trong phiên này được ghi trong `data/vung-tau.js` (`sources`, trường `checkedOn`).
- **Mã liên quan:** `data/vung-tau.js`, `js/vung-tau-detail.js`, `css/vung-tau-detail.css`, `vung-tau-diem-den.html`, `scripts/check-vung-tau-data.js`.
- **Không làm trong đợt này:** tìm hoặc thay ảnh (Dot phụ trách); đổi phân nhóm, ID địa danh, ID nhóm; đổi giao diện đã đồng bộ; tour 3D.

## 1. Nguyên tắc đã áp dụng

- Chỉ đặt `coordinates` khi có ít nhất hai nguồn độc lập khớp nhau và kiểm tra được trên bản đồ. Nút Google Maps chỉ hiện khi điều kiện này đạt.
- Phân tách hai loại nội dung trên trang chi tiết:
  - **Thông tin thực tế** (`practicalInfo`, `facts`): có nguồn, mỗi mục có nhãn trạng thái đối chiếu.
  - **Gợi ý của Dạo Việt** (`experiences`, `preparation`, `editorial_hint`): không phải dữ kiện, được gắn nhãn riêng.
- Thông tin mâu thuẫn giữa các nguồn được ghi rõ, không chọn một bản tùy ý. Thông tin chưa xác minh không trình bày như dữ liệu hiện hành.
- Không có nguồn chính thức (Ban quản lý, Giáo phận Bà Rịa, VNAT) xác nhận giờ và giá cho các địa danh; mọi giờ và giá đều được đánh dấu là **chưa xác nhận với đơn vị quản lý**.

## 2. Tọa độ và Maps

| Địa danh | Tọa độ | Nguồn | Quyết định |
|---|---|---|---|
| Tượng Chúa Kitô Vua | 10,3265; 107,0845 | OpenStreetMap (way 235008112) và Wikipedia tiếng Việt, lệch khoảng 60 m | **Đặt**, `attraction`, nút Maps hiện |
| Đình thần Thắng Tam | 10,340239; 107,083051 | Wikidata Q138466306 (không có tham chiếu) và OpenStreetMap (way 221463920), lệch khoảng 10 m | **Đặt**, `attraction`, nút Maps hiện |
| Hải đăng Vũng Tàu | 10,3341; 107,0777 | OSM khớp Wikidata Q16480605 trong khoảng 1 m, nhưng Wikidata nhập từ Wikipedia tiếng Việt nên chưa độc lập. Wikipedia tiếng Việt ghi tọa độ sai khoảng 400 km | **Chưa đặt**; cần nguồn độc lập thứ ba |
| Bạch Dinh | OSM có điểm riêng (một nguồn); Wikidata Q10743096 không có tọa độ | Một nguồn | **Chưa đặt** |
| Mũi Nghinh Phong | 10,32047; 107,08372 (OSM) | Một nguồn | **Chưa đặt** |
| Tháp và Quảng trường Tam Thắng | 10,34554; 107,09722 (OSM, quảng trường) | Một nguồn | **Chưa đặt** |
| Bãi Sau, Bãi Trước | Chưa tra | — | **Chưa đặt** |

## 3. Thông tin thực tế và trạng thái

| Địa danh | Nội dung | Trạng thái | Ghi chú |
|---|---|---|---|
| Bạch Dinh | Vé 15.000 đồng; trẻ em dưới 14 tuổi miễn phí | Đã đối chiếu nguồn | Báo Bà Rịa–Vũng Tàu, 17/5/2025 |
| Bạch Dinh | Giờ mở cửa | **Nguồn mâu thuẫn** | Donatourist (2/2026): 7:00–17:00; Ghiền Vũng Tàu (5/2025): có nghỉ trưa 11:30–13:30 |
| Bạch Dinh | Gửi xe khoảng 10.000 đồng/xe máy, 30.000–50.000 đồng/ô tô | Đã đối chiếu nguồn | Donatourist; giá có thể thay đổi |
| Bạch Dinh | Số nhà 4 hoặc 6 Trần Phú | **Nguồn mâu thuẫn** | BR-VT ghi số 4; các blog ghi 4–6 hoặc 6 |
| Bạch Dinh | Hai lối lên: đường xe và 146 bậc | Đã đối chiếu nguồn | Wikipedia tiếng Việt |
| Tượng Chúa | Miễn phí; thùng quyên góp tự nguyện | Đã đối chiếu nguồn | ITTPA 2022; VnGuide |
| Tượng Chúa | Giờ 7:00–17:00 | **Nguồn mâu thuẫn** (giờ nghỉ trưa) | ITTPA 2022; VinWonders 8/2025; VUTAGO 7/2026; Vesun 1/2026 ghi 11:30–13:30 |
| Tượng Chúa | Quy định trang phục, bỏ giày dép và nón khi vào trong tượng | Đã đối chiếu nguồn | VnGuide; ITTPA 2022; VUTAGO. Cần xác nhận với Ban quản lý |
| Tượng Chúa | Khánh thành 1/12/1995 | Đã đối chiếu nguồn, **có mâu thuẫn** | Wikipedia tiếng Việt ghi 1995; VinWonders ghi mốc 1/12/1994 |
| Hải đăng | Khuôn viên 7:00–22:00; tháp 7:30–17:00 | Đã đối chiếu nguồn | vungtau.travel (6/2026); Green SM (7/2025). Một nguồn ghi tháp 7:00–17:00 tùy ngày |
| Hải đăng | Vào cổng miễn phí; gửi xe 5.000–10.000 đồng/xe máy | Đã đối chiếu nguồn | vungtau.travel; INTOUR (6/2026) |
| Hải đăng | 55 bậc xoắn ốc; đường dốc, cua gắt; xe 16–45 chỗ không lên được | Đã đối chiếu nguồn | INTOUR; vungtau.travel |
| Hải đăng | Khánh thành 15/8/1862; tháp cao 18 m | Đã đối chiếu nguồn | Wikipedia tiếng Việt |
| Đình Thắng Tam | Miễn phí, không thu vé vào cổng | Đã đối chiếu nguồn | Saigon Star Travel (5/2025); Anh Quốc (12/2025) |
| Đình Thắng Tam | Giờ 7:00–11:30 và 13:30–17:00 | **Nguồn mâu thuẫn** | Lalago (5/2025); Crystal Bay (9/2024) ghi như vậy. Crystal Bay (8/2024) ghi 6:00–18:00 kèm địa chỉ số 3, không dùng |
| Đình Thắng Tam | 77A Hoàng Hoa Thám; xếp hạng 25/3/1991 (QĐ 457); khởi dựng 1820 | Đã đối chiếu nguồn | Wikipedia tiếng Việt; địa chỉ thống nhất ở Lalago và Anh Quốc |
| Đình Thắng Tam | Lễ hội Cầu An, Nghinh Ông, Miếu Bà theo âm lịch | Đã đối chiếu nguồn; ngày lễ thay đổi theo năm | Các blog ghi ngày khác nhau |
| Tượng Chúa | Thời gian tham quan 1–2 giờ | Gợi ý của Dạo Việt | Không phải dữ kiện |

Mục chưa có dữ liệu đủ tin cậy, không hiển thị như dữ kiện: giờ mở cửa và quy định nội bộ của Bạch Dinh (có mâu thuẫn), lối tiếp cận cho người khuyết tật của tất cả địa danh, giờ và vé của Tháp và Quảng trường Tam Thắng, Bãi Sau và Bãi Trước, Mũi Nghinh Phong.

## 4. Nội dung đã chỉnh

- `practicalInfo` mới cho Bạch Dinh, Tượng Chúa, Hải đăng và Đình Thắng Tam (giờ, giá, quy định, tiếp cận, lưu ý an toàn, thời gian tham quan).
- `facts` mới có nguồn cho lịch sử các địa danh (Bạch Dinh 1898–1902 và 1907–1916; Tượng Chúa 1972–1995; Hải đăng 1862; Đình Thắng Tam 1820 và 25/3/1991).
- Trang chi tiết có khối **Thông tin thực tế** đặt trước phần gợi ý. Phần trải nghiệm đổi tên thành "Gợi ý trải nghiệm từ Dạo Việt" và phần lưu ý thành "Lưu ý chuẩn bị (gợi ý Dạo Việt)".
- Nguồn không có URL đã kiểm chứng đã bị loại khỏi dữ liệu. Các nguồn hiện có đều có URL lấy từ kết quả tìm kiếm hoặc trang đã mở trong phiên này.

## 5. Mâu thuẫn với báo cáo cũ được sửa

- Giai đoạn 2 và 3 ghi "chưa có tọa độ được xác minh" và "Maps chưa hiển thị". Hiện tại: Tượng Chúa và Đình Thắng Tam đã có tọa độ đủ điều kiện, nút Maps hiện ở hai địa danh này.
- Giai đoạn 2 ghi "chưa có ảnh nào được phê duyệt". Đã có ảnh được duyệt ở Giai đoạn 3 (Bạch Dinh, Đình Thắng Tam, Nghinh Phong, Hải đăng).
- Trang chi tiết trước đây không hiển thị giờ và giá đã có trong dữ liệu. Nay đã hiển thị với trạng thái.
- Bản đồ "3 POI" trong README là cũ; dữ liệu hiện có 8 POI, đã được website nạp.

## 6. Kiểm thử

- `node scripts/check-vung-tau-data.js`: PASS (8 POI, 3 nhóm, nội dung/nguồn/xác minh, media rights, điều kiện Maps).
- Trình duyệt Chromium headless, desktop 1366×768 và mobile 390×844:
  - Không lỗi JavaScript; không tràn ngang; không ảnh hỏng.
  - Nút Maps hiện đúng ở Tượng Chúa và Đình Thắng Tam; ẩn ở 6 địa danh còn lại.
  - Khối Thông tin thực tế hiện đúng ở Bạch Dinh, Tượng Chúa, Hải đăng và Đình Thắng Tam, theo thứ tự trước phần gợi ý.
  - Đã xem bằng mắt ảnh chụp khối thông tin thực tế của Tượng Chúa (desktop); các địa danh khác chỉ kiểm tra qua số liệu DOM.

## 7. Còn mở

- Giờ, giá và quy định cần xác nhận với Ban quản lý Bạch Dinh, Ban quản lý Tượng Chúa (Giáo phận Bà Rịa), đơn vị quản lý Hải đăng và Ban quản lý Đình Thắng Tam. Chưa có văn bản chính thức nào trong hồ sơ.
- Tọa độ Hải đăng: cần thêm một nguồn độc lập trước khi đặt.
- Tọa độ Bạch Dinh, Mũi Nghinh Phong, Tam Thắng, Bãi Sau, Bãi Trước: cần nguồn thứ hai và kiểm tra trên bản đồ.
- Lối vào và bãi gửi xe chính thức của tất cả địa danh chưa khảo sát thực địa.
- Ảnh cho Tam Thắng và Tượng Chúa: chờ Dot. Bãi Sau và Bãi Trước: chưa được duyệt như ảnh chính thức.
- Mốc khánh thành Tượng Chúa (1994 hoặc 1995) và số nhà Bạch Dinh (4 hoặc 6) cần đối chiếu hồ sơ quản lý.

## 8. Cập nhật hoàn thiện trải nghiệm (v3)

- **Google Maps:** tọa độ đã xác minh (Tượng Chúa, Đình Thắng Tam) hiện nút "Mở vị trí trên Google Maps" kèm dòng "Vị trí đã kiểm tra trên bản đồ". Các địa danh còn lại hiện nút "Tìm trên Google Maps" theo tên và khu vực, kèm dòng ghi rõ đây là kết quả tìm kiếm, chưa phải vị trí đã xác minh. Không có tọa độ giả.
- **Kiểm tra kết quả tìm kiếm:** sandbox chỉ truy cập được một số host nên không mở được Google Maps để xem kết quả. Thay vào đó, tên địa danh được đối chiếu với OpenStreetMap: Bãi Sau, Hải đăng, Mũi Nghinh Phong, Tượng Chúa, Đình Thắng Tam và Bạch Dinh khớp; Quảng trường Tam Thắng có quảng trường cùng tên nhưng cần kiểm tra; Bãi Trước chỉ có tên tiếng Anh "Front Beach" nên cần kiểm tra. Người xem cần xác nhận đúng địa điểm trên Google Maps trước khi đi.
- **Thông tin thực tế:** nội dung ngắn gọn, nhãn trạng thái nhỏ. Giờ mở cửa và giá vé chưa xác nhận hiện hành được đánh dấu "Chưa xác nhận hiện hành" hoặc "Nguồn khác nhau", kèm dòng "Kiểm tra lại trước khi đi". Địa danh chưa có dữ liệu giờ/giá (Bãi Sau, Bãi Trước, Mũi Nghinh Phong, Tam Thắng) hiện dòng "Chưa có giờ mở cửa và giá vé đã đối chiếu nguồn".
- **Nguồn và ghi chú:** số trích dẫn trong trang khớp danh sách "Nguồn tham khảo" cuối trang. Phần "Ghi chú xác minh" nằm dưới danh sách nguồn, giải thích chi tiết các mâu thuẫn và cách đối chiếu.
- **Giữ nguyên:** giao diện đã đồng bộ, ảnh đã duyệt, phân nhóm, ID địa danh, Đà Lạt, homepage.
- **Kiểm thử:** validator PASS (thêm kiểm tra bắt buộc có truy vấn Maps cho mỗi địa danh). Trình duyệt desktop 1366×768 và mobile 390×844 trên cả 8 trang: không lỗi JS, không tràn ngang; loại liên kết Maps đúng; số trích dẫn khớp nguồn.
