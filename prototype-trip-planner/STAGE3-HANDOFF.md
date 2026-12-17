# Bàn giao Stage 3 — Lưu trú, hướng dẫn và ngân sách

**Rà soát ban đầu:** 16/12/2026 · **Phạm vi:** prototype độc lập tại `prototype-trip-planner/`. Giữ nguyên 23 địa danh và nền tảng Stage 1–2B; không sửa homepage/tour/EmailJS, không tích hợp API trả phí và không merge `main`.

> **Cập nhật Stage 4 + nghiệm thu cuối:** prototype có luồng bắt đầu gọn, gợi ý itinerary opt-in có thể chỉnh sửa và estimator Datanla có caveat. Journey cốt lõi đã được nghiệm thu bằng Chromium trên desktop/mobile emulation; tile OSM và navigation dịch vụ ngoài còn giới hạn. Xem [STAGE4-HANDOFF.md](STAGE4-HANDOFF.md) và [FINAL-ACCEPTANCE.md](FINAL-ACCEPTANCE.md). Prototype vẫn độc lập, chưa phải quyết định phát hành.

## Deliverables

| Hạng mục | Tệp / trạng thái |
|---|---|
| Nền tảng Stage 3 + Stage 4 hiện tại | `index.html`, `planner.js`, `planner.css`, `stage3-utils.js`, `stage4-utils.js` |
| Hai hành trình kiểm thử Stage 3 | [`fixtures/stage3-itineraries.json`](fixtures/stage3-itineraries.json) |
| Ma trận nguồn chi phí và dữ liệu thiếu | [`COST-SOURCES.md`](COST-SOURCES.md) |
| Handoff gợi ý, Datanla và browser QA Stage 4 | [`STAGE4-HANDOFF.md`](STAGE4-HANDOFF.md) |
| Audit 23 tọa độ tham khảo | [`COORDINATE-AUDIT.md`](COORDINATE-AUDIT.md) |
| Hồi quy tự động | `scripts/check-trip-planner-coordinates.cjs`, `scripts/check-trip-planner-stage3.cjs`, `scripts/check-trip-planner-stage4.cjs` |
| Bối cảnh sản phẩm / hướng dẫn chạy | [`RESEARCH.md`](RESEARCH.md), [`README.md`](README.md) |

## Hành vi đã triển khai

- **Gợi ý khu tìm lưu trú:** lấy cụm các điểm dừng của ngày đang chọn, dùng ngưỡng 5 km **đường chim bay** quanh một pin tham khảo. Nêu điểm neo, các điểm thuộc/ngoài cụm và lý do; người dùng đổi điểm neo được. Google Maps và Booking.com chỉ mở truy vấn theo tên điểm/cụm. Đây không phải tên khu phố đã xác minh, lối vào, tuyến đường, listing, giá, đánh giá hoặc phòng còn trống.
- **Chỗ nghỉ do người dùng chọn:** mỗi ngày có ô tên/địa chỉ tự nhập và nút mở chặng Google Maps đến điểm đầu. Có thể dùng chỗ nghỉ ấy làm điểm đầu mọi ngày; sau đó vẫn sửa riêng từng ngày. Tên này chỉ được gửi sang Maps khi người dùng bấm mở chặng. Không có danh sách khách sạn hoặc bộ chọn phòng.
- **Hướng dẫn thực tế:** cả 23 điểm có khoảng thời gian tham quan và thời điểm gợi ý dưới nhãn **ước tính Dạo Việt**; không phải giờ mở cửa hay thời gian di chuyển. Phần mở rộng tách gợi ý biên tập khỏi ghi chú nguồn trong catalog, giữ liên kết nguồn khi có và nhắc kiểm tra giờ, thời tiết, đường/lối tiếp cận, an toàn và chi phí dịch vụ.
- **Cảnh báo theo ngày:** cộng riêng thời lượng tại điểm; cảnh báo ngày có từ 4 điểm hoặc tổng ước tính dài, chặng giữa hai pin tham khảo cách nhau trên 15 km đường thẳng, thiếu pin tham khảo hoặc trộn nhiều vùng. Đây là heuristic, không tính đường bộ/ETA; tổng tham quan không gồm di chuyển, ăn, nghỉ, xếp hàng hay thời tiết.
- **Ngân sách:** tách đi lại (không nhiên liệu), nhiên liệu, phí đường/gửi xe, lưu trú, vé, dịch vụ/hoạt động, ăn uống, dự phòng và khoản khác. Từng dòng chọn cả nhóm hoặc mỗi người; có tổng nhóm, bình quân, mức còn/vượt và các mục chưa nhập. Tổng còn thiếu dữ liệu được ghi rõ là một phần/tạm tính; mục trống không bị coi là 0.
- **Ước tính có điều kiện:** phòng = số phòng × số đêm × giá/phòng/đêm người dùng tự tra; số đêm mặc định số ngày trừ một và sửa được. Nhiên liệu = km đường bộ người dùng tự nhập × L/100 km ÷ 100 × đồng/L người dùng tự nhập; không dùng khoảng cách chim bay, và ghi vào dòng Nhiên liệu riêng sau khi người dùng bấm. Ở Stage 3 baseline, Bạch Dinh là ticket policy duy nhất đủ cấu trúc: 30.000 ₫/người/lượt, hiệu lực 01/10/2026, kiểm tra nguồn 16/12/2026; **chưa xác nhận tại quầy**, không tự áp dụng miễn/giảm hoặc phí gửi xe. Stage 4 thêm estimator Datanla riêng; trang không nêu ngày hiệu lực nên không phải ticket policy/giá đảm bảo. Xem [`COST-SOURCES.md`](COST-SOURCES.md) và [bàn giao Stage 4](STAGE4-HANDOFF.md).

## Hành trình mẫu và kết quả heuristic

Thời lượng dưới đây là **ước tính tham quan tại điểm** của Dạo Việt. Cụm tìm lưu trú dựa vào pin tham khảo và khoảng cách chim bay, không chứng minh có đường đi thuận tiện. Cảnh báo “ngày dày” là lời nhắc cân nhắc, không phải dự báo thời gian tuyến.

### Đà Lạt · 3 ngày / 2 đêm

| Ngày | Thứ tự trong fixture | Ước tính tại điểm | Điểm neo tìm lưu trú | Lưu ý |
|---|---|---:|---|---|
| 1 | Ga Đà Lạt → Quảng trường Lâm Viên → Hồ Xuân Hương → Chợ đêm Đà Lạt | 3 giờ 15–5 giờ 30 | Một cụm tham khảo 5 km gồm cả bốn điểm; mặc định Ga Đà Lạt | Cảnh báo ngày có 4 điểm. Giờ chợ, món ăn và phí gửi xe có thể đổi; hỏi tại điểm. |
| 2 | Thác Datanla → Thiền viện Trúc Lâm → Hồ Tuyền Lâm | 3 giờ 15–5 giờ 45 | Một cụm tham khảo 5 km gồm cả ba điểm; mặc định Thác Datanla | Kiểm tra giờ/giá trò chơi Datanla, quy định ở thiền viện và lịch/giá thuyền nếu đi. Không tính thời gian đường bộ. |
| 3 | Núi Langbiang → Đồi chè Cầu Đất | 3 giờ 30–5 giờ 30 | Không thành cụm 5 km; mặc định tìm quanh Langbiang, Cầu Đất hiện ngoài cụm | Hai pin tham khảo cách nhau **21,6 km đường chim bay**, nên có cảnh báo. Đây không phải xác nhận lịch ghé chung trong ngày; tự kiểm tra tuyến hoặc tìm chỗ nghỉ riêng cho từng phía. |

Fixture không điền phòng/giá, phí, vé, thức ăn, nhiên liệu hay đường bộ. Có 2 đêm theo yêu cầu; không tự tạo khách sạn hoặc giá.

### Vũng Tàu · 2 ngày / 1 đêm

| Ngày | Thứ tự trong fixture | Ước tính tại điểm | Điểm neo tìm lưu trú | Lưu ý |
|---|---|---:|---|---|
| 1 | Bạch Dinh → Bãi Trước → Đình thần Thắng Tam → Hải đăng Vũng Tàu | 3 giờ 30–6 giờ | Một cụm tham khảo 5 km gồm cả bốn điểm; mặc định Bạch Dinh | Cảnh báo ngày có 4 điểm. Xác nhận giờ Bạch Dinh; vé không gồm gửi xe. Hỏi giờ/lối lên hải đăng và giữ yên lặng ở nơi thờ tự. |
| 2 | Bãi Sau → Tháp và Quảng trường Tam Thắng → Tượng Chúa Kitô Vua → Mũi Nghinh Phong | 3 giờ 45–7 giờ | Một cụm tham khảo 5 km gồm cả bốn điểm; mặc định Bãi Sau | Cảnh báo ngày có 4 điểm. Kiểm tra cờ cứu hộ/thời tiết; đường lên tượng có bậc và khá nặng. Pin không phải cổng hay tuyến đi bộ. |

Ngày đi, lưu trú, phí đường/gửi xe, ăn uống và hoạt động tùy chọn để trống. Giá vé Bạch Dinh chỉ được chép vào dự toán bằng thao tác rõ ràng; fixture không mặc định giá hoặc chi phí 0.

## Kiểm tra đã chạy

- `node scripts/check-trip-planner-stage3.cjs` — đạt: 23/23 hướng dẫn, hai fixture, một giá vé đủ điều kiện, số học ngân sách, trạng thái thiếu, shared/per-person, phòng × đêm, nhiên liệu cần road distance nhập tay, cụm lưu trú, cảnh báo ngày và control UI.
- `node scripts/check-trip-planner-coordinates.cjs` — đạt: 23/23 pin tham khảo có provenance; không có access point verified; Cầu Đất/Langbiang giữ `pointType: attraction` và chuyển EPSG:6960.
- `node scripts/check-vung-tau-data.js`, `node scripts/check-destinations-count.cjs`, `node scripts/check-personalization-data.cjs`, `node scripts/test-personalization.cjs`, `node scripts/test-personalization-history.cjs`, `node scripts/test-favorites-integration.cjs`, `node scripts/test-home-region-fallback.cjs`, `node scripts/test-personal-card-layout.cjs` — đều đạt, gồm ma trận cá nhân hoá 189/189.
- Syntax checks cho `planner.js`, `stage3-utils.js`, `stage4-utils.js`, coordinate utility, checker Stage 3/4 và catalog; `git diff --check`; kiểm tra HTML tĩnh — đạt. Stage 3 baseline có 142 ID; bản hiện tại có **169 ID duy nhất** và thứ tự script đúng: catalog → coordinate utils → Stage 3 utils → Stage 4 utils → planner.
- Smoke test runtime JSDOM 26.1.0 cài tạm ngoài repo — đạt trên cả hai hành trình Stage 3: thêm đủ điểm bằng thao tác UI, xem thời lượng/cảnh báo/cụm và link, chép chỗ nghỉ cho mọi ngày, nhập shared/per-person và trạng thái thiếu, tính/ghi phòng × đêm, nhiên liệu chỉ sau khi nhập road distance; Vũng Tàu có thể áp dụng vé Bạch Dinh. Không thêm jsdom vào dependencies.
- Stage 4 được kiểm tra riêng: `node scripts/check-trip-planner-stage4.cjs` — PASS với catalog thật, gợi ý/nhịp/sở thích/favorites/must/skip, fixed/locked stops, alternative, soft budget comparison, giá admission/service/bundle Datanla. JSDOM interactions cũng PASS: default tự xếp, sinh lịch, khoá/làm mới ngày, thay stop, admission + coaster Thác 1, combo Thác 3 không lặp admission, xác nhận không-trùng, khách chưa phân hạng, thêm/cập nhật/bỏ ước tính. Xem [STAGE4-HANDOFF.md](STAGE4-HANDOFF.md).
- Các ví dụ số học trong checker là **dữ liệu synthetic, không phải báo giá**: 2 phòng × 2 đêm × 500.000 ₫ = 2.000.000 ₫; 120 km × 7,5 L/100 km × 26.000 ₫/L = 234.000 ₫; ví dụ shared/per-person hai người cho 855.000 ₫ đã biết, 427.500 ₫/người và vượt mức 800.000 ₫ là 55.000 ₫ nhưng vẫn còn khoản khác chưa nhập.

**Cập nhật browser/visual QA:** đã chạy Chromium/Playwright thực trên desktop 1440×1000 và mobile touch emulation 390×844; kiểm tra full-flow, map/attribution/popup, route A–B, lưu trú, ngân sách, editing và save/reload. Không có JS errors; tile OSM công cộng bị sandbox chặn và prototype hiện warning. Chưa nghiệm thu screen reader, pointer drag/drop, Safari/Firefox/thiết bị vật lý hoặc navigation dịch vụ ngoài. Kết quả và screenshots tại [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md); đây không thay thế kiểm tra production/venue.

## Dữ liệu / dịch vụ còn thiếu

1. **Giá hiện hành:** vé chuẩn Bạch Dinh là ticket policy cấu trúc có hiệu lực. Stage 4 đã rà trực tiếp hai trang Dalattourist và thêm bộ ước tính opt-in cho admission Thác 1, coaster Thác 1 và combo Thác 3; trang không nêu ngày hiệu lực nên không gọi là giá tại quầy, không tự cộng và cần chủ dự án kiểm tra trước phát hành. Langbiang, Dinh III, Thung lũng Tình Yêu, Vườn hoa và phí gửi xe/hoạt động khác chưa đủ điều kiện giá hiện hành. Xem [`STAGE4-HANDOFF.md`](STAGE4-HANDOFF.md) và [`COST-SOURCES.md`](COST-SOURCES.md).
2. **Lưu trú:** không có tên khách sạn, giá/phòng, thuế, phụ phí, điều kiện huỷ, đánh giá, số phòng còn, ngày/khách hay API đặt phòng. Booking.com chỉ là link tìm kiếm ngoài; không có tài khoản/affiliate/API.
3. **Tuyến đường:** không có road distance, ETA, giao thông, transit, điều kiện đường, lối vào hay vị trí đỗ xe đã xác minh. Nhiên liệu cần người dùng nhập quãng đường đường bộ đã tự kiểm tra.
4. **Chi phí theo chuyến:** giá nhiên liệu/tiêu hao xe, phí đường, gửi xe, thuyền/jeep/xe trượt, ăn uống và dự phòng cần người dùng tra/nhập; không lấy ghi chú cũ làm giá hiện hành.
5. **Điều kiện trực tiếp:** không có thời tiết, cảnh báo, giờ mở cửa live hoặc xác nhận venue. Kiểm tra lại giờ/quy định vào ngày đi.
6. **Lối vào:** hiện 0/23 access point verified. Pin `source-backed` kiểu `attraction`/`area_reference` không phải cổng, điểm đón, lối xuống biển hay nơi đỗ xe.
7. **Hạn chế provenance:** hai tọa độ Gazetteer Cầu Đất/Langbiang được người dùng cung cấp ở lượt trước; PDF chưa được tải/đối chiếu độc lập trong môi trường này. Giữ chú thích đó tại [`COORDINATE-AUDIT.md`](COORDINATE-AUDIT.md).
8. **API trả phí/đối tác:** chưa đăng ký/kích hoạt dịch vụ. Google Maps, Booking.com, OSM chỉ nhận yêu cầu khi người dùng mở link hoặc tải tile theo thao tác.

Stage 3 baseline và Stage 4 follow-up vẫn là prototype độc lập, chưa phải dịch vụ production. Browser QA cho journey cốt lõi đã đạt; vẫn cần chủ dự án quyết định tích hợp, xác minh giá/venue và chọn hạ tầng tile/tuyến/lưu trú phù hợp trước production. Không merge `main`; xem hạn chế và checklist trong [`STAGE4-HANDOFF.md`](STAGE4-HANDOFF.md) và [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md).
