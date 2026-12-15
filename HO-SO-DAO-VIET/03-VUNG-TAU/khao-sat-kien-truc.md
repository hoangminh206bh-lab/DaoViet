# Khảo sát kiến trúc Dạo Việt để kiểm chứng Vũng Tàu

**Giai đoạn:** khảo sát, chưa triển khai mã nguồn  
**Phạm vi:** cấu trúc hiện có và phương án thử nghiệm cho Vũng Tàu  
**Quyết định triển khai:** chưa có; cần chủ dự án xem xét báo cáo này trước.

> Khảo sát được thực hiện trên working tree của branch `arena/6025a152-daoviet`, tại HEAD `426c684`. Working tree đã có các sửa đổi chưa commit từ những lượt trước; không sửa mã nguồn trong lần khảo sát này. Dẫn chiếu dòng bên dưới là theo nội dung đang có trong working tree và có thể khác commit HEAD ở những tệp đang modified.

## Tóm tắt điều hành

Dạo Việt hiện là website tĩnh nhiều trang. Mẫu trải nghiệm Đà Lạt có một data global, một trang tổng quan nhóm, một trang chi tiết dùng query `id`, và một trang tour 3D dựng nội dung từ data rồi kết hợp Three.js. Kiến trúc này đã tách được một số nội dung khỏi markup, nhưng các ranh giới dữ liệu vẫn mang tên và giả định riêng của Đà Lạt.

**Kết luận chính:** có thể tái sử dụng cách tổ chức trang tĩnh, một số mẫu trình bày và quy trình ghi nguồn; chưa nên tái sử dụng nguyên trạng các script dữ liệu, detail routing, nhóm hoặc tour 3D cho Vũng Tàu. Chưa thấy dữ liệu, trang hoặc mã riêng cho Vũng Tàu trong repo được khảo sát. Không nên bắt đầu code trước khi chủ dự án đồng ý mô hình thử nghiệm và nguồn nội dung.

## 1. Bản đồ kiến trúc hiện tại

```text
index.html
  ├── data/dalat.js ──> window.DA_LAT_DETAILS, window.GROUPS
  └── js/dao-viet.js ──> số lượng, 3 thẻ nổi bật, credit trang chủ

dalat.html
  ├── data/dalat.js ──> danh sách 15 điểm, nhóm
  ├── data/dalat-editorial.js ──> nội dung biên tập bổ sung theo id
  ├── inline JS ──> chọn nhóm, tạo danh sách, tạo liên kết vào tour/detail
  └── js/home.js ──> hiệu ứng reveal

diadanh.html?id=<id>
  ├── data/dalat.js + data/dalat-editorial.js + data/image-attributions.js
  └── js/diadanh.js ──> tìm entry bằng id, dựng nội dung và liên kết quay lại

dalat-3d.html[?group=<groupId>]
  ├── data/dalat.js + editorial + attribution
  ├── inline JS ──> tạo sections, lọc/sắp thứ tự nhóm, counters, hash/detail links
  └── js/main.js + libs/three.min.js ──> canvas/camera/texture theo vị trí cuộn
```

| Khu vực | Vai trò và căn cứ trong mã | Nhận xét |
|---|---|---|
| Trang chủ | `index.html:18–53`; script data/renderer được nạp cuối trang. `js/dao-viet.js:4–34` đọc `DA_LAT_DETAILS`, `GROUPS`, cập nhật số lượng và dựng ba thẻ chọn cố định theo ID `ga`, `langbiang`, `xuanhuong`. | Cấu trúc trang tĩnh có thể làm mẫu; nội dung/featured points và số lượng hiện thiên về Đà Lạt. |
| Dữ liệu điểm đến | `data/dalat.js:2–288` tạo `window.DA_LAT_DETAILS`; mỗi entry trộn ID, `stop`, `groups`, nội dung, facts, ảnh và credit. `:291–312` tạo `window.GROUPS`. | Có dữ liệu định danh và nội dung, nhưng không phải cấu hình vùng đất riêng biệt; globals dùng tên Đà Lạt ngầm định. |
| Nội dung biên tập | `data/dalat-editorial.js` bổ sung nội dung theo ID của từng điểm; ví dụ các key `tuyenlam`, `vuonhoa`, `nhathotho`, `linhphuoc`, `domainemarie`, `chodem`. | Lớp bổ sung cũng phụ thuộc các ID Đà Lạt; cần tránh copy các ID/field có nghĩa không phù hợp nơi mới. |
| Trang tổng quan | `dalat.html:155–168` kiểm tra 15 ID, 4 nhóm và số thành viên của từng nhóm; `:212–252` dựng lựa chọn nhóm và danh sách điểm từ `GROUPS`. | Đây là nơi có validation tốt, nhưng expected IDs/counts bị hardcode. Không thể dùng trực tiếp cho số lượng nhóm khác. |
| Trang chi tiết | `diadanh.html:12–17` tải data chung; `js/diadanh.js:3–19` tìm `entry` bằng query `id`; `:72–85` tạo đường quay lại theo `from`, `group`; `:109+` dựng trang từ entry. | Có thể tái sử dụng ý tưởng template; router hiện không nhận dạng vùng đất nên slug trùng giữa địa phương có thể gây nhập nhằng. |
| Tour 3D | `dalat-3d.html:131–173` dựng landmarks, lọc `selectedGroup`, cập nhật counter và `DA_LAT_TOUR_STOPS`. `js/main.js:14–35` có `ALL_LANDMARKS` riêng, ghép với stop số thứ tự. `:280–355` tạo điểm dừng/camera theo danh sách. | Tour gắn mạnh với thứ tự/index, stop `lm-N`, texture và hình ảnh Đà Lạt. Cần chứng minh nhu cầu Vũng Tàu trước khi tái sử dụng. |
| Ghi công ảnh | `data/image-attributions.js:28–65` duyệt các field ảnh của `DA_LAT_DETAILS`, sau đó có danh sách cặp texture/panel; `:66–76` ghi ảnh nền. Renderer lọc theo trang/file ở `:78–94`. | Registry tập trung là hướng có giá trị, nhưng cách nối texture và asset vẫn có mapping riêng cho Đà Lạt. |
| CSS/tài nguyên | Các trang dùng CSS riêng (`css/brand.css`, `home.css`, `diadanh.css`, `style.css`); font tải từ Google Fonts; Three.js được lưu local tại `libs/three.min.js`. Repo không có `package.json` và không thấy file workflow trong `.github` tại working tree đang khảo sát; README mô tả chạy server tĩnh. | Không thấy backend/API layer để lưu thông tin địa phương hoặc secrets. Deployment và build cần được xác nhận lại khi chọn môi trường chính thức. |

## 2. Các phụ thuộc trực tiếp vào dữ liệu Đà Lạt

1. **Global names và schema:** mọi trang dùng `window.DA_LAT_DETAILS` và `window.GROUPS` (`js/dao-viet.js:4–5`, `js/diadanh.js:3–4`, `dalat-3d.html:131–132`). Nạp một data file thứ hai vào cùng global sẽ ghi đè hoặc trộn dữ liệu nếu không có namespace.
2. **Validation Đà Lạt:** `js/dao-viet.js:17–18` yêu cầu đúng 15 điểm/4 nhóm; `dalat.html:159–168` có danh sách 15 ID và số lượng từng group; `dalat-3d.html:133` cũng chặn nếu không đúng 15/4. Các điều kiện này không phù hợp Vũng Tàu.
3. **ID và thứ tự tour:** điểm có `stop: 'lm-N'`; `js/main.js:32–34` lấy số sau `lm-` rồi ánh xạ vào mảng texture theo vị trí. Đổi thứ tự hoặc thiếu phần tử có thể đưa texture của nơi này sang thẻ/camera của nơi khác.
4. **Tên nhóm và danh sách điểm:** group IDs hiện là `nature`, `culture`, `urban`, `food` (`data/dalat.js:291–312`). `dalat.html` giả định các group có `landmarks`; detail return logic cũng tìm group trong `window.GROUPS` (`js/diadanh.js:74–81`).
5. **Detail route:** `diadanh.html?id=...` chỉ có một tập ID (`js/diadanh.js:5–19`); mọi breadcrumb/return link ghi Đà Lạt (`js/diadanh.js:65–81, 109+`). Cùng slug giữa hai nơi có thể mở nhầm entry.
6. **Editorial:** `data/dalat-editorial.js` ghép theo ID Đà Lạt và giữ section IDs/kinds có quy ước hiện có. Mọi nội dung Vũng Tàu nếu đưa vào đây sẽ tiếp tục làm data layer phụ thuộc hệ hiện tại.
7. **3D:** markup phụ thuộc `.hero`, `.landmark`, `.tips`, `.card`, `#dotsNav` và `data-stop`; `js/main.js:294–323` đo vị trí DOM để làm anchor; animation phụ thuộc số landmarks/texture và đúng thứ tự. Hiện arrays chứa đúng 15 slot (line 14–30), nhưng nội dung ảnh và cảnh nền là asset Đà Lạt.
8. **Ảnh:** `data/image-attributions.js` lấy ảnh từ các field `image`, `secondaryImage`, `secondaryImage2`, rồi có texturePairs mapping cho 15 điểm. `role`, view-filter và các asset background hiện là cách làm chuyên biệt, không tự động nhận diện địa phương mới.
9. **Nội dung/SEO:** title, descriptions và các văn bản ở `index.html`, `dalat.html`, `dalat-3d.html` nêu tên Đà Lạt; không có template route theo `destination`.
10. **Không có Google Maps hiện hành:** tìm trong HTML/JS/CSS không thấy Maps SDK, Google Maps URL hay trường lat/lng trong schema. Cũng chưa thấy module làm geocoding.
11. **Chưa có Vũng Tàu:** tìm tên file/chuỗi `Vung Tau`, `Vũng Tàu` và `vungtau` trong source không thấy trang/data triển khai. Homepage chỉ nêu Vũng Tàu là hành trình “Đang chuẩn bị” (`index.html:48`; nội dung card này nằm ngoài khu vực đang được yêu cầu thay đổi).

## 3. Mô hình dữ liệu tối thiểu đề xuất để thử với Vũng Tàu

Đây là **đề xuất thử nghiệm**, không phải schema bắt buộc hoặc việc áp dụng toàn cục. Trước tiên hãy lưu dữ liệu trong một file riêng của Vũng Tàu để tránh ghi đè globals Đà Lạt; chỉ chuẩn hóa sau khi có phản hồi thực tế từ nhiều địa phương.

```text
Destination
  id, name, status, introduction
  places[]
    id, name, summary/lead
    contentSections[] (chỉ các phần có nội dung)
    visit? (các trường optional)
    images[] (0..n; chỉ ảnh đã có alt và tình trạng quyền/nguồn rõ)
    relatedPlaceIds[]? (chỉ liên kết có lý do)
    experienceGroupIds[]? (nếu nghiên cứu cho thấy nhóm hữu ích)
  groups[]? (optional, do vùng đất quyết định)
  sources[] (nguồn nội dung theo field/claim)
```

Gợi ý field tham quan, không đưa chuỗi rỗng hoặc dữ liệu giả:

```text
visit:
  address?: string
  coordinates?: { lat: number, lng: number }
  openingHours?: string | structured schedule
  admission?: string | structured price
  suggestedDurationMinutes?: number
  sources: [{ field, url, publisher?, checkedAt, note? }]
```

- `visit` chỉ có khi có ích; từng field biến đổi (giờ, giá) cần nguồn và ngày kiểm tra phù hợp.
- `coordinates.lat`/`lng` phải là số hữu hạn, nằm trong range địa lý hợp lệ và được xác minh cho đúng điểm tham quan; không tự chuyển địa chỉ thành tọa độ để hiển thị như thật.
- Ảnh nên có `src`, `alt`, tùy chọn `caption` và metadata ghi nguồn/license/tác giả/chỉnh sửa/trạng thái xác minh. Không lấy một credit chung cho cả gallery.
- Nội dung không cần ép vào sáu section của Đà Lạt. Có thể dùng các section có ý nghĩa thật và bỏ phần không có dữ liệu.
- Chưa bắt buộc 3D hoặc group. Nếu cần stop order, biểu diễn stop bằng ID, không suy ra thứ tự bằng index trong mảng texture.
- Không lưu `mapsUrl` song song nếu link có thể sinh ổn định từ cặp tọa độ đã xác minh.

## 4. Tích hợp thông tin tham quan và Google Maps

### Giai đoạn đầu (khuyến nghị)

- Tạo nút “Mở trên Google Maps” từ tọa độ đã xác minh, theo dạng URL tìm kiếm tọa độ (`https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`). Mã hóa query đúng chuẩn; mở ở tab mới với `rel="noopener noreferrer"`.
- Ghi nguồn và ngày kiểm tra tọa độ trong data. Có thể dùng nguồn cơ quan/quản lý địa phương hoặc nguồn bản đồ đáng tin cậy, nhưng cần đối chiếu đúng cổng/điểm đến thay vì chọn vị trí gần đúng.
- Không yêu cầu API key, nhúng bản đồ hay geocoding tự động trong vòng thử đầu; như vậy tránh đưa key lên static site, phát sinh billing, quyền riêng tư/consent, cookie và phụ thuộc ngoài cần thiết.
- Nếu sau này cần bản đồ nhúng hoặc API, khảo sát Terms/attribution, key restrictions, billing, CSP, network failure, consent và phương án fallback trước khi code.

### Thông tin tham quan

- Tránh một cột `hours`/`price` dạng chuỗi tự do nếu cần xử lý máy; nhưng chưa cần thiết kế schema lớn. Chọn một biểu diễn đơn giản sau khi khảo sát nguồn dữ liệu thực tế.
- Lưu nguồn theo từng thông tin thay đổi; một nguồn chung không mặc nhiên chứng minh mọi field.
- Khi chưa xác minh, không render field đó. Nếu dữ liệu cũ, hiển thị ngày kiểm tra rõ hoặc ẩn thay vì coi là hiện hành.

## 5. Rủi ro khi mở rộng

- **Rò/ghi đè global:** data Vũng Tàu đặt vào `window.DA_LAT_DETAILS` có thể thay thế danh sách Đà Lạt hoặc làm các page renderer trộn hai bộ.
- **Va chạm slug:** `id` chỉ duy nhất trong tập hiện tại, chưa được namespace theo địa phương.
- **Tour sai ảnh hoặc sai điểm:** ánh xạ `lm-N` sang `ALL_LANDMARKS[index]` có thể lệch khi thứ tự danh sách thay đổi.
- **Hợp đồng cứng:** kiểm tra `15`, `4`, nhóm count cố định và fields bắt buộc làm một địa phương có quy mô khác bị từ chối.
- **Facts không có kiểu:** `facts` là chuỗi tự do; khó phân biệt dữ kiện tĩnh với giờ/giá/tọa độ cần nguồn và ngày hiệu lực.
- **Attribution thiếu provenance:** renderer dùng mapping và views; thêm ảnh mà không đồng bộ registry sẽ thiếu credit, còn dùng lại source nhầm sẽ gây ghi công sai.
- **Static site không backend:** cập nhật giờ/giá, review workflow, kiểm duyệt nguồn và secrets đều cần quy trình tĩnh hoặc dịch vụ bên ngoài; không có chỗ lưu/refresh tự động.
- **Google Maps có thể kéo theo yêu cầu không cần thiết:** API key, billing, external tracking/requests, accessibility và fallback nếu dùng embed/API quá sớm.
- **Tải và hiệu năng 3D:** `js/main.js` dùng Three.js, texture nhiều file và camera tính theo kích thước DOM. Một tour khác cần asset, thứ tự và kiểm tra mobile riêng; không thể coi hiện trạng Đà Lạt đã chứng minh mọi địa phương phù hợp.
- **Nội dung/nhóm thiếu căn cứ:** lấy sẵn 8–10 ứng viên làm chỉ tiêu có thể làm giảm chất lượng; danh sách hiện tại chỉ là gợi ý nghiên cứu, không phải quyết định.

## 6. Phân loại thành phần

| Hạng mục | Phân loại | Căn cứ và điều kiện |
|---|---|---|
| Hosting/file tĩnh, HTML semantic, link giữa trang | **Dùng lại** | README chỉ dẫn server tĩnh; các trang là HTML/CSS/JS. Giữ cấu trúc đơn giản cho proof of concept. |
| Nhận diện chung (fonts, palette, logo/footer primitives) | **Cần chỉnh** | CSS có theme riêng của brand; lấy token chung nhưng không buộc Vũng Tàu dùng cùng composition hoặc hero. |
| Mẫu trang chi tiết | **Cần chỉnh** | `diadanh.html`/`js/diadanh.js` đã có template sections, sources và image gallery; cần truyền destination context, tùy biến field, bỏ assumption về Đà Lạt và thử nội dung thực tế. |
| Mẫu trang tổng quan / chọn nhóm | **Cần chỉnh** | `dalat.html` render từ groups nhưng hardcode IDs/counts/labels và tour links; có thể tham khảo pattern nếu nhóm được nghiên cứu chứng minh hữu ích. |
| Schema `DA_LAT_DETAILS`, `GROUPS` | **Không dùng lại nguyên trạng** | Global names, exact counts, `lm-N`, ảnh, editorial keys và content fields gắn Đà Lạt. Có thể tham khảo trường cơ bản, không copy schema như contract. |
| Script homepage `js/dao-viet.js` và 3 featured IDs | **Không dùng lại nguyên trạng** | Đọc dataset Đà Lạt và yêu cầu 15/4 (`:17–18`); thẻ được chọn theo IDs cố định (`:10–14`). |
| Template detail JS `js/diadanh.js` | **Cần chỉnh** | Render pattern hữu ích; query parser, globals, breadcrumbs, return links, sources/group lookup hiện giả định một vùng đất. |
| Tour camera/Three.js `js/main.js` | **Không dùng lại nguyên trạng** | `ALL_LANDMARKS` hardcodes texture pairs, `lm-N` order mapping và 3D choreography; chỉ đánh giá nếu có user need và xác nhận asset/UX cho Vũng Tàu. |
| Ảnh background/tour textures Đà Lạt | **Không dùng lại** | Asset hình ảnh là đặc thù địa phương; không tái dùng làm ảnh đại diện Vũng Tàu. |
| Quy trình registry ghi công | **Cần chỉnh** | Tập trung metadata có ích; mapping hiện dò từ `DA_LAT_DETAILS` và `texturePairs`, cần hỗ trợ source/file/variant theo từng destination và trạng thái xác minh mà không gán nhầm. |
| Google Maps link từ tọa độ | **Chưa biết** | Chưa có lat/lng hay maps integration trong repo. Cần thử trên một/vài tọa độ đã xác minh, accessibility và fallback trước khi kết luận pattern. |
| Danh sách 8–10 điểm Vũng Tàu, taxonomy/grouping | **Chưa biết** | Chưa thấy nghiên cứu/nguồn dữ liệu Vũng Tàu trong source. Chỉ chọn sau khi đánh giá giá trị, nguồn, vị trí, ảnh và độ đa dạng. |
| Tour 3D Vũng Tàu | **Chưa biết** | Chưa có bằng chứng người dùng cần tour kiểu này cho Vũng Tàu; chưa xác minh khả năng tạo ảnh/texture phù hợp. Không đưa vào MVP mặc định. |
| Bản đồ tổng hợp, itineraries, accounts/chatbot | **Không dùng lại / chưa triển khai** | Không có implementation hiện tại; Product Direction đặt chúng ngoài ưu tiên hoặc chưa triển khai. Không đưa vào proof of concept. |

## 7. Đề xuất thứ tự triển khai (sau khi báo cáo được duyệt)

1. **Duyệt giả thuyết và tiêu chí:** chủ dự án xác nhận người dùng Vũng Tàu cần gì; không quyết định trước số điểm/nhóm/tour.
2. **Nghiên cứu nội dung trước code:** lập candidate ledger; cho mỗi điểm ghi giá trị trải nghiệm, nguồn nội dung, tọa độ xác minh, ảnh và quyền sử dụng. Loại điểm không đạt chất lượng, không ép đủ 8–10.
3. **Kiểm tra thông tin thực tế:** kiểm tra địa chỉ/tọa độ, giờ/giá nếu có nguồn đáng tin, thời lượng gợi ý và ngày kiểm tra; field không có căn cứ thì bỏ.
4. **Prototype data-only:** đề xuất file riêng Vũng Tàu với vài entries mẫu có nguồn đầy đủ; review ID, optional fields, group có/không có, ảnh và references trước khi nối vào UI.
5. **Kiểm chứng workflow bằng người dùng:** nhiệm vụ cụ thể (tìm hiểu điểm, xác định vị trí, mở Maps, tìm điểm liên quan); quan sát thao tác, lỗi, tần suất và ảnh hưởng. Không redesign dựa trên cảm giác.
6. **Chọn phần UI nhỏ nhất:** trước hết một trang overview và detail; tái dùng pattern có lý do. Không bật 3D chỉ vì Đà Lạt có 3D.
7. **Tích hợp Maps tối thiểu:** external link từ lat/lng đã xác minh; kiểm tra desktop/mobile, keyboard, thiếu tọa độ và lỗi network.
8. **Review quyền ảnh/nội dung và điều hướng:** xác minh không trùng slug, không mất context khi đi/return, không tạo credit sai.
9. **Đánh giá khả năng chuẩn hóa:** chỉ sau khi Vũng Tàu chạy thực tế và có so sánh với Đà Lạt mới đề xuất abstraction/shared component. Giữ scope, test và rollback riêng.

## Các giới hạn khảo sát

- Đây là khảo sát tĩnh từ repository; chưa thực hiện nghiên cứu người dùng, chưa chọn địa danh Vũng Tàu, chưa xác minh nguồn du lịch hoặc tọa độ cụ thể.
- Chưa thử Maps link vì chưa có tọa độ Vũng Tàu được xác minh và repo không có tích hợp hiện hành.
- Chưa chạy browser/performance tests cho tour 3D trong phạm vi báo cáo.
- `.github` không có workflow file trong working tree hiện được khảo sát; `README.md` nhắc GitHub Pages/server tĩnh. Cần kiểm tra cấu hình triển khai thực tế trước khi lập kế hoạch build/deploy.
- Không sửa mã nguồn, không stage/commit/push. Tệp này là báo cáo khảo sát để chủ dự án xem xét.
