# Vũng Tàu — Giai đoạn 2: mô hình dữ liệu và kiểm chứng mở rộng

> **Cập nhật Giai đoạn 4 (15/12/2026):** các ghi chú về tọa độ, Maps, ảnh và giờ/giá trong tài liệu này là trạng thái lúc Giai đoạn 2. Hiện tại: Tượng Chúa và Đình Thắng Tam có tọa độ đủ điều kiện; ảnh đã duyệt cho bốn địa danh; giờ và giá đã đối chiếu nguồn với trạng thái rõ ràng. Xem [giai-doan-4-noi-dung-va-xac-minh.md](giai-doan-4-noi-dung-va-xac-minh.md).

- **Đợt 1:** thử schema bằng Bãi Sau, Tháp/Quảng trường Tam Thắng và Bạch Dinh.
- **Đợt 2:** giữ nguyên ba ID, mở rộng thành đủ 8 địa danh ưu tiên và chuẩn hóa nhóm, practicalInfo, tọa độ, Maps gate, validator.
- **Trạng thái:** schema/data thử nghiệm 8 địa danh đã hoàn thiện để ChatGPT review; chưa được nối vào website và chưa phải schema dùng chung đã duyệt.
- **Mốc kiểm tra nguồn:** 12/12/2026 (UTC).
- **Phạm vi:** file dữ liệu JS riêng với đúng 8 POI ưu tiên, kiểm tra Node.js built-in, thiết kế tài liệu; không sửa trang/renderer, router, dữ liệu Đà Lạt, UI, Maps embed/API hoặc tour 3D.
- **Tệp thử nghiệm:** `data/vung-tau.js`.
- **Kiểm tra:** `node scripts/check-vung-tau-data.js`.

## 1. Mục tiêu thiết kế

Tách dữ liệu địa phương khỏi POI; không dùng `DA_LAT_DETAILS`, `GROUPS` hay ràng buộc 15 địa danh/4 nhóm. Module xuất namespace `DAO_VIET_VUNG_TAU` khi được nạp như plain script ở trình duyệt và `module.exports` trong Node.js. Không thêm `<script>` vào trang, không tự tải trên website và không ghi vào globals Đà Lạt. Không có template/renderer tiêu thụ file này.

Cấu trúc giản lược:

```text
VUNG_TAU_DATA
├── destination: id, name, countryCode, language
├── groups[]: id, name
├── places[]
│   ├── id, destinationId, name, groupIds[]
│   ├── content: copyType='editorial_draft', introduction, distinctiveness, experiences[], preparation[]
│   ├── location: address?, coordinates?
│   ├── practicalInfo?: openingHours?, ticketPrices[], suggestedDuration?, rules[], accessibility[], safetyNotes[]
│   ├── facts[]: id, text, kind, sourceIds[], verification
│   ├── media[]: rỗng; ảnh tương lai cần provenance + rightsStatus
│   ├── sources[]: tham chiếu nguồn
│   └── verification: trạng thái và ngày kiểm tra
└── sources[]: id, title, publisher, URL, publishedOn?, checkedOn, scope
```

`practicalInfo` là optional. Cấu trúc claim chung dùng `kind: 'source_fact'|'editorial_hint'`, `sourceIds[]` và `verification: {status, checkedOn}`. Giờ mở cửa có `{text, kind, sourceIds, verification}`; giá vé là danh sách `{label, amount, currency, kind, sourceIds, verification}`; thời lượng là `{value, unit, kind, sourceIds, verification}`; nội quy, accessibility và safetyNotes là danh sách claim cùng cấu trúc. Dữ kiện vận hành `source_fact` bắt buộc nguồn và ngày kiểm tra. Gợi ý thời lượng Dạo Việt phải gắn `editorial_hint`, không trình bày như dữ kiện của địa điểm.

Tọa độ là optional; object coordinates có `latitude`, `longitude` (number), `sourceIds[]`, `verifiedOn`, `pointType` (`entrance|attraction|public_access`) và `verification`. Hiện không có POI nào đủ tọa độ visitor point được xác minh nên trường này vẫn bị lược bỏ. Không thêm placeholder ảnh, giá, thời lượng hoặc giờ để lấp schema.

## 2. Quy tắc dữ liệu

- **ID:** slug ổn định trong phạm vi địa phương; `destinationId` mọi POI phải bằng `destination.id`. Danh sách tổng là `places[]`, mỗi ID chỉ một entry. Các nhóm chỉ tham chiếu, không tạo bản sao địa danh.
- **Nhóm:** dùng đúng ba ID `bien-do-pho`, `canh-quan-kham-pha`, `van-hoa-di-san`; quan hệ nhiều-nhiều qua `groupIds[]`; không có `primaryGroup`. Không group ID trùng trong một POI; validator yêu cầu cả ba nhóm đều có ít nhất một thành viên.
- **Nội dung:** mọi phần giới thiệu/khác biệt/trải nghiệm/chuẩn bị được gắn `copyType: 'editorial_draft'`; trải nghiệm khuyến nghị được diễn đạt là gợi ý Dạo Việt. Dữ kiện kiểm chứng nằm riêng ở `facts[]`, có `kind: 'source_fact'`, nguồn và trạng thái xác minh. Validator bắt buộc phân biệt hai lớp này.
- **Xác minh:** `verification.status` cùng `checkedOn` và ghi chú nếu cần. Trạng thái hiện dùng: `source_checked`, `partial`, `editorial_research`; `verified` dành cho thông tin thực sự đã xác minh. Trạng thái nguồn kiểm tra không biến nguồn báo chí thành thông tin vận hành hiện hành.
- **Địa chỉ/tọa độ:** địa chỉ là nội dung có nguồn và trạng thái riêng. Coordinates cần `latitude`/`longitude` dạng số, source IDs hợp lệ, ngày `verifiedOn`, pointType, status `verified` và nằm trong bounding box sanity-check cấu hình (lat 10.2–10.6, lng 106.8–107.4). Đây là hàng rào thô để bắt tọa độ nhầm vùng, không phải ranh giới hành chính/chứng minh vị trí. Không suy ra tọa độ từ geotag ảnh.
- **Ảnh:** `media` để trống cho cả 8 POI. Ảnh trong `media` chỉ được thêm khi `rightsStatus: 'approved'`, có tác giả, URL nguồn, license, source IDs và verification `verified` kèm ngày. Ứng viên pending/rejected phải ở ngoài dataset hiển thị; validator chặn chúng khỏi `media`. Không tải hoặc tích hợp ảnh trong đợt này.
- **Nguồn:** mỗi nguồn có ID, URL, đơn vị xuất bản và ngày kiểm tra; mọi fact/địa chỉ trỏ về ID nguồn hợp lệ. Nguồn cũ có thể chứng minh mốc lịch sử, không chứng minh giờ/giá đang áp dụng.
- **Maps:** `buildGoogleMapsUrl(place)` chỉ sinh URL khi tọa độ số nằm trong bounds Vũng Tàu, có source ID trỏ tới nguồn hợp lệ (URL/publisher/ngày kiểm tra), ngày xác minh, pointType hợp lệ và verification `verified`. Thiếu một điều kiện thì trả `null`. Chỉ external URL; không gọi Maps API, không đoán tọa độ, không coi geotag ảnh là entrance.

## 3. Tám POI và nguồn dữ liệu

- **Ba ID giữ nguyên từ đợt 1:** `bai-sau`, `thap-quang-truong-tam-thang`, `bach-dinh`.
- **Năm ID mới:** `bai-truoc`, `hai-dang-vung-tau`, `mui-nghinh-phong`, `tuong-chua-kito-vua`, `dinh-than-thang-tam`.
- **Nhóm:** cả ba nhóm đều có thành viên; một POI có thể thuộc nhiều nhóm. Dữ liệu không chứa dự phòng Thích Ca Phật Đài/Hồ Mây Park.
- Các trải nghiệm khác nhau có ghi “Gợi ý Dạo Việt”; Dữ kiện/chi tiết lịch sử hoặc kiến trúc nằm trong facts có source IDs. Bãi Trước tập trung promenade/đời sống đô thị; Hải đăng là hàng hải/điểm nhìn; Nghinh Phong là địa hình mũi biển; Tượng Chúa là hành trình bậc thang/tôn giáo; Đình Thắng Tam là tín ngưỡng cư dân biển.
- Nguồn, publisher, URL, ngày xuất bản (khi biết) và ngày tra cứu được gắn trong data. Nguồn cũ chỉ chứng minh nội dung được nguồn nêu ở thời điểm đó, không xác nhận vận hành hiện nay.

## 4. Nạp vào website tĩnh khi được duyệt

Module dùng wrapper tương thích hai môi trường, không dùng ES modules/bundler/framework:

- **Node.js:** `require('./data/vung-tau.js')` trả `{ VUNG_TAU_DATA, buildGoogleMapsUrl, ... }` để validator đọc.
- **Trình duyệt:** nếu sau này được duyệt, trang địa phương có thể nạp bằng classic `<script src=".../data/vung-tau.js"></script>`; module đăng ký duy nhất namespace `window.DAO_VIET_VUNG_TAU`, rồi trang đọc `window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA`. Không tự động thêm script tag trong đợt này. Không ghi đè hay trộn vào `DA_LAT_DETAILS`/`GROUPS`; không sửa router/renderer hiện tại.
- `buildGoogleMapsUrl` được đóng gói cùng namespace; với dữ liệu hiện tại trả `null` cho cả 8 điểm vì chưa có tọa độ đủ điều kiện.

Đây mới là đề xuất tích hợp; kiểm tra VM trong validator xác nhận plain-script chạy và không tạo `DA_LAT_DETAILS`.

## 5. Kiểm tra tự động tối thiểu

Script dùng `node:assert/strict`, không cài thư viện mới. Lệnh:

```bash
node scripts/check-vung-tau-data.js
```

Các assertion kiểm:

- Đúng 8 ID được duyệt; ba ID cũ không đổi; địa phương/ID nhất quán; ID địa danh và group IDs không trùng.
- Đúng ba group IDs; không group nào rỗng, group references hợp lệ; mỗi POI chỉ một lần trong `places[]`.
- Nội dung bắt buộc có introduction, distinctiveness, experiences, preparation. Fact nguồn và addresses kiểm source IDs; metadata xác minh có status/date.
- `practicalInfo` optional nhưng nếu hiện diện phải đúng cấu trúc giờ, giá, thời lượng, nội quy, accessibility, safety; dữ kiện vận hành cần nguồn, checked date, status. Gợi ý biên tập được phân biệt bằng claim kind.
- Tọa độ nếu có cần finite numbers trong bounds Vũng Tàu, source IDs không rỗng, ngày xác minh, loại điểm và status `verified`.
- Trường tùy chọn/location/media/practicalInfo có thể vắng mặt. Media nếu có cần author, source URL, license, rightsStatus, source references và verification.
- Maps URL không sinh nếu thiếu bất kỳ metadata/tọa độ hợp lệ; test tọa độ đủ điều kiện sinh URL đã encode.
- Test âm tính: duplicate IDs, duplicate groupIds, destination mismatch, group rỗng, thiếu source/date, tọa độ sai loại/ngoài bounds/chưa xác minh, metadata ảnh thiếu.

Đây là kiểm tra tĩnh cho mẫu nhỏ, không thay thế kiểm duyệt biên tập, kiểm thử trình duyệt hay xác minh thực địa.

## 6. Chưa xác minh / quyết định tiếp theo

- **Tọa độ/Maps:** lối vào Bãi Sau, Bãi Trước, Tam Thắng, Hải đăng, Nghinh Phong, tượng Chúa, Bạch Dinh và Đình Thắng Tam chưa có tọa độ điểm vào được xác minh; chưa sinh URL Maps cho POI nào. Không dùng ảnh geotag làm tọa độ.
- **Bãi Sau:** đoạn bờ mở, tiện ích, cứu hộ/cờ hiệu và cảnh báo theo ngày; nguồn safety hiện có là bài báo 2025.
- **Bãi Trước:** tuyến promenade/lối tiếp cận và thông tin vận hành theo hiện trạng.
- **Tam Thắng:** tọa độ cổng, giờ/phạm vi mở, lịch nhạc nước/sự kiện, tiện ích hiện hoạt động và hồ sơ công trình đối chứng số liệu.
- **Hải đăng:** giờ, giá (nếu có), đường/cổng vào và quyền tiếp cận khu vực trong tháp.
- **Nghinh Phong:** lối vào đang mở, quyền tiếp cận, cảnh báo gió/sóng và an toàn hiện hành.
- **Tượng Chúa:** giờ/nội quy/accessibility hiện hành và đối chiếu thông số với đơn vị quản lý.
- **Bạch Dinh:** hồ sơ di tích, địa chỉ hiện hành, giờ/giá/nội quy, khu vực khách được vào và accessibility.
- **Đình Thắng Tam:** giờ, nội quy, lịch nghi lễ và khả năng tiếp cận cần xác nhận trực tiếp Ban quản lý.
- **Ảnh:** chưa có ảnh nào gắn vào data. Cần ảnh đúng hiện trạng và quyền cho cả 8: Bãi Sau, Bãi Trước, Tam Thắng, Hải đăng, Nghinh Phong, Tượng Chúa, Bạch Dinh, Đình Thắng Tam. Ưu tiên ảnh hiện trạng phù hợp tại ba điểm Bãi Sau/Bãi Trước/Tam Thắng; ảnh di tích lịch sử có thể cũ nếu còn chính xác và quyền rõ.
- Ba group ID được chủ dự án quy định cho đợt này; cách dùng taxonomy trong UI và khả năng renderer/schema/registry ghi công hỗ trợ đa địa phương chưa được kiểm chứng.
- Chưa đánh giá việc nối module vào ứng dụng hoặc hiển thị; cần review mô hình trước tích hợp. Không sửa router/renderer trong đợt này.

**Dừng sau dữ liệu và kiểm chứng schema.** Chờ ChatGPT kiểm tra trước khi chuyển sang xây dựng giao diện Vũng Tàu.