# Vũng Tàu — Giai đoạn 2, đợt 1: mô hình dữ liệu

- **Trạng thái:** đề xuất kèm dữ liệu thử nghiệm 3 địa danh; chưa được nối vào website và chưa phải schema dùng chung đã duyệt.
- **Mốc kiểm tra nguồn:** 12/12/2026 (UTC).
- **Phạm vi:** file dữ liệu JS riêng, kiểm tra tối thiểu bằng Node.js built-in, thiết kế tài liệu; không sửa trang/renderer, router, dữ liệu Đà Lạt, UI, Maps embed/API hoặc tour 3D.
- **Tệp thử nghiệm:** `data/vung-tau.js`.
- **Kiểm tra:** `node scripts/check-vung-tau-data.js`.

## 1. Mục tiêu thiết kế

Tách dữ liệu địa phương khỏi POI; không dùng `DA_LAT_DETAILS`, `GROUPS` hay ràng buộc 15 địa danh/4 nhóm. File module xuất một namespace riêng `VUNG_TAU_DATA` qua CommonJS để script kiểm tra có thể nạp; không ghi vào `window`, không tự tải trên website. Không có template/renderer tiêu thụ file này trong đợt thử.

Cấu trúc giản lược:

```text
VUNG_TAU_DATA
├── destination: id, name, countryCode, language
├── groups[]: id, name
├── places[]
│   ├── id, destinationId, name, groupIds[]
│   ├── content: introduction, distinctiveness, experiences[], preparation[]
│   ├── location: address?, coordinates?
│   ├── facts[]: id, text, kind, sourceIds[], verification
│   ├── media[]: rỗng cho cả 3 mẫu; asset chỉ thêm kèm metadata/quyền
│   ├── sources[]: tham chiếu nguồn
│   └── verification: trạng thái và ngày kiểm tra
└── sources[]: id, title, publisher, URL, publishedOn?, checkedOn, scope
```

`practicalInfo` (giờ, giá, nội quy, tiếp cận) là phần tùy chọn, chỉ thêm khi nguồn có thẩm quyền và đủ mới; hiện cố ý vắng mặt ở cả ba mẫu. Tọa độ là phần tùy chọn; không đặt tọa độ cho POI nào vì chưa xác minh được tọa độ visitor entrance. Không thêm placeholder ảnh, giá, thời lượng hoặc thông tin vận hành để lấp schema.

## 2. Quy tắc dữ liệu

- **ID:** slug ổn định trong phạm vi địa phương; `destinationId` mọi POI phải bằng `destination.id`. Danh sách tổng là `places[]`, mỗi ID chỉ một entry. Các nhóm chỉ tham chiếu, không tạo bản sao địa danh.
- **Nhóm:** quan hệ nhiều-nhiều qua `groupIds[]`; không có `primaryGroup`. Nhóm thử nghiệm trong file chỉ là nhãn nghiên cứu, chưa phải taxonomy phát hành.
- **Nội dung:** nội dung giới thiệu; điểm khác biệt; trải nghiệm là đề xuất biên tập; chuẩn bị/lưu ý. Fact có thể kiểm chứng nằm riêng ở `facts[]` và trỏ `sourceIds[]`.
- **Xác minh:** `verification.status` cùng `checkedOn` và ghi chú nếu cần. Trạng thái hiện dùng: `source_checked`, `partial`, `editorial_research`; `verified` dành cho thông tin thực sự đã xác minh. Trạng thái nguồn kiểm tra không biến nguồn báo chí thành thông tin vận hành hiện hành.
- **Địa chỉ/tọa độ:** địa chỉ là nội dung có nguồn và trạng thái riêng. Coordinates chỉ được ghi dạng số `latitude`/`longitude` nếu status `verified`; validator còn kiểm giới hạn khu vực Vũng Tàu. Không suy ra tọa độ từ geotag ảnh.
- **Ảnh:** `media` để trống. Ảnh tương lai cần tác giả, trang nguồn, giấy phép, trạng thái xác minh và tham chiếu nguồn; file chưa rõ quyền không được nhúng. Không tải hoặc tích hợp ảnh trong đợt này.
- **Nguồn:** mỗi nguồn có ID, URL, đơn vị xuất bản và ngày kiểm tra; mọi fact/địa chỉ trỏ về ID nguồn hợp lệ. Nguồn cũ có thể chứng minh mốc lịch sử, không chứng minh giờ/giá đang áp dụng.
- **Maps:** `buildGoogleMapsUrl(place)` trả `null` nếu không có tọa độ đã xác minh, không hợp lệ hoặc không phải số. Hàm chỉ sinh external URL khi đủ điều kiện; không gọi Maps API, không tạo tọa độ thay thế.

## 3. Ba mẫu và căn cứ

1. **Bãi Sau (`bai-sau`):** mô hình địa điểm tự nhiên/khu vực trải dài. Nguồn VNAT cho bối cảnh bãi biển trong lịch trình ngắn; báo địa phương 2025 chỉ lưu cảnh báo cứu hộ theo thời điểm bài, không dùng như safety feed hiện tại. Địa chỉ chỉ nêu khu vực/trục Thùy Vân và đánh dấu pin lối vào chưa xác minh.
2. **Tháp và Quảng trường Tam Thắng (`thap-quang-truong-tam-thang`):** POI công trình công cộng hiện đại. Báo chí ghi ngày khánh thành 2/9/2025 và mô tả 143 trụ/cao 4,55–34,25m; thông số cần đối chiếu hồ sơ công trình khi cần độ chính xác kỹ thuật. Không có giờ, lịch sự kiện hoặc tọa độ visitor pin trong data.
3. **Bạch Dinh (`bach-dinh`):** POI di tích lịch sử. VNAT mô tả công trình Pháp cuối thế kỷ XIX, 3 tầng, khoảng 25m dài/19m cao. Đây là số liệu theo bài du lịch, không đo độc lập; giờ/giá trong nguồn cũ bị loại khỏi data. Địa chỉ chỉ ghi đường Trần Phú theo nguồn và trạng thái partial.

Các nguồn cụ thể, publisher, URL và ngày tra cứu được lưu ngay trong `data/vung-tau.js`, để tránh nội dung trong data không có provenance.

## 4. Kiểm tra tự động tối thiểu

Script dùng `node:assert/strict`, không cài thư viện mới. Lệnh:

```bash
node scripts/check-vung-tau-data.js
```

Các assertion kiểm:

- Đúng 3 ID mẫu dự kiến, không trùng ID và danh sách tổng không lặp POI.
- `destinationId` nhất quán; group IDs và source IDs được tham chiếu hợp lệ.
- Từng fact có trạng thái/ngày xác minh; nguồn có URL/publisher/ngày kiểm tra.
- Tọa độ nếu có phải finite number, nằm trong phạm vi cấu hình Vũng Tàu và có trạng thái `verified`.
- Trường tùy chọn như `location`, `media`, `practicalInfo` có thể vắng mặt mà validator vẫn chạy.
- Ảnh nếu thêm phải có provenance; test âm tính xác nhận thiếu URL/license sẽ bị báo lỗi.
- Không có tọa độ hiện tại nên Maps URL trả `null`; test tọa độ verified sinh URL với query đã encode.
- Test âm tính cho duplicate ID và group reference hỏng.

Đây là kiểm tra tĩnh cho mẫu nhỏ, không thay thế kiểm duyệt biên tập, kiểm thử trình duyệt hay xác minh thực địa.

## 5. Chưa xác minh / quyết định tiếp theo

- Tọa độ/pin lối vào chính xác cho cả ba; chưa sinh link Maps cho POI nào.
- Bãi Sau: đoạn bờ mở, tiện ích, cứu hộ/cờ hiệu và cảnh báo theo ngày; nguồn safety hiện có là bài báo 2025.
- Tam Thắng: tọa độ cổng, giờ/phạm vi mở, lịch nhạc nước/sự kiện, dịch vụ hiện vận hành và hồ sơ công trình để xác nhận thông số.
- Bạch Dinh: hồ sơ di tích đối chứng chi tiết lịch sử/kiến trúc, địa chỉ hiện hành, giờ/giá/nội quy, khu vực được vào, accessibility.
- Ảnh đúng hiện trạng và quyền sử dụng cho cả ba. Không có ảnh nào gắn vào data.
- Taxonomy/nhãn nhóm thử nghiệm và khả năng renderer, schema, registry ghi công hỗ trợ nhiều địa phương chưa được duyệt/kiểm chứng.
- Chưa đánh giá việc nối module vào ứng dụng, chia sẻ code hay hiển thị; đó là quyết định sau review mô hình.

**Dừng tại mô hình thử nghiệm.** Chờ ChatGPT kiểm tra và chủ dự án duyệt trước mọi tích hợp hoặc giao diện Vũng Tàu.