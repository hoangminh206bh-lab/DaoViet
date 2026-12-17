# Nghiệm thu cuối — Prototype lên kế hoạch chuyến đi

- **Ngày:** 16/12/2026 (UTC)
- **Phạm vi:** Stage 1–4 trong `prototype-trip-planner/`; chỉ sửa lỗi nghiệm thu nếu có.
- **Kết luận:** **Đạt các hành trình cốt lõi trên Chromium desktop và mobile emulation; có giới hạn tile OSM và dịch vụ ngoài như ghi dưới đây.** Không phát hiện defect chặn nghiệm thu nên không sửa logic planner/không mở rộng phạm vi; chỉ bổ sung biên bản và ảnh browser QA. Không đổi trang phát hành, không merge `main`.

## Môi trường và kết quả tổng quan

- Preview tĩnh: `http://127.0.0.1:4188/prototype-trip-planner/` (HTTP 200); cổng 4188 được bind `0.0.0.0` cho Live Preview.
- Browser QA: Chromium headless thực, Playwright Core cài ngoài repository; không thêm dependency vào dự án.
- Viewport: desktop **1440×1000**; mobile touch emulation **390×844**. Kiểm tra tràn ngang trước/sau các hành động; lần kiểm tra responsive trước đó ở 320, 360, 390, 768, 1024, 1280, 1440 và 1920 px cũng không thấy tràn document.
- Ở cả hai viewport: không có JavaScript page error và không có request lỗi ngoài tile OSM; các hành trình kiểm tra đều qua assertion.

## Hành trình suggestion — desktop và mobile

Đã nhập chuyến Đà Lạt cuối tuần, Cần Thơ làm điểm xuất phát (chỉ gửi sang Maps khi bấm), 2 người, 2 ngày, ô tô/taxi, ngân sách trần 1.500.000 ₫, sở thích thiên nhiên và nhịp cân bằng; sinh nháp bằng nút gợi ý.

1. Tạo lịch 2 ngày, 3 điểm/ngày (6 điểm tổng). Giữ **Hồ Xuân Hương** khi khoá và làm mới ngày.
2. Thay đúng một điểm chưa khoá: **Vườn hoa thành phố Đà Lạt → Thung lũng Tình Yêu**. Điểm khoá vẫn còn; số điểm không đổi. Một lần kiểm tra riêng xác nhận ghi chú ngày và chỗ nghỉ vẫn còn sau thay điểm.
3. Nhập ghi chú ngày và chỗ nghỉ; kiểm tra được link tìm kiếm theo tên/cụm trên Google Maps và Booking.com.
4. Đo A → B với một điểm qua: **13,4 km đường chim bay qua 2 đoạn**, kèm cảnh báo rằng đó không phải đường bộ/thời gian lái xe và các pin không xác nhận lối vào. Link Google Maps được tạo bằng tên địa danh, `travelmode=driving`, có waypoint; URL không chứa tọa độ pin thô.
5. Mở bản đồ theo thao tác người dùng: **23 marker**, attribution OSM, chú giải và popup nguồn/giới hạn pin hiển thị. Ở lần chạy desktop và mobile, mỗi lượt có 4 yêu cầu tile OSM công cộng bị sandbox chặn; app hiển thị cảnh báo tile. Marker và dữ liệu vẫn hoạt động.
6. Dự toán: Datanla Thác 1 + xe trượt một chiều cho 1 người lớn + 1 trẻ theo hạng giá = **320.000 ₫**; lưu trú nhập tay **600.000 ₫**; nhiên liệu người dùng xác nhận từ **100 km đường bộ × 5 L/100 km × 26.000 ₫/L = 130.000 ₫**. Tổng **1.050.000 ₫**, **525.000 ₫/người**, còn tạm **450.000 ₫** trên mức trần; 7 khoản khác vẫn thiếu và không tính là 0.
7. Lưu, tải lại và mở lại: tên chuyến, điểm khoá, ghi chú ngày, chỗ nghỉ, tổng ngân sách và ước tính Datanla vẫn đúng.

Các mức Datanla được kiểm tra cả bốn lựa chọn: admission Thác 1 130.000 ₫; xe trượt Thác 1 một chiều + admission 320.000 ₫; khứ hồi + admission 350.000 ₫; combo Thác 3 khứ hồi đã gồm admission 400.000 ₫ cho 1 người lớn + 1 trẻ theo hạng giá. Khách chưa phân hạng hiện ra rõ là chưa được tính, không mặc định miễn phí. Nút áp dụng bị khoá nếu chưa xác nhận không tính lặp.

Kiểm tra bổ sung: pace thong thả giới hạn 2 điểm/ngày; điểm **Bắt buộc** có mặt sau khi gợi ý lại, điểm **Bỏ qua** không bị thêm. Chọn “cả hai vùng” tách Đà Lạt và Vũng Tàu theo ngày, đồng thời hiện cảnh báo chặng liên tỉnh cần tự sắp xếp. Thêm một điểm thủ công vào nháp gợi ý rồi làm mới ngày/toàn lịch vẫn giữ điểm thủ công và điểm đã khoá. Chuyển giữa manual/gợi ý không xoá stop; thêm/bỏ stop, đổi thứ tự bằng nút và phím ArrowDown đều qua.

Gợi ý lưu trú được đổi theo ngày cho cả lịch Đà Lạt + Vũng Tàu; query Google Maps/Booking khác nhau theo cụm từng ngày. Đây vẫn là link tìm kiếm ngoài, không phải listing đã tích hợp.

## Chế độ tự xếp, chỉnh sửa và lưu cục bộ

Chạy riêng trên desktop và mobile: chuyển sang **Tôi muốn tự xếp**, thêm hai điểm, đổi thứ tự bằng nút lên/xuống, ghi chú cho điểm, lưu/tải lại/mở lại rồi xoá bản lưu. Điểm, thứ tự và ghi chú được giữ; xác nhận xoá đã thực hiện thành công. Một lần lưu/reopen riêng xác nhận cờ khoá, nguồn `Bạn đã chọn` và note theo điểm vẫn còn. Trên mobile, mở mục “Thêm tên chuyến và ngày bắt đầu”, sửa tên chuyến, lưu và đọc lại sau reload cũng thành công. Không có page error.

Thứ tự bằng nút và ArrowDown trên tay nắm đã kiểm tra; kéo-thả pointer, screen reader và accessibility audit chuyên biệt chưa nghiệm thu.

## Đối chiếu yêu cầu ban đầu: tích hợp trong app và dịch vụ ngoài

| Nhu cầu | Đang tích hợp trong prototype | Phần cần dịch vụ ngoài / giới hạn |
| --- | --- | --- |
| Chọn A–B và điểm qua; ước tính khoảng cách | Bộ chọn A/B/waypoint theo ngày; tính Haversine giữa các pin tham khảo; có thể hiện đường chim bay trên Leaflet. | **Không có road routing/ETA trong app.** Google Maps link theo tên là thao tác ngoài, app không nhận lại tuyến/kết quả. Việc mở Google Maps thật không xác nhận được trong sandbox (`chrome-error://chromewebdata/`); QA chỉ xác nhận URL được tạo đúng và chặn `window.open` để kiểm tra. |
| Quãng đường đường bộ/nhiên liệu | Nhiên liệu được tính bằng khoảng cách đường bộ, mức tiêu hao và giá/L **do người dùng tự kiểm tra/nhập**; mẫu 100 km cho ra 130.000 ₫. | Không lấy 13,4 km chim bay thay đường bộ; không tự lấy route từ Maps. Muốn số đường bộ, người dùng phải mở Maps bên ngoài rồi nhập lại. |
| Lưu trú | Gợi ý cụm/điểm neo theo ngày; ô tên/địa chỉ chỗ nghỉ do người dùng tự nhập; liên kết Google Maps và Booking.com. | Chỉ là truy vấn tìm kiếm bên ngoài. Không có API/listing/giá/phòng trống/đánh giá/ngày/khách, không xác nhận khu phố hoặc đường đi. Chỗ nghỉ nhập tay không geocode và không thể làm đầu mút A/B có tọa độ trong prototype. |
| Bản đồ | Leaflet cục bộ, 23 pin source-backed, attribution, popup và marker hoạt động. | 23/23 pin là **tham khảo source-backed**; 0/23 location verified, 0/23 access point verified. 4 tile OSM bị chặn mỗi lượt QA tại sandbox; độ sẵn sàng tile ngoài môi trường này chưa xác nhận. Tile công cộng không có SLA production. |
| Chi phí | Các dòng chi phí, quy đổi nhóm/người, lưu trú, nhiên liệu nhập tay, Datanla opt-in; khoản chưa biết được giữ là chưa biết. Vé Bạch Dinh kiểm tra thêm được 30.000 ₫/người/lượt, 60.000 ₫ cho 2 khách. | Giá Datanla là giá hiển thị khi đối chiếu, không có ngày hiệu lực công bố; Bạch Dinh chưa xác nhận tại quầy. Không phải báo giá đảm bảo cho ngày đi. |
| Lưu và chia sẻ | Kế hoạch được lưu cục bộ trong `localStorage`; save/reload/open/delete đã kiểm tra. | Không có tài khoản, backend, mã hoá hay đồng bộ cloud; dữ liệu chỉ nằm trên browser/origin hiện tại và có thể mất khi xoá dữ liệu website. |

## Rõ ràng và số thao tác

- Với mặc định 2 khách/2 ngày/Đà Lạt, có thể tạo lịch bằng **một lần bấm** nút gợi ý. Chọn sở thích/nhịp, tên chuyến và ngày bắt đầu là tuỳ chọn; tên chuyến nằm trong disclosure đã được kiểm tra trên mobile.
- Để đo A–B có waypoint cần mở phần tuyến, chọn A, chọn B, chọn điểm qua và bấm đo (5 thao tác điều khiển); mở Google Maps là thêm một thao tác ngoài. Kết quả luôn nêu “chim bay”, cảnh báo pin và giới hạn đường bộ.
- Tìm nơi ở cần một lần bấm cho mỗi link dịch vụ; thao tác đó rời prototype. Người dùng phải tự chọn listing và nhập giá/đường bộ cần thiết.
- Ước tính chỉ cộng vào ngân sách sau thao tác xác nhận. Khoản trống không thành 0; mức còn lại và tổng được ghi là tạm tính khi còn khoản thiếu.

## Ảnh nghiệm thu

Tất cả ảnh dưới đây là browser captures trong `qa/`, không phải ảnh mockup. `*-flow-fullpage.png` ghi lại trạng thái kế hoạch đã lưu rồi mở lại; các ảnh viewport tập trung vào từng bước.

- [Desktop — toàn trang sau lưu/reload](qa/desktop-flow-fullpage.png) · [Mobile — toàn trang sau lưu/reload](qa/mobile-flow-fullpage.png)
- [Desktop — lịch gợi ý](qa/desktop-flow-generated.png) · [Mobile — lịch gợi ý](qa/mobile-flow-generated.png)
- [Desktop — A–B đã đo](qa/desktop-flow-route-measured.png) · [Mobile — A–B đã đo](qa/mobile-flow-route-measured.png)
- [Desktop — tuyến và bản đồ](qa/desktop-flow-route-map.png) · [Mobile — bản đồ](qa/mobile-flow-route-map.png)
- [Desktop — popup nguồn pin](qa/desktop-flow-map-popup.png) · [Mobile — popup nguồn pin](qa/mobile-flow-map-popup.png)
- [Desktop — dự toán](qa/desktop-flow-budget.png) · [Mobile — dự toán](qa/mobile-flow-budget.png)
- [Desktop — bộ tính Datanla/nhiên liệu](qa/desktop-flow-estimator.png) · [Mobile — bộ tính Datanla/nhiên liệu](qa/mobile-flow-estimator.png)
- [Desktop — kế hoạch đã lưu](qa/desktop-flow-saved.png) · [Mobile — kế hoạch đã lưu](qa/mobile-flow-saved.png)

## Hạn chế còn lại

1. Chưa có đường bộ/ETA nội bộ; Google Maps/Booking là liên kết ngoài, chưa xác nhận mở dịch vụ thật từ môi trường QA.
2. Tile OSM công cộng bị sandbox chặn trong hai lượt browser; cần xác nhận ở môi trường phát hành và chọn provider có điều khoản/SLA phù hợp trước khi production.
3. Pin chỉ tham khảo, không phải cổng; không có geocoding cho origin/chỗ nghỉ hoặc dữ liệu phòng/giá/lịch mở cửa realtime.
4. Chỉ nghiệm thu Chromium desktop và mobile emulation, không thay cho kiểm thử Safari/Firefox, thiết bị vật lý, accessibility/screen reader hoặc khảo sát thực địa.
5. Dữ liệu giá có thể thay đổi; chủ dự án cần xác minh lại với đơn vị vận hành trước khi công bố như giá hiện hành.

## Kiểm tra hồi quy

Các checker hiện có cần chạy từ repository root:

```sh
node scripts/check-trip-planner-coordinates.cjs
node scripts/check-trip-planner-stage3.cjs
node scripts/check-trip-planner-stage4.cjs
node scripts/check-vung-tau-data.js
```

Ngoài ra đã dùng JavaScript syntax checks, kiểm tra HTTP 200 và `git diff --check`. Các lệnh sẽ được chạy lại ở cuối nghiệm thu/commit.
