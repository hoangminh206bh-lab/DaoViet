# Bàn giao Stage 4 — gợi ý chuyến đi có thể chỉnh sửa

**Ngày rà soát:** 16/12/2026 · **Phạm vi:** prototype riêng `prototype-trip-planner/` · **Trạng thái:** Stage 4 đã tích hợp; nghiệm thu browser desktop/mobile cho các journey cốt lõi đã đạt, xem [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md). Prototype vẫn độc lập, chờ quyết định sản phẩm; không merge `main`.

## Tóm tắt sản phẩm

Stage 4 rút gọn lần bắt đầu nhưng không thay chế độ tự xếp:

- Trên đầu trang có **điểm đến, điểm xuất phát tuỳ chọn, số người, số ngày, phương tiện và mức trần**. Tên chuyến/ngày bắt đầu nằm trong mục mở rộng; sở thích/nhịp và chi tiết ngân sách được thu gọn để không thành form bắt buộc.
- **Mặc định tự xếp.** Người dùng chọn địa danh/thứ tự như trước, hoặc chủ động bấm “Gợi ý lịch cá nhân hoá”. Không chạy gợi ý ngầm và không tự điền giá/chi phí thiếu.
- Nháp dùng 23 địa danh hiện có; xếp theo vùng và sở thích, yêu thích đã lưu, bắt buộc/bỏ qua, nhịp, thời lượng tại điểm, các mức chi phí có căn cứ đã chọn và vị trí tham khảo source-backed. Pace gợi ý giới hạn tối đa 2/3/4 điểm nhẹ/cân bằng/nhiều trải nghiệm; tổng phút là thời gian ở điểm, không gồm đi lại, ăn, chờ hoặc nghỉ.
- **Không tối ưu tuyến đường.** Khoảng cách chim bay chỉ là tie-break để nhóm điểm gần; đi bộ/xe đạp làm trọng số proximity cao hơn nhưng không tạo ETA/road distance. Điểm xuất phát không được geocode; chỉ dùng nếu người dùng chủ động bấm mở Maps. Không gọi routing, thời tiết, hotel hoặc geocoding API.
- Người dùng vẫn có thể thêm, xoá, ghi chú, kéo/nút sắp thứ tự từng điểm, thêm/xoá ngày, đổi một điểm, khoá điểm gợi ý, làm mới từng ngày hoặc toàn lịch và quay lại chế độ tự xếp. Điểm tự chọn và điểm đã khoá được giữ khi refresh; gợi ý chưa khoá có thể được thay. Ngày vượt nhịp, thiếu thời lượng hoặc trộn vùng có cảnh báo.
- Sau khi tạo lịch, gợi ý lưu trú là cụm theo **ngày đang chọn**, dùng pin tham khảo và ngưỡng 5 km đường thẳng. Đây là vùng truy vấn tên điểm, không phải khu phố, đường vào, khách sạn hay tuyến đã xác minh.
- Ngân sách có thể để trống. Tổng và mức còn lại chỉ mô tả phần đã biết; không bao giờ khẳng định chuyến đi “fit” khi còn chi phí/khách chưa phân hạng chưa rõ.

## Đối chiếu giá Dalattourist

Đã mở lại trực tiếp hai trang người dùng cung cấp vào **16/12/2026**:

1. [Trang chọn vé — `/dat-ve/buoc1`](https://dalattourist.com.vn/dat-ve/buoc1)
2. [Trang khu du lịch Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla)

Các mức đang hiển thị trên trang và cách prototype dùng:

| Lựa chọn trong bộ tính | Người lớn | Trẻ em theo hạng giá | Phân loại / cộng dự toán |
|---|---:|---:|---|
| Thác 1 · vé tham quan | 80.000 ₫ | 50.000 ₫ | Vé admission riêng, không có xe trượt. |
| Thác 1 · xe trượt một chiều | 110.000 ₫ | 80.000 ₫ | Service ticket **chưa gồm vé tham quan**; bộ tính cộng thêm đúng một vé Thác 1/khách được tính. Tổng: 190.000/130.000 ₫ một người lớn/trẻ em. |
| Thác 1 · xe trượt khứ hồi | 130.000 ₫ | 90.000 ₫ | Service ticket **chưa gồm vé tham quan**; bộ tính cộng thêm đúng một vé Thác 1/khách được tính. Tổng: 210.000/140.000 ₫ một người lớn/trẻ em. |
| Thác 3 · xe trượt khứ hồi | 250.000 ₫ | 150.000 ₫ | Dalattourist ghi **đã bao gồm vé tham quan**; tính một lần như gói kết hợp, không cộng thêm vé Thác 1. |

Trang đặt vé nêu trẻ dưới 100 cm miễn phí và hạng giá trẻ em từ 1 m đến dưới 1,4 m; các sản phẩm xe trượt có điều kiện riêng về tuổi/chiều cao, người đi kèm, tải trọng/số khách. Prototype không tự phân loại khách theo tuổi/chiều cao và không suy số trẻ từ party size. Người dùng nhập riêng số người lớn/trẻ em; khách không được phân hạng hiện vẫn là **chưa biết**, không tự tính miễn phí.

**Giới hạn provenance:** trang không nêu ngày bắt đầu/kết thúc hiệu lực, nên đây là giá trang được đối chiếu ở ngày kiểm tra — không phải xác nhận quầy, giá đảm bảo cho ngày đi hay dữ liệu `source_checked` như Bạch Dinh. UI ghi rõ điều này và chỉ cộng khi người dùng chọn sản phẩm, nhập số lượng, đồng ý không lặp khoản ở dòng vé/dịch vụ chung rồi bấm nút. Ước tính Datanla là một dòng riêng, không ghi đè các khoản khác.

Các sản phẩm khác hiển thị trên trang chọn vé (ví dụ Canyoning, Zipline, Hành trình trên cao, Sân chơi lưới, Pine Kart và dịch vụ hình/video) không tự đưa vào bộ tính này: phải xác nhận điều kiện giá, hạng khách và admission đã gồm/chưa gồm trước khi cộng với vé Thác 1. Khuyến mại hoặc dịch vụ có quan hệ gói chưa rõ không được dùng làm giá mặc định. Ma trận chi tiết/caveat tại [`COST-SOURCES.md`](COST-SOURCES.md).

## Tệp liên quan

| Hạng mục | Tệp |
|---|---|
| Tạo lịch và xếp alternative không dùng routing service | [`stage4-utils.js`](stage4-utils.js) |
| UI, lưu state, giữ/đổi stop, bộ tính Datanla, lưu trú từng ngày | [`index.html`](index.html), [`planner.js`](planner.js), [`planner.css`](planner.css) |
| Hồi quy Stage 4 với danh mục thật | `scripts/check-trip-planner-stage4.cjs` |
| Giá và thiếu dữ liệu | [`COST-SOURCES.md`](COST-SOURCES.md) |
| Baseline Stage 3 | [`STAGE3-HANDOFF.md`](STAGE3-HANDOFF.md) |
| Dữ liệu/giới hạn tọa độ | [`COORDINATE-AUDIT.md`](COORDINATE-AUDIT.md) |

Không đổi homepage, tour, EmailJS, hệ thống hồ sơ chung hoặc hành vi phát hành chính. Tệp mới/đổi khác nằm trong prototype, checker hoặc tài liệu liên quan.

## Kiểm tra tự động/runtime đã chạy

- `node --check prototype-trip-planner/planner.js`
- `node --check prototype-trip-planner/stage4-utils.js`
- `node scripts/check-trip-planner-stage3.cjs` — PASS.
- `node scripts/check-trip-planner-stage4.cjs` — PASS: 23 catalog entries; nhịp; sở thích/yêu thích/must/skip; giữ stop manual/locked; gợi ý cùng vùng; xử lý chi phí đã biết; phép cộng admission/service/bundle và kiểm tra unique IDs.
- Runtime smoke test với JSDOM 26.1.0 cài tạm ngoài repo — PASS: giao diện gọn mặc định/manual, sinh lịch, giữ/khoá, làm mới ngày, chọn alternative, tính Thác 1 admission + coaster, Thác 3 bundle, chặn double counting bằng xác nhận riêng, giữ khách chưa phân hạng là unknown, thêm/cập nhật/bỏ dòng dự toán.
- Preview static server: port 4188, đường dẫn `/prototype-trip-planner/`, đã kiểm tra HTTP 200 cho HTML và Stage 4 script.
- **Browser acceptance bổ sung ngày 16/12/2026:** Chromium headless/Playwright Core cài tạm ngoài repo. Desktop 1440×1000 và mobile touch emulation 390×844 đã chạy journey suggestion, manual, lock/refresh, replace, A–B/waypoint, map/popup, lodging, budget, save/reload/delete. Test riêng còn kiểm tra pace nhẹ, must/skip, hai vùng, keyboard arrow reorder và Datanla tiers. Không có JS errors; mỗi viewport có bốn tile OSM công cộng bị sandbox chặn và warning hiển thị. Ảnh/kết quả chi tiết ở [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md).

**JSDOM không thay thế visual QA, nhưng đã có Chromium browser acceptance cho các journey cốt lõi.** Chưa nghiệm thu screen reader, drag/drop bằng tay, thiết bị thật/Safari/Firefox, và việc mở/nạp kết quả Maps/Booking thật. Checklist dưới đây ghi phần đã kiểm tra và các mục owner sign-off còn lại.

## Checklist nghiệm thu — trạng thái sau browser QA

### Luồng gợi ý và chỉnh sửa

- [x] Desktop 1440×1000 và mobile 390×844; kiểm tra responsive không tràn ngang (320–1920 px), đọc/nhìn được các disclosure và nút chính.
- [x] Tự xếp có thể bắt đầu ngay, không bắt buộc sở thích/ngân sách/ngày bắt đầu. Chế độ manual không làm mất các điểm đang có.
- [x] Đà Lạt 2 ngày/2 khách, sở thích thiên nhiên và pace cân bằng tạo 3 điểm/ngày; pace thong thả kiểm tra riêng ở mức tối đa 2 điểm/ngày. Ước tính ghi rõ chỉ thời gian tại điểm, không phải đường/ETA.
- [x] Must-visit còn trong lịch sau khi gợi ý lại; điểm skip không bị thêm.
- [x] Thêm điểm thủ công vào lịch gợi ý và khoá điểm gợi ý; làm mới ngày rồi toàn lịch vẫn giữ hai điểm đó.
- [x] Đổi một điểm chưa khoá bằng lựa chọn cùng vùng; điểm khoá, các điểm còn lại, ghi chú ngày và chỗ nghỉ vẫn còn.
- [x] Chuyển gợi ý ↔ tự xếp không làm mất điểm; thêm/bỏ stop, đổi thứ tự bằng nút và ArrowDown, ghi chú điểm, reload. Kéo-thả pointer chưa kiểm tra chuyên biệt.
- [x] “Cả hai vùng” tách Đà Lạt và Vũng Tàu theo ngày và hiện cảnh báo chặng liên tỉnh.

### Ngân sách và giá Datanla

- [x] Khi chưa nhập chi phí, tổng vẫn “chưa có số liệu”; khoản trống không bị tính là 0.
- [x] Datanla 1 người lớn + 1 trẻ theo hạng giá: admission Thác 1 130.000 ₫; Thác 1 một chiều 320.000 ₫; Thác 1 khứ hồi 350.000 ₫; Thác 3 khứ hồi 400.000 ₫, không cộng admission lần hai.
- [x] Nút thêm bị khoá khi chưa xác nhận không trùng; ước tính đã thêm là dòng riêng. Khách còn lại không phân hạng được báo là chưa tính, không mặc định miễn phí.
- [x] Hai trang Dalattourist được đối chiếu ngày 16/12/2026; không công bố ngày hiệu lực. Giá chuẩn Bạch Dinh 30.000 ₫/người/lượt, 2 khách là 60.000 ₫; chưa xác nhận tại quầy.
- [x] Regression checker/JSDOM kiểm tra double-count với dòng chi phí chung và cách cập nhật/xoá estimate. Giá/điều kiện tại venue vẫn cần chủ dự án xác minh trước khi phát hành.

### Pin, lưu trú và persistence

- [x] Gợi ý lưu trú được kiểm tra cho mỗi ngày ở cả Đà Lạt và Vũng Tàu; link/queries thay theo ngày. Chỉ search ngoài Google Maps/Booking.com, không có listing/giá/availability trong prototype.
- [x] Nhập origin/chỗ nghỉ bằng tay; UI không geocode. Link A–B dùng tên điểm và chỉ mở khi chủ động bấm. Road distance chỉ do người dùng xem/nhập riêng cho tính nhiên liệu.
- [x] Map opt-in, 23 marker, attribution, popup/source và nhãn pin tham khảo rõ. Tile công cộng bị sandbox chặn (4 request/viewport); app hiện warning.
- [x] Save/reload/open giữ title, stop khoá, ghi chú ngày, chỗ nghỉ và dự toán; xoá saved trip thành công trên desktop và mobile. Title editing qua disclosure mobile đã kiểm tra.
- [ ] Chưa xác nhận navigation thật tới Google Maps/Booking từ sandbox; share dialog, tải JSON và screen-reader chưa thuộc lượt nghiệm thu browser cuối.
- [ ] Chưa kiểm tra website chính trên desktop/mobile, Safari/Firefox hoặc thiết bị vật lý. Quyết định có tích hợp hay giữ prototype độc lập vẫn thuộc chủ dự án; không merge `main` trước khi duyệt.
