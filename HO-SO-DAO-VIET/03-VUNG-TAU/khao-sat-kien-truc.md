# Khảo sát kiến trúc Dạo Việt để kiểm chứng Vũng Tàu

**Giai đoạn:** khảo sát, chưa triển khai mã nguồn  
**Phạm vi:** cấu trúc hiện có và phương án thử nghiệm cho Vũng Tàu  
**Quyết định triển khai:** chưa có; cần chủ dự án xem xét báo cáo này trước.

> Khảo sát ban đầu được ghi tại HEAD `426c684` trên working tree có sửa đổi chưa commit. Rà soát tài liệu ngày 12/12/2026 đã đối chiếu lại các nhận định/dẫn chiếu với cây Git sạch tại commit `426c684cd5ae6b64d0d8af4c1a7e55353541389f`. Các dẫn chiếu bên dưới được hiệu chỉnh theo commit này; quan sát chỉ có ở working tree được tách riêng và không coi là trạng thái đã commit. Không sửa mã nguồn website trong đợt rà soát.

## Biên bản đối chiếu commit sạch

- **Mã nguồn đối chiếu:** `426c684cd5ae6b64d0d8af4c1a7e55353541389f` (parent trực tiếp của commit hồ sơ `8fe39e6`).
- **Đã xác nhận trên commit:** `data/dalat.js` có data/global ở dòng 2–288 và groups 291–312; `js/dao-viet.js` dùng data và hardcode featured IDs/15 entries/4 groups ở 4–34; `dalat.html` kiểm tra độ dài ở 154–164, đọc group members ở 183–208; renderer detail tìm ID ở `js/diadanh.js:3–19` và tạo return link ở 104–117; tour ghép tour stops với slot texture qua `js/main.js:13–33` và tạo camera anchors ở 278–355.
- **Đã hiệu chỉnh dẫn chiếu sai:** logic `dalat.html` về group không nằm trọn trong 155–168; detail return logic không nằm ở `js/diadanh.js:72–85`; việc tạo tour từ data/nhóm nằm ở `dalat-3d.html:390–410`, không phải 131–173. Tour có các section ban đầu và script sinh/cập nhật section từ data; do đó không mô tả đơn giản rằng trang chỉ có 9 điểm.
- **Working-tree-only:** `data/image-attributions.js` không có trong commit sạch (cũng không có trong tree commit); nó chỉ là file chưa track trong working tree khảo sát. Không xem đó là kiến trúc đã commit. `data/dalat.js`, `dalat-editorial.js`, `dalat.html`, `diadanh.html`, `js/diadanh.js`, `dalat-3d.html`, `js/main.js`, `css/diadanh.css` và `css/style.css` khi ấy có khác biệt working tree so với commit; vị trí dòng được chốt theo commit sạch.
- **Vũng Tàu:** `dao-viet.js:22–31` và `index.html:48` có placeholder “đang chuẩn bị”; không tìm thấy trang/data điểm đến triển khai riêng. Không kết luận source không có tên/ID Vũng Tàu.

## Tóm tắt điều hành

Dạo Việt hiện là website tĩnh nhiều trang. Mẫu trải nghiệm Đà Lạt có một data global, một trang tổng quan nhóm, một trang chi tiết dùng query `id`, và một trang tour 3D dựng nội dung từ data rồi kết hợp Three.js. Kiến trúc này đã tách được một số nội dung khỏi markup, nhưng các ranh giới dữ liệu vẫn mang tên và giả định riêng của Đà Lạt.

**Kết luận chính:** có thể tái sử dụng cách tổ chức trang tĩnh, một số mẫu trình bày và quy trình ghi nguồn; chưa nên tái sử dụng nguyên trạng các script dữ liệu, detail routing, nhóm hoặc tour 3D cho Vũng Tàu. Chưa thấy dữ liệu, trang hoặc mã riêng cho Vũng Tàu trong repo được khảo sát. Không nên bắt đầu code trước khi chủ dự án đồng ý mô hình thử nghiệm và nguồn nội dung.

## Bổ sung định hướng sau phản biện đa AI (12/12/2026)

Đây là định hướng cho các bước sau, không phải phê duyệt triển khai: tái sử dụng nhận diện thương hiệu và component Đà Lạt **nếu kiểm chứng phù hợp**; không mặc định renderer, schema hay hệ thống ghi công ảnh hiện tại đã hỗ trợ đa địa phương. Google Maps được ưu tiên khi bước triển khai bắt đầu, nhưng trước hết cần tọa độ điểm vào đã xác minh và fallback. Tour 3D, bản đồ tổng hợp và lịch trình tự động chưa được quyết định. Phạm vi nghiên cứu nội dung hiện giữ đúng 8 ưu tiên + 2 dự phòng theo báo cáo Giai đoạn 1; số này không tự áp thành ràng buộc kỹ thuật.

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
  ├── data/dalat.js + data/dalat-editorial.js
  ├── [working tree only, uncommitted at audit] data/image-attributions.js
  └── js/diadanh.js ──> tìm entry bằng id, dựng nội dung và liên kết quay lại

dalat-3d.html[?group=<groupId>]
  ├── data/dalat.js + editorial + attribution
  ├── inline JS ──> tạo sections, lọc/sắp thứ tự nhóm, counters, hash/detail links
  └── js/main.js + libs/three.min.js ──> canvas/camera/texture theo vị trí cuộn
```

| Khu vực | Vai trò và căn cứ trong mã | Nhận xét |
|---|---|---|
| Trang chủ | `index.html:18–53`; `data/dalat.js` và `js/dao-viet.js` được nạp ở `index.html:52–53`. `js/dao-viet.js:4–34` đọc `DA_LAT_DETAILS`, `GROUPS`, cập nhật số lượng và dựng ba thẻ chọn cố định theo ID `ga`, `langbiang`, `xuanhuong`. | Cấu trúc trang tĩnh có thể làm mẫu; nội dung/featured points và số lượng hiện thiên về Đà Lạt. |
| Dữ liệu điểm đến | `data/dalat.js:2–288` tạo `window.DA_LAT_DETAILS`; mỗi entry trộn ID, `stop`, `groups`, nội dung, facts, ảnh và credit. `data/dalat.js:291–312` tạo `window.GROUPS`. Các phạm vi này đã xác nhận trên commit sạch. | Có dữ liệu định danh và nội dung, nhưng không phải cấu hình vùng đất riêng biệt; globals dùng tên Đà Lạt ngầm định. |
| Nội dung biên tập | `data/dalat-editorial.js` bổ sung nội dung theo ID của từng điểm; ví dụ các key `tuyenlam`, `vuonhoa`, `nhathotho`, `linhphuoc`, `domainemarie`, `chodem`. | Lớp bổ sung cũng phụ thuộc các ID Đà Lạt; cần tránh copy các ID/field có nghĩa không phù hợp nơi mới. |
| Trang tổng quan | `dalat.html:154–162` kiểm tra data có 15 entries và 4 nhóm; `:163–164` tạo map theo ID; `:183–208` dựng lựa chọn nhóm, số thành viên và danh sách điểm từ `GROUPS`. Không có phép kiểm tra từng ID/count thành viên tại `155–168` như mô tả ban đầu. | Đây là nơi có validation tốt, nhưng expected IDs/counts bị hardcode. Không thể dùng trực tiếp cho số lượng nhóm khác. |
| Trang chi tiết | `diadanh.html:13–15` nạp data/editorial/renderer; `js/diadanh.js:3–19` tìm `entry` theo query `id`; `:104–117` tạo đường quay lại theo `from`, `group`; `:143–151` dựng trang từ entry. Phạm vi `72–85` là phần xử lý nguồn, không phải logic quay lại. | Có thể tái sử dụng ý tưởng template; router hiện không nhận dạng vùng đất nên slug trùng giữa địa phương có thể gây nhập nhằng. |
| Tour 3D | `dalat-3d.html:45+` có các section landmark tĩnh ban đầu; script ở `:365–420` tạo/cập nhật nội dung từ data, lọc nhóm và gán `DA_LAT_TOUR_STOPS` (đặc biệt `:390–410`). `js/main.js:13–33` khai báo 15 slot `ALL_LANDMARKS`, ánh xạ stop số thứ tự; `:278–355` tạo camera stops/anchors. Nội dung báo cáo ban đầu gán nhầm logic động cho dòng 131–173. | Tour gắn mạnh với thứ tự/index, stop `lm-N`, texture và hình ảnh Đà Lạt. Cần chứng minh nhu cầu Vũng Tàu trước khi tái sử dụng. |
| Ghi công ảnh | Tại commit sạch `426c684`, **không có file `data/image-attributions.js`**. Tệp cùng tên chỉ xuất hiện trong working tree chưa commit khi khảo sát ban đầu; vì vậy registry/renderer nêu ở đây là ghi nhận working-tree-only, không phải kiến trúc đã có trong commit. Không dùng nhận định này làm căn cứ kiến trúc đã xác nhận. | Registry tập trung là hướng có giá trị, nhưng cách nối texture và asset vẫn có mapping riêng cho Đà Lạt. |
| CSS/tài nguyên | Các trang dùng CSS riêng (`css/brand.css`, `home.css`, `diadanh.css`, `style.css`); font tải từ Google Fonts; Three.js được lưu local tại `libs/three.min.js`. Không thấy `package.json` và workflow trong `.github` tại commit được rà; README mô tả chạy server tĩnh. | Không thấy backend/API layer để lưu thông tin địa phương hoặc secrets. Deployment và build cần được xác nhận lại khi chọn môi trường chính thức. |

## 2. Các phụ thuộc trực tiếp vào dữ liệu Đà Lạt

1. **Global names và schema:** homepage/detail/tour nạp hoặc đọc `window.DA_LAT_DETAILS` và `window.GROUPS` (`js/dao-viet.js:4–5`, `js/diadanh.js:3–4`, `dalat-3d.html:377–383`). Nạp một data file thứ hai vào cùng global sẽ ghi đè hoặc trộn dữ liệu nếu không có namespace.
2. **Validation Đà Lạt:** `js/dao-viet.js:17–18` yêu cầu đúng 15 điểm/4 nhóm; `dalat.html:156` lặp lại kiểm tra độ dài, còn `:188–200` đọc landmarks của mỗi group; không thấy kiểm tra số lượng cố định từng group. Không có kiểm tra data 15/4 tại `dalat-3d.html:133`; logic trang tour được thực hiện trong script cuối file (`:390–410`). Các điều kiện này không phù hợp Vũng Tàu.
3. **ID và thứ tự tour:** điểm có `stop: 'lm-N'`; `js/main.js:32–34` lấy số sau `lm-` rồi ánh xạ vào mảng texture theo vị trí. Đổi thứ tự hoặc thiếu phần tử có thể đưa texture của nơi này sang thẻ/camera của nơi khác.
4. **Tên nhóm và danh sách điểm:** group IDs hiện là `nature`, `culture`, `urban`, `food` (`data/dalat.js:291–312`). `dalat.html` giả định các group có `landmarks`; detail return logic cũng tìm group trong `window.GROUPS` (`js/diadanh.js:106–109`).
5. **Detail route:** `diadanh.html?id=...` chỉ tìm trong `DA_LAT_DETAILS` (`js/diadanh.js:3–19`); breadcrumb cố định Đà Lạt tại `:143–145`, các return link tại `:104–117`. Cùng slug giữa hai nơi có thể mở nhầm entry.
6. **Editorial:** `data/dalat-editorial.js` ghép theo ID Đà Lạt và giữ section IDs/kinds có quy ước hiện có. Mọi nội dung Vũng Tàu nếu đưa vào đây sẽ tiếp tục làm data layer phụ thuộc hệ hiện tại.
7. **3D:** markup phụ thuộc `.hero`, `.landmark`, `.tips`, `.card`, `#dotsNav` và `data-stop`; `js/main.js:291–321` đo vị trí DOM để làm anchor; animation phụ thuộc số landmarks/texture và đúng thứ tự. Hiện arrays chứa đúng 15 slot (line 14–30), nhưng nội dung ảnh và cảnh nền là asset Đà Lạt.
8. **Ảnh:** nội dung về registry `data/image-attributions.js` ở báo cáo khảo sát ban đầu chỉ phản ánh file working tree chưa commit; file đó không tồn tại trong commit đối chiếu `426c684`. Vì vậy không coi registry là thành phần đã triển khai trên GitHub tại mốc khảo sát. Phần mapping texture/background chuyên biệt cho Đà Lạt được xác nhận riêng trong `js/main.js:13–33`.
9. **Nội dung/SEO:** title, descriptions và các văn bản ở `index.html`, `dalat.html`, `dalat-3d.html` nêu tên Đà Lạt; không có template route theo `destination`.
10. **Không có Google Maps hiện hành:** tìm trong HTML/JS/CSS không thấy Maps SDK, Google Maps URL hay trường lat/lng trong schema. Cũng chưa thấy module làm geocoding.
11. **Chưa có Vũng Tàu:** không thấy trang hoặc data địa danh triển khai cho Vũng Tàu. Tuy nhiên placeholder Vũng Tàu có trong `dao-viet.js:22–31` (`ready: false`, `href: ""`) và homepage có dòng “Đang chuẩn bị” tại `index.html:48`; vì vậy không được nói rằng source hoàn toàn không có chuỗi/định danh Vũng Tàu.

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
- **Google Maps:** là ưu tiên ở giai đoạn triển khai theo bổ sung 12/12/2026; tránh embed/API không cần thiết (API key, billing, tracking). External link từ tọa độ lối vào đã xác minh, accessibility và fallback vẫn cần kiểm tra.
- **Tải và hiệu năng 3D:** `js/main.js` dùng Three.js, texture nhiều file và camera tính theo kích thước DOM. Một tour khác cần asset, thứ tự và kiểm tra mobile riêng; không thể coi hiện trạng Đà Lạt đã chứng minh mọi địa phương phù hợp.
- **Nội dung/nhóm:** danh sách nghiên cứu hiện giữ 8 ưu tiên + 2 dự phòng theo thống nhất sau phản biện; không biến số lượng thành ràng buộc kỹ thuật hoặc quyết định phát hành. Cho phép quan hệ nhóm nhiều-nhiều, unique ID trong toàn danh sách; chưa làm UI nhóm.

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
| Google Maps link từ tọa độ | **Ưu tiên khi triển khai; chưa tích hợp** | Chưa có lat/lng hay Maps integration trong repo. Dùng điểm vào đã xác minh, accessibility và fallback; tránh mặc định embed/API. |
| Danh sách 8+2 và quan hệ nhóm | **Phạm vi nghiên cứu đã thống nhất; chưa khóa phát hành** | Giai đoạn 1 giữ 8 ưu tiên + 2 dự phòng; POI many-to-many, không bắt buộc nhóm chính, unique ID trong toàn danh sách. UI/schema chưa quyết định. |
| Tour 3D Vũng Tàu | **Chưa biết** | Chưa có bằng chứng người dùng cần tour kiểu này cho Vũng Tàu; chưa xác minh khả năng tạo ảnh/texture phù hợp. Không đưa vào MVP mặc định. |
| Bản đồ tổng hợp, itineraries, accounts/chatbot | **Không dùng lại / chưa triển khai** | Không có implementation hiện tại; Product Direction đặt chúng ngoài ưu tiên hoặc chưa triển khai. Không đưa vào proof of concept. |

## 7. Đề xuất thứ tự triển khai (sau khi báo cáo được duyệt)

1. **Duyệt giả thuyết và tiêu chí:** chủ dự án xác nhận người dùng Vũng Tàu cần gì; dùng shortlist 8+2 đã thống nhất làm phạm vi nghiên cứu, vẫn chờ chủ dự án khóa chính thức; không suy ra quyết định về taxonomy/tour.
2. **Nghiên cứu nội dung trước code:** lập candidate ledger cho đúng danh sách 8+2; ghi giá trị, nguồn, tọa độ, ảnh và quyền. Không tự thêm/bớt hoặc coi đó là danh sách phát hành chính thức.
3. **Kiểm tra thông tin thực tế:** kiểm tra địa chỉ/tọa độ, giờ/giá nếu có nguồn đáng tin, thời lượng gợi ý và ngày kiểm tra; field không có căn cứ thì bỏ.
4. **Prototype data-only:** đề xuất file riêng Vũng Tàu với vài entries mẫu có nguồn đầy đủ; review ID, optional fields, group có/không có, ảnh và references trước khi nối vào UI.
5. **Kiểm chứng workflow bằng người dùng:** nhiệm vụ cụ thể (tìm hiểu điểm, xác định vị trí, mở Maps, tìm điểm liên quan); quan sát thao tác, lỗi, tần suất và ảnh hưởng. Không redesign dựa trên cảm giác.
6. **Chọn phần UI nhỏ nhất:** trước hết một trang overview và detail; tái dùng pattern có lý do. Không bật 3D chỉ vì Đà Lạt có 3D.
7. **Ưu tiên Maps:** external link từ lat/lng lối vào đã xác minh; kiểm tra desktop/mobile, keyboard, fallback khi thiếu tọa độ/lỗi network. Chưa mặc định embed/API.
8. **Review quyền ảnh/nội dung và điều hướng:** xác minh không trùng slug, không mất context khi đi/return, không tạo credit sai.
9. **Đánh giá khả năng chuẩn hóa:** chỉ sau khi Vũng Tàu chạy thực tế và có so sánh với Đà Lạt mới đề xuất abstraction/shared component. Giữ scope, test và rollback riêng.

## Các giới hạn khảo sát

- Đây là khảo sát tĩnh từ repository; chưa thực hiện nghiên cứu người dùng, chưa chọn địa danh Vũng Tàu, chưa xác minh nguồn du lịch hoặc tọa độ cụ thể.
- Chưa thử Maps link vì chưa có tọa độ Vũng Tàu được xác minh và repo không có tích hợp hiện hành.
- Chưa chạy browser/performance tests cho tour 3D trong phạm vi báo cáo.
- `.github` không có workflow file trong working tree hiện được khảo sát; `README.md` nhắc GitHub Pages/server tĩnh. Cần kiểm tra cấu hình triển khai thực tế trước khi lập kế hoạch build/deploy.
- Không sửa mã nguồn, không stage/commit/push. Tệp này là báo cáo khảo sát để chủ dự án xem xét.
