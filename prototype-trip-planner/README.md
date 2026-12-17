# Lên kế hoạch chuyến đi · Dạo Việt

Tính năng được phát triển qua các Stage trong `prototype-trip-planner/` và hiện có entry tích hợp tại [`/lap-ke-hoach.html`](../lap-ke-hoach.html). Homepage, trang tổng quan Đà Lạt/Vũng Tàu và các trang chi tiết địa danh dẫn tới công cụ này. Danh mục địa danh và hồ sơ yêu thích dùng chung với website; kế hoạch, ghi chú, ngân sách và chỗ nghỉ vẫn được lưu cục bộ dưới key riêng. Nhập yêu thích vào lịch không sửa hoặc xoá danh sách yêu thích.

## Chạy preview

Từ thư mục gốc của repository, mở một port chưa được dùng (ví dụ 4181):

```sh
python3 -m http.server 4181 --bind 0.0.0.0
```

Mở `/lap-ke-hoach.html` để kiểm tra entry của website; `/prototype-trip-planner/` vẫn có bản preview để QA riêng. Không mở bằng `file://`: trang cần danh mục `data/` và `js/personalization-core.js`. Nếu chạy ở origin khác với website chính (giao thức, hostname hoặc port khác), trình duyệt sẽ cô lập localStorage; khi đó sở thích/yêu thích trên website chính không được đọc chung.

## Tính năng hiện tại: nền tảng Stage 2B + Stage 3/4

### Lịch trình và bản đồ

- Bộ chọn 23 địa danh vẫn là dữ liệu đang có của Dạo Việt. Thẻ điểm giữ tìm kiếm, lọc, yêu thích, cờ bắt buộc/bỏ qua và thao tác thêm/bỏ điểm.
- Có bản đồ Leaflet **1.9.4 được vendored cục bộ** (BSD-2-Clause, `libs/leaflet/`). Nền OSM Standard chỉ khởi tạo sau khi người dùng bấm **Kiểm tra pin** và có pin tham khảo source-backed hợp lệ hoặc access point verified. Attribution OSM hiện trên bản đồ; prototype không gửi `no-cache`, prefetch, tải hàng loạt hoặc lưu tile offline và để trình duyệt tuân theo HTTP cache headers của nhà cung cấp.
- Đã tích hợp tọa độ tham khảo có nguồn cho **23/23 địa danh**: Đà Lạt 15/15, Vũng Tàu 8/8. Trạng thái `source-backed` không phải `verified`; hiện **0/23 `location` verified và 0/23 `accessPoint` verified**. Cầu Đất Farm và khu du lịch Núi Lang Biang lấy theo Thông tư 02/2021/TT-BTNMT, chuyển VN-2000 (EPSG:4756) sang WGS 84 (EPSG:4326) bằng EPSG operation 6960; tọa độ đầu vào, đầu ra và giới hạn phép chuyển được ghi ở [COORDINATE-AUDIT.md](COORDINATE-AUDIT.md) và source records.
- `location.coordinates` source-backed hiển thị trên bản đồ kèm provenance, đồng thời được dùng cho khoảng cách Haversine chim bay, sắp xếp theo độ gần, gợi ý cụm và thứ tự sơ bộ. Các kết quả luôn gắn nhãn tham khảo; không khẳng định quãng đường bộ, thời gian lái xe hoặc lối vào chính xác. `area_reference` là điểm tham khảo của khu rộng, không phải centroid tự suy từ tên. Cầu Đất/Lang Biang giữ `pointType: attraction` theo yêu cầu Stage 2B nhưng chỉ là vị trí tham khảo của khu du lịch, không phải access point. Không dùng geotag làm tọa độ địa danh.
- `accessPoint.coordinates` vẫn giữ chuẩn verified riêng: phải là `entrance`/`public_access`, có nhãn, đủ provenance và kiểm chứng độc lập; không kế thừa từ pin `location`. `coordinateEvidence` cũ không tự động được promote.
- Mỗi ngày có ô chỗ nghỉ/điểm xuất phát do người dùng tự chọn; có thể dùng cùng chỗ nghỉ cho mọi ngày và mở chặng Google Maps tới điểm đầu. Khu tìm kiếm gợi ý dùng nhóm điểm dừng trong bán kính 5 km chim bay hoặc tìm quanh từng điểm; người dùng có thể đổi mốc, mở Google Maps hoặc Booking.com. Đây là truy vấn theo tên điểm tham khảo, không phải khu phố/đường vào đã xác minh; không có listing, giá, đánh giá hay phòng trống trả về prototype.

### Đo chặng và sắp thứ tự

- Chọn A, B và các điểm trung gian thuộc ngày hiện chọn. Thứ tự điểm trung gian theo lịch ngày; đổi thứ tự bằng kéo-thả, nút lên/xuống hoặc phím mũi tên ở tay nắm kéo.
- Tọa độ `source-backed` và `verified` reference tham gia Haversine cho khoảng cách chim bay; danh sách địa danh có thể sắp gần/xa từ điểm mốc, gợi ý cụm trong ngưỡng 5 km và đề xuất thứ tự nearest-neighbour sơ bộ trong cùng vùng. Mọi kết quả đều ghi rõ “tham khảo”.
- Không diễn giải các phép tính đó thành quãng đường bộ, thời gian lái xe hoặc lối vào. Source-backed chưa được xác minh độc lập và vị trí đại diện có thể khác cổng; Google Maps links vẫn dùng tên điểm thay vì pin source-backed, không nhận route result. Đường đứt trên bản đồ chỉ là đường chim bay; không có traffic, giờ mở cửa hay thời gian.
- Không có định tuyến đường bộ trong preview. Quãng đường đường bộ chỉ dùng cho ước tính nhiên liệu khi người dùng tự nhập số đã xác nhận. Không có tổng thời gian chuyến đi nếu chưa có dữ liệu tuyến đủ căn cứ.

### Ngân sách và nguồn giá

- Stage 3 itemizes đi lại (không nhiên liệu), nhiên liệu, phí đường/gửi xe, lưu trú, vé, dịch vụ/hoạt động, ăn uống, dự phòng và khoản khác. Mỗi dòng chọn **cả nhóm** hoặc **mỗi người**; giá trị trống vẫn là chưa biết, không tính bằng 0. Tổng nhóm, bình quân/người, mức còn lại/vượt và danh sách thiếu đều rõ ràng; còn thiếu thì tổng và phần còn ngân sách được ghi là tạm tính.
- Lưu trú có phép tính tuỳ chọn `số phòng × số đêm × giá/phòng/đêm`. Số đêm gợi ý bằng số ngày trừ một, có thể sửa; giá để trống đến khi người dùng kiểm tra. Chỉ khi bấm nút, kết quả mới được ghi vào tổng lưu trú cho cả nhóm.
- Bạch Dinh là ticket policy có nguồn cấu trúc duy nhất: **30.000 đồng/người/lượt, hiệu lực 01/10/2026** theo Nghị quyết 29/2026/NQ-HĐND, Điều 2.2; kiểm tra nguồn ngày 16/12/2026. Giá xuất hiện khi thêm Bạch Dinh vào lịch; người dùng bấm **Dùng giá vé chuẩn** để ghi đơn giá/người vào dòng vé. Không cộng ngầm.
- Thác Datanla có **ước tính opt-in riêng** từ giá hiện hiển thị trên trang Dalattourist: admission Thác 1; coaster Thác 1 một chiều/khứ hồi (admission cộng riêng vì vé xe chưa gồm); coaster Thác 3 khứ hồi (gói đã gồm admission). Trang không nêu ngày hiệu lực, nên đây không phải `source_checked`/giá đảm bảo tại quầy. Chọn sản phẩm, nhập riêng số người lớn/trẻ em và xác nhận tránh lặp trước khi ghi dự toán. Xem [COST-SOURCES.md](COST-SOURCES.md).
- Ticket policy Bạch Dinh nêu đơn vị/lượt, ngày hiệu lực, miễn/giảm, khoản chưa gồm và nguồn; dự tính theo mức chuẩn, **chưa xác nhận tại quầy**. Điều kiện Datanla, ngày đối chiếu và các mức bị loại cũng được ghi tại [COST-SOURCES.md](COST-SOURCES.md).
- Nhiên liệu được tính bằng `km đường bộ người dùng nhập × L/100 km ÷ 100 × đồng/L`, chỉ dựa trên khoảng cách đã xem trong Google Maps, mức tiêu hao và giá/L do người dùng nhập. Nhiên liệu được ghi riêng, không thay khoản đi lại. Không dùng đường chim bay; phí đường/gửi xe là dòng riêng.

## Stage 3 — lưu trú, hướng dẫn du lịch và ngân sách

- **Khu lưu trú gợi ý:** lịch ngày được nhóm theo vị trí tham khảo source-backed trong ngưỡng 5 km đường thẳng; panel nêu nhóm điểm, lý do chọn mốc và điểm ngoài cụm. Có thể chọn một điểm/cụm khác và mở Maps hoặc Booking.com. Đây chỉ là khu vực truy vấn theo tên, không phải định tuyến hay xác nhận khu phố/hotel.
- **Chỗ nghỉ tự chọn:** nhập tên/địa chỉ do bạn tự xác nhận cho ngày đó, mở chỉ đường tới điểm đầu; có nút dùng cùng chỗ nghỉ cho mọi ngày. Tên chỗ nghỉ chỉ gửi tới Google Maps khi bấm mở chặng.
- **Hướng dẫn từng điểm:** mỗi địa danh trong lịch có thời lượng tham quan tại điểm và thời điểm gợi ý, đều ghi là ước tính Dạo Việt. Chi tiết mở rộng tách gợi ý biên tập khỏi ghi chú nguồn của catalog, kèm link nguồn khi có. Nội dung nhắc kiểm tra thời tiết, giờ mở cửa, đường/lối tiếp cận, trang phục/địa hình, an toàn và khoản dịch vụ; giá/giờ cũ không được hiểu là đang áp dụng.
- **Nhịp ngày:** tổng thời lượng tại điểm không gồm di chuyển, ăn, nghỉ hoặc xếp hàng. Cảnh báo heuristic xuất hiện khi ngày có từ 4 điểm/ước tính dài hoặc có chặng giữa các pin tham khảo trên 15 km chim bay; không đưa ra drive distance/time. Có thể xếp điểm lại hoặc bỏ bớt.
- **Fixture handoff:** [Đà Lạt 3 ngày/2 đêm và Vũng Tàu 2 ngày/1 đêm](fixtures/stage3-itineraries.json). Chi tiết lời khuyên, kiểm thử, giới hạn và dữ liệu còn thiếu: [STAGE3-HANDOFF.md](STAGE3-HANDOFF.md).

## Stage 4 — gợi ý có thể sửa, không bắt buộc dùng

- **Bắt đầu gọn:** vùng đến, điểm xuất phát (tuỳ chọn), số người, số ngày, phương tiện và ngân sách nằm ngay trong phần đầu. Tên chuyến/ngày bắt đầu nằm trong mục mở rộng; sở thích và nhịp đi có thể mở riêng. Chi tiết từng khoản/nghiệp vụ ngân sách và công cụ tuyến cũng được thu gọn. Chế độ mặc định là **tự xếp**; gợi ý chỉ chạy khi người dùng bấm.
- **Tạo nháp từng ngày:** ưu tiên sở thích, yêu thích đã lưu, bắt buộc/bỏ qua, nhịp (2/3/4 điểm gợi ý cho thong thả/cân bằng/nhiều trải nghiệm), thời lượng tại điểm, mức trần và proximity giữa pin tham khảo. Gợi ý không thêm thời gian/đường bộ, không gọi geocoder/routing. Đi bộ/xe đạp chỉ làm pin gần có trọng số tie-break cao hơn; không suy ra ETA.
- **Giữ quyền chỉnh sửa:** điểm tự chọn và điểm đã khoá giữ nguyên khi làm mới; điểm gợi ý chưa khoá có thể được thay. Có nút làm mới từng ngày, khoá/mở khoá điểm gợi ý, thay đúng một địa danh bằng lựa chọn cùng vùng, thêm/bỏ/xếp lại/ghi chú toàn lịch, hoặc chuyển sang tự xếp. Must-visit không bị bỏ im lặng; ngày vượt nhịp/thiếu thời lượng có cảnh báo.
- **Gợi ý lưu trú theo ngày:** sau khi có nháp, panel dùng chính các điểm dừng của ngày đang chọn để đưa ra cụm tìm kiếm theo pin source-backed trong bán kính 5 km đường thẳng. Đổi ngày để xem cụm khác; đây chỉ là search heuristic, không phải khu phố/đường bộ đã xác nhận.
- **Ngân sách:** mức trần có thể để trống. Gợi ý chỉ dùng giá vé đủ điều kiện hiện có và giá Dalattourist mà người dùng chọn rõ trong bộ ước tính; nó không hứa lịch nằm trong mức trần. Phần thiếu/khách chưa phân hạng luôn được ghi là chưa rõ.
- **Dalattourist:** hai trang [chọn vé](https://dalattourist.com.vn/dat-ve/buoc1) và [Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla) được đối chiếu trực tiếp ngày 16/12/2026. Bộ ước tính tách vé tham quan Thác 1, xe trượt Thác 1 một chiều/khứ hồi (dịch vụ cộng vé tham quan vì vé xe không gồm admission) và xe trượt Thác 3 (giá gói đã gồm admission). Cần tự nhập người lớn/trẻ em; không suy hạng trẻ em từ party size. Giá hiển thị không có ngày hiệu lực, chưa xác nhận tại quầy, và nút cộng riêng có xác nhận tránh trùng với dòng tự nhập. Xem [ma trận nguồn](COST-SOURCES.md) và [STAGE4-HANDOFF.md](STAGE4-HANDOFF.md).


## Stage 5 — tích hợp vào website Dạo Việt

- Entry công khai là `lap-ke-hoach.html`, được sinh từ `prototype-trip-planner/index.html` khi chạy `node scripts/build-destinations.cjs`; entry này và 23 URL chi tiết được giữ trong `sitemap.xml`. `/prototype-trip-planner/` còn để QA riêng. `libs/leaflet/` là bản Leaflet cục bộ dùng trên route công khai; không tải thư viện bản đồ từ CDN.
- Homepage, hero tổng quan Đà Lạt/Vũng Tàu, 23 trang chi tiết tĩnh và hai trang chi tiết động có đường dẫn tới công cụ. CTA tại trang chi tiết gửi `?add=<region>:<id>`; planner chỉ nhận ID có trong catalog, bỏ query một lần khỏi thanh địa chỉ, tránh thêm trùng và báo rõ nếu liên kết không hợp lệ.
- Nếu kế hoạch đang có điểm ở vùng khác, thao tác handoff giữ các điểm hiện tại, thêm điểm mới và chuyển lựa chọn vùng sang cả hai; cảnh báo chặng liên tỉnh vẫn được hiển thị. Link chi tiết mở từ danh sách planner được dựng theo `dv-site-root`, để cả route root và preview cùng trỏ về website.
- Khối sở thích/nhịp đi, dự toán, kế hoạch đã lưu và riêng tư nằm trong rail nâng cao; phần bắt đầu và địa danh giữ ưu tiên. Panel lưu trú ở sau danh sách điểm dừng; công cụ tuyến nằm sau nội dung ngày đang chọn. Ở mobile các khu vực xếp thành một cột và vẫn giữ thứ tự đọc.
- Mục **Yêu thích đã lưu** có thể nhập những điểm phù hợp vùng vào ngày đang chọn. Địa danh đã có trong lịch hoặc đang đánh dấu “Bỏ qua” không bị thêm lần nữa; thao tác này không sửa hồ sơ yêu thích dùng chung.
- `_config.yml` giữ route root và các script/CSS cần thiết, đồng thời loại bản index QA, fixture, ảnh QA và handoff nội bộ khỏi output GitHub Pages.

## Dùng thử nhanh

1. Chọn vùng, ngày/số ngày, số người và phương tiện. Điểm xuất phát ban đầu, chỗ nghỉ trong ngày, sở thích, nhiên liệu và chi phí đều là tuỳ chọn; không cần điền hết để bắt đầu.
2. Khi trang kế hoạch và Dạo Việt chạy cùng origin, sở thích đã lưu có thể nạp vào form riêng của chuyến đi. Sở thích chỉnh trong kế hoạch không ghi ngược vào hồ sơ chung.
3. Lọc/tìm địa danh, thêm vào ngày đang chọn. Xếp lịch thủ công; chọn A/B/điểm trung gian hoặc mở Maps ngoài nếu muốn kiểm tra tuyến.
4. Nhập các dòng ngân sách theo nhóm/người; dùng phép tính phòng hoặc nhiên liệu khi có số liệu đã kiểm tra. Giá Bạch Dinh được chép rõ ràng theo nút; nếu muốn dự trù Datanla, mở chi tiết ngân sách, chọn đúng sản phẩm và hạng khách rồi xác nhận tránh trùng khoản.
5. Lưu cục bộ, mở lại, chia sẻ tóm tắt, in toàn bộ ngày hoặc tải JSON. Tóm tắt không chứa chỗ nghỉ, nhiên liệu, điểm xuất phát, ngân sách hay sở thích; tên/ghi chú do người dùng nhập vẫn có thể để lộ thông tin riêng. JSON tải xuống có thể chứa toàn bộ kế hoạch và trường riêng tư.

## Dịch vụ ngoài và việc chủ dự án cần quyết định

| Phần | Đang hoạt động ở preview | Cần chủ dự án thiết lập trước khi đưa lên website chính |
| --- | --- | --- |
| Leaflet | Library chạy cục bộ, không cần tài khoản/key | Chưa cần cho prototype; quyết định chính sách CSP/bản quyền cho site phát hành. |
| Nền bản đồ | OSM Standard opt-in, chỉ khi có tọa độ tham khảo source-backed có provenance hoặc pin verified; tile công cộng best-effort, không SLA | Đánh giá lưu lượng/điều khoản; lưu lượng lớn hoặc thương mại trọng yếu cần nhà cung cấp tile có quyền hạn/SLA phù hợp hoặc tự host. OSM tile server không phải hạ tầng miễn phí production. |
| Tuyến đường | Tính đường chim bay có điều kiện; Google Maps link ngoài khi người dùng bấm | Để nhận đường bộ trong app cần chọn nhà cung cấp, backend/proxy, quota, attribution và kiểm tra terms. openrouteservice hiện cần API key; quota Standard tra được là Directions 2.000/ngày, 40/phút và kết quả chịu license/attribution. Nếu dùng, key phải nằm ở server secret, không commit/đưa vào client. Google Routes yêu cầu Google Cloud project, billing/quota và cũng cần bảo vệ key. Chưa chọn/tích hợp nhà cung cấp. |
| Lưu trú | Maps tìm theo tên điểm/cụm tham khảo trong ngày; Booking.com theo điểm neo; chỗ nghỉ tự nhập có thể mở chặng theo từng ngày hoặc sao chép cho cả chuyến | Không có API/listing/giá/phòng trống. Booking Demand API yêu cầu Managed Affiliate Partner, hợp đồng/quyền Partner Centre, API key và Affiliate ID; nếu cân nhắc sau này cần chủ dự án quyết định, duyệt tư cách và backend bảo vệ thông tin. |
| Giá hiện hành | Bạch Dinh có giá source-checked, hiệu lực 01/10/2026; Datanla có bộ giá hiển thị trực tiếp 16/12/2026 nhưng trang không nêu ngày hiệu lực; không có giá phòng/phí gửi xe xác nhận | Datanla chỉ là ước tính do người dùng chọn, không phải giá tại quầy. Chủ dữ liệu cần xác nhận hiệu lực/điều kiện với đơn vị vận hành trước khi công bố như giá đang áp dụng. |

Tài liệu quota và điều khoản nhà cung cấp có thể đổi; đọc `RESEARCH.md` và kiểm tra lại trước khi tích hợp. Không tự mở billing/tài khoản trả phí, không đặt API key vào GitHub. Prototype không gọi geolocation, routing API, geocoder, thời tiết hay hotel API. Người dùng chủ động mở link ngoài sẽ gửi truy vấn/tên điểm đến tới dịch vụ tương ứng.

## Quyền riêng tư / lưu trữ

- Key kế hoạch riêng: `dao-viet.trip-planner.v1`; key hồ sơ chung: `dao-viet.personalization.v1`. Không backend, tài khoản hoặc đồng bộ cloud; dữ liệu localStorage không được mã hoá.
- Google Maps/Booking/OSM không được gọi trên page load. Bấm link ngoài sẽ gửi truy vấn theo link tới nhà cung cấp. Tải map khi có pin sẽ gửi yêu cầu tile đến tile.openstreetmap.org; nhà cung cấp tile có thể nhận IP/Referer.
- Khi lưu trên cùng trình duyệt, người dùng khác trong cùng hồ sơ có thể xem. Xoá dữ liệu site có thể làm mất kế hoạch. JSON tải xuống nên được giữ như tệp riêng tư.
- Nếu localStorage bị chặn, prototype báo kế hoạch chỉ giữ tạm trong phiên.

## Kiểm thử

- Baseline Stage 2 trước khi tách `location`/`accessPoint` ghi nhận **47/47 hồi quy, 43/43 kiểm tra Chromium bổ sung và viewport 320–1920 px**; đó là kết quả lịch sử, không thay browser QA của Stage 4.
- `node scripts/check-trip-planner-coordinates.cjs` xác nhận 23/23 pin source-backed, không access point verified, Cầu Đất/Lang Biang `pointType: attraction`, EPSG:6960 và các heuristic chim bay. `node scripts/check-trip-planner-stage3.cjs` kiểm tra 23 hướng dẫn, hai fixture, phép tính chi phí/unknown-state, phòng × đêm, nhiên liệu road-distance-only, cluster và cảnh báo. `node scripts/check-trip-planner-stage4.cjs` kiểm tra gợi ý/pace, must/skip/favorites, giữ stop, alternative, giá Datanla và no-double-count rules. `node scripts/check-trip-planner-integration.cjs` kiểm tra entry root, tài nguyên cục bộ, handoff link, 23 trang chi tiết, sitemap và cấu hình Pages. `node scripts/check-vung-tau-data.js` vẫn kiểm tra schema/nguồn/accessPoint.
- Smoke test DOM/sự kiện bằng jsdom 26.1.0 cài tạm ngoài repo đã chạy Stage 3 fixtures và Stage 4 UI: gợi ý lịch, đổi/chốt điểm, làm mới ngày, giá Thác 1 + xe trượt tách dòng, combo Thác 3 không lặp vé vào cổng, guest chưa phân hạng, thêm/cập nhật/bỏ ước tính. Đây **không phải visual QA**; không commit jsdom.
- **Nghiệm thu cuối trên Chromium thực:** desktop 1440×1000 và mobile touch emulation 390×844. Hai lượt full-flow kiểm tra gợi ý, khoá/làm mới/thay điểm, lưu trú, A–B/waypoint, map/popup, ngân sách Datanla + lưu trú + nhiên liệu, save/reload; riêng manual mode, title editing trên mobile, reorder/note và xoá bản lưu cũng đã kiểm tra. Không có JS errors hoặc request lỗi ngoài 4 OSM tile mỗi viewport; warning tile đã hiện đúng. Ảnh đầy đủ theo từng bước và giới hạn xem [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md).
- Responsive Playwright tại 320–1920 px không thấy tràn ngang; viewport/focus cũng được rà trong browser. Tương tác kéo-thả/keyboard handle, screen reader, thiết bị thật, Safari/Firefox và khảo sát thực địa chưa được nghiệm thu.
- Stage 5 browser QA dùng static server port 4188: entry `/lap-ke-hoach.html` và preview `/prototype-trip-planner/` đều tải 23 địa danh; viewport 1440, 1020, 720, 390 và 320 px không tràn ngang. Kiểm tra handoff Đà Lạt/Vũng Tàu, URL hỏng, trùng điểm, chặng hai vùng, dynamic/static detail links và nhập yêu thích mà không sửa hồ sơ chung; không có JS page error hoặc local asset request lỗi. Xem [STAGE5-ACCEPTANCE.md](STAGE5-ACCEPTANCE.md) và ảnh viewport/full-page trong `qa/stage5-*.png`. Browser chỉ là smoke/visual QA cho Stage 5, không thay toàn bộ nghiệm thu Stage 1–4; Playwright/Chromium vẫn cài ngoài repo.

Không kiểm thử email thật, booking/affiliate account, billing, API tuyến đường ngoài đời, vận hành tile provider hoặc xác minh thực địa. Google Maps/Booking chỉ được kiểm tra URL sinh ra; navigation thật không xác nhận được trong sandbox.

Đọc quyết định kỹ thuật, quota, điều khoản và nguồn tham khảo tại [RESEARCH.md](RESEARCH.md).
