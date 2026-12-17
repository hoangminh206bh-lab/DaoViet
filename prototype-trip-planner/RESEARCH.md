# Đánh giá trải nghiệm và nghiên cứu hướng lập kế hoạch

**Ngày kiểm tra nguồn:** 16/12/2026 (UTC)
**Phạm vi:** trang Dạo Việt đã phát hành, dữ liệu 23 điểm trong repo, phương án bản đồ/định tuyến và tìm chỗ nghỉ. Đây là nghiên cứu sản phẩm/kỹ thuật ban đầu, không phải tư vấn pháp lý, xác minh thực địa hay báo giá nhà cung cấp.

## Kết luận ngắn

Dạo Việt hiện giúp người lần đầu **khám phá địa danh tốt hơn là tự hoàn tất việc chuẩn bị chuyến đi**. Trang chủ nêu rõ 23 địa danh ở hai vùng; có bộ lọc/gợi ý theo sở thích, yêu thích, trang chi tiết có nguồn tham khảo, trải nghiệm 3D và một số gợi ý ghép điểm. Nhưng phần “gợi ý chuyến đi” là ví dụ biên tập sẵn, chưa phải lịch cá nhân theo ngày, xuất phát, số người, phương tiện và ngân sách.

Vì vậy, công cụ riêng để tự xếp lịch có giá trị cao, nhất là với khách ít kinh nghiệm và muốn kiểm soát chi tiêu. **Không nên biến homepage thành form dài hay thay thế màn khám phá.** Nên giữ phần khám phá như hiện tại, thêm lối vào công cụ rõ ràng sau khi chủ dự án duyệt prototype.

Prototype riêng tại `prototype-trip-planner/` đọc dữ liệu 15 điểm Đà Lạt + 8 điểm Vũng Tàu; kế hoạch lưu ở key mới, còn yêu thích dùng chung vẫn ở key hiện có. Stage 2 thêm Leaflet, link tìm nơi nghỉ, A/B/điểm qua và gợi ý thứ tự; Stage 3 thêm hướng dẫn từng điểm, lịch sử dụng được và ngân sách chia nhóm/người; Stage 4 thêm gợi ý từng ngày opt-in, giữ/thay điểm và bộ ước tính Dalattourist có caveat. Bạch Dinh vẫn là ticket policy duy nhất có `source_checked`/ngày hiệu lực; Datanla chỉ là estimator opt-in theo giá trang không công bố hiệu lực. Chốt tọa độ Stage 2B ngày 16/12/2026: **23/23 `location.coordinates` ở trạng thái `source-backed`** (Đà Lạt 15, Vũng Tàu 8); `0/23` là `verified` và `0/23` có `accessPoint` verified. Cầu Đất Farm và khu du lịch Núi Lang Biang lấy từ Thông tư 02/2021/TT-BTNMT (PDF tr. 25, 116), chuyển từ VN-2000 (EPSG:4756) sang WGS 84 (EPSG:4326) bằng operation EPSG:6960. Ma trận, tọa độ đầu vào/đầu ra, nguồn và giới hạn từng điểm ở [COORDINATE-AUDIT.md](COORDINATE-AUDIT.md). Source-backed dùng cho khoảng cách chim bay, sắp gần, cụm và thứ tự sơ bộ có nhãn tham khảo; không khẳng định đường bộ, thời gian lái xe, lối vào hoặc chỉ đường chính xác. Giá phòng và tình trạng phòng vẫn không trả về app.

## Ma trận tọa độ Stage 2B (16/12/2026)

Ma trận gồm đủ 23 địa danh và ghi riêng ứng viên `location` với `accessPoint`, loại đối tượng, nguồn, mức độc lập, lệch tọa độ, ngày kiểm tra và lý do. Kết quả hiện hành là **23/23 `location` source-backed, 0/23 `location` verified và 0/23 `accessPoint` verified**. Với `area_reference`, dùng điểm đại diện từ hình học/nguồn của chính khu vực; không yêu cầu các tọa độ nguồn khác nhau trùng tuyệt đối. Apple marker, OSM polygon center, Mapcarta/Wikimedia phái sinh và geotag vẫn phải phân biệt đúng đối tượng: pin Commons camera không phải pin địa danh. Cầu Đất Farm và Núi Lang Biang giữ `pointType: attraction` theo yêu cầu chấp nhận Stage 2B nhưng vẫn biểu diễn vị trí tham khảo khu du lịch theo tọa độ Thông tư 02/2021/TT-BTNMT, không phải cổng hay access point.

`source-backed` cho phép hiển thị vị trí tham khảo có nguồn rõ ràng, chưa tuyên bố độc lập/verified; nó cũng có thể tham gia khoảng cách Haversine chim bay, xếp theo gần, gợi ý cụm và thứ tự sơ bộ, luôn gắn nhãn tham khảo. Không dùng kết quả để khẳng định quãng đường bộ, thời gian lái xe, lối vào hoặc chỉ đường chính xác. `location.coordinates` nhận `attraction` hoặc `area_reference`; `accessPoint.coordinates` chỉ nhận `entrance`/`public_access` có nhãn và vẫn giữ chuẩn kiểm chứng độc lập. Không tự biến tọa độ lối vào đặt dưới `location` thành access point. Nguồn, phép chuyển hệ (nếu có) và giới hạn được lưu cùng coordinate record.

## Stage 3 và Stage 4 trong prototype độc lập (16/12/2026)

- **Lưu trú:** gợi ý truy vấn theo cụm điểm dừng trong bán kính 5 km đường chim bay hoặc theo một điểm neo đã chọn; nêu nhóm/điểm ngoài cụm và giới hạn. Người dùng tự chọn tên/địa chỉ nơi ở, dùng Maps cho từng ngày hoặc sao chép làm điểm đầu mọi ngày. Maps/Booking.com chỉ nhận query theo tên khi người dùng bấm; không có inventory, giá, availability, đánh giá, ngày/khách tự điền hoặc booking API.
- **Hướng dẫn:** 23/23 điểm có thời lượng tham quan tại điểm và khung giờ gợi ý dưới nhãn **ước tính Dạo Việt**; chi tiết biên tập và ghi chú nguồn được tách riêng, có links khi catalog cung cấp. Đây không phải giờ mở cửa hoặc thời gian di chuyển. Cảnh báo ngày dùng ngưỡng heuristic; các pin source-backed chỉ tính đường chim bay, không suy ra drive time. Cần chủ dự án/biên tập viên xác minh các ghi chú trước khi xuất bản như tư vấn chính thức.
- **Ngân sách:** tách đi lại không nhiên liệu, nhiên liệu, phí đường/gửi xe, lưu trú, vé, dịch vụ/hoạt động, ăn uống, dự phòng và khoản khác; mỗi giá nhập chọn cả nhóm hoặc/người. Lưu trú có máy tính số phòng × số đêm × giá/phòng/đêm. Nhiên liệu chỉ lấy đường bộ người dùng kiểm tra trên Google Maps, không lấy Haversine.
- **Nguồn giá:** Bạch Dinh 30.000đ/người/lượt (hiệu lực 01/10/2026, source checked 16/12/2026, chưa venue-confirmed) tiếp tục là ticket policy cấu trúc. Riêng Datanla, hai trang Dalattourist được mở trực tiếp 16/12/2026; giá Thác 1, các lựa chọn xe trượt và inclusion của Thác 3 được dùng trong bộ ước tính opt-in, nhưng **không có ngày hiệu lực công bố** nên không gắn nhãn giá bảo đảm/source_checked và không tự cộng khi chỉ thêm địa danh. Xem [COST-SOURCES.md](COST-SOURCES.md).
- **Stage 4 UX/gợi ý:** start flow gọn và mặc định tự xếp; nút gợi ý dùng 23 điểm, sở thích/yêu thích, must/skip, pace, thời lượng, giá đủ điều kiện/đã chọn và pin gần làm heuristic. Điểm tự chọn/đã khoá giữ nguyên; có làm mới từng ngày, thay một điểm và tiếp tục sửa toàn lịch. Không có road route/ETA; nhóm lưu trú theo ngày chỉ là search heuristic.
- **Handoff/test:** fixtures [Đà Lạt 3 ngày/2 đêm và Vũng Tàu 2 ngày/1 đêm](fixtures/stage3-itineraries.json); checkers `scripts/check-trip-planner-stage3.cjs` và `scripts/check-trip-planner-stage4.cjs`; handoff [`STAGE4-HANDOFF.md`](STAGE4-HANDOFF.md). JSDOM runtime smoke và browser QA Chromium desktop/mobile đã chạy; kết quả, ảnh và giới hạn còn lại ở [`FINAL-ACCEPTANCE.md`](FINAL-ACCEPTANCE.md).

## Sáu câu hỏi từ góc nhìn khách lần đầu, ngân sách hạn chế

### 1. Có tự chuẩn bị được chuyến đi chỉ với Dạo Việt không?

**Có thể chọn điểm và hình dung nơi muốn đến; chưa đủ để hoàn tất một chuyến đi có thể khởi hành với ngân sách dự kiến.** Người mới có thể xem 23 địa danh, lọc vùng/nhóm, đọc chuyện và lưu yêu thích. Homepage còn có một số gợi ý ghép điểm, ví dụ dạo trung tâm Đà Lạt hay Bạch Dinh – Bãi Trước. Phần này giúp bắt đầu, nhưng không hỏi ngày đi, điểm xuất phát, số người, ngân sách, phương tiện hoặc nhịp đi; không sinh lịch riêng, tổng chi phí hay phương án di chuyển. [Trang chủ Dạo Việt](https://hoangminh206bh-lab.github.io/DaoViet/) · [Đà Lạt](https://hoangminh206bh-lab.github.io/DaoViet/dalat.html) · [Vũng Tàu](https://hoangminh206bh-lab.github.io/DaoViet/vung-tau.html)

### 2. Người mới còn thiếu dữ liệu nào?

| Nhu cầu khi lập kế hoạch | Tình trạng hiện tại / lý do quan trọng với người đi tiết kiệm |
| --- | --- |
| Ngày, số đêm, nhóm đi, điểm xuất phát, phương tiện, nhịp đi | Chưa có dữ liệu chuyến đi để tính sức chứa/nhịp hoạt động; đây là đầu vào, không nên tự suy ra. |
| Thứ tự điểm theo từng ngày và thời gian di chuyển | Có gợi ý biên tập, chưa có lịch sửa được hoặc thời gian giữa điểm. Điểm gần nhau trên danh sách không có nghĩa là đi được liên tiếp. |
| Pin/lối vào đáng tin cậy | 23/23 vị trí tham khảo đã tích hợp ở trạng thái `source-backed`; không khẳng định verified. `accessPoint` vẫn 0/23 verified, không dùng vị trí công trình/khu du lịch/đỉnh núi thay cổng. Xem [ma trận và source records](COORDINATE-AUDIT.md). |
| Chi phí toàn chuyến | Một vài trang chi tiết có thông tin theo nguồn và thời điểm; ví dụ Bạch Dinh nêu vé 30.000đ áp dụng từ 01/10/2026, nhưng giờ tham quan trên nguồn lại chưa thống nhất. Thông tin tại một điểm không thay cho tổng vé, di chuyển, ăn ở hay phí phát sinh của chuyến cụ thể. [Bạch Dinh](https://hoangminh206bh-lab.github.io/DaoViet/vung-tau-diem-den.html?id=bach-dinh) |
| Lưu trú | Chưa có tìm phòng, giá theo ngày/số khách, thuế/phụ phí, điều kiện huỷ hoặc tình trạng còn phòng. Các khoản này cần nguồn cập nhật và ngữ cảnh đặt. |
| Điều kiện thực tế | Giờ mở cửa, lối vào, lịch sự kiện, thời tiết/an toàn, quy định địa điểm có thể thay đổi; cần ghi ngày kiểm tra và chỉ dẫn người dùng xác nhận lại, không khẳng định như dữ liệu tĩnh vĩnh viễn. |
| Lựa chọn tiết kiệm | Cần nhìn thấy khoản chưa biết để người đi hỏi/kiểm tra; không được coi mục chưa có giá là “miễn phí”. |

### 3. Khi nào khách phải rời website?

- Dạo Việt giữ khách trong các trang vùng, chi tiết, khám phá 3D và các gợi ý nội bộ. Trên trang chi tiết Vũng Tàu, **“Tìm trên Google Maps”** mở Google Maps bằng truy vấn tên địa danh; đó là tìm kiếm theo tên, không phải pin lối vào đã được Dạo Việt xác minh. [Chi tiết Bạch Dinh](https://hoangminh206bh-lab.github.io/DaoViet/vung-tau-diem-den.html?id=bach-dinh)
- Khách phải tự mở dịch vụ ngoài để xem đường/điều hướng, tìm giá phòng và đặt chỗ. Không tìm thấy tích hợp giá/tình trạng phòng trong luồng Dạo Việt đã kiểm tra.
- Vì vậy prototype giữ trải nghiệm khám phá trong website, nhưng chỉ mở Google Maps hoặc Booking.com khi khách chủ động bấm. Không nhúng kết quả khách sạn, không tạo trang đặt phòng giả, không thêm quảng cáo/affiliate mặc định.

### 4. Tính năng hiện có có giúp ích gì không?

**Có — nên giữ và làm chúng trở thành đầu vào, không thay thế chúng.** 23 địa danh, nhóm trải nghiệm, ảnh/nguồn, nội dung chuẩn bị, trang chi tiết và 3D giúp người mới sàng lọc nơi muốn đến. Sở thích/yêu thích là tài sản cá nhân hóa: homepage đọc và ghi cục bộ `dao-viet.personalization.v1` qua `js/personalization-core.js` và `js/favorites.js`. Tuy nhiên đó chưa phải công cụ theo dõi ngày, thứ tự, chi phí hay lưu bản kế hoạch.

### 5. Nên khai thác sở thích và yêu thích thế nào?

- Nạp sở thích và yêu thích hiện có thành bộ lọc/điểm gợi ý; cho thêm một yêu thích vào ngày đang chọn chỉ với một thao tác.
- Không xóa lịch sử sở thích hoặc yêu thích khi tạo/xóa một hành trình. Prototype cập nhật riêng phần `favorites` nếu người dùng bấm nút tim; các thuộc tính khác và yêu thích ngoài danh mục vẫn được giữ.
- Kế hoạch dùng key mới `dao-viet.trip-planner.v1`; sở thích thay đổi trong kế hoạch không ghi ngược vào hồ sơ sở thích của trang chủ. Người dùng có thể nạp lại sở thích đã lưu theo yêu cầu.
- Người đi có thể đánh dấu **Bắt buộc** hoặc **Bỏ qua** trên từng địa danh; hai trạng thái loại trừ nhau. Không tự đưa một điểm “khớp sở thích” vào lịch.

### 6. Tính năng này có cần thiết không?

**Có giá trị cao, nhưng ở dạng công cụ riêng và triển khai theo pha.** Nhu cầu rõ vì giữa “thấy một nơi hay” và “biết ngày nào đi, đi từ đâu, tốn khoảng bao nhiêu” còn một khoảng trống. Tuy nhiên, một API bản đồ hoặc danh sách khách sạn thiếu nguồn/độ chính xác có thể làm người mới tin vào tuyến, thời gian hoặc giá sai — điều tệ hơn không có con số.

Đề xuất: duyệt prototype thủ công trước; đánh giá khả năng tự tạo một lịch hữu dụng trong vài phút; chỉ sau đó mới quyết định API. Không đổi bố cục homepage, không đăng ký dịch vụ trả phí, không merge vào `main` trước khi chủ dự án duyệt.

## Giá vé đã đối chiếu và schema Stage 2

Trong dữ liệu hiện có, chỉ Bạch Dinh có ticket policy dạng cấu trúc: **30.000 đồng/người/lượt** theo Nghị quyết 29/2026/NQ-HĐND, Điều 2.2; có hiệu lực từ 01/10/2026 theo Điều 6.1; ngày đối chiếu nguồn 16/12/2026. Nghị quyết Điều 3.1 miễn một số nhóm (trẻ em; học sinh/sinh viên; người khuyết tật đặc biệt nặng; hộ nghèo/cận nghèo); Điều 3.2 giảm 50% cho nhóm đủ điều kiện (gồm người có công, người cao tuổi và người khuyết tật). Người dùng cần kiểm tra giấy tờ áp dụng tại quầy. Mức vé không gồm gửi xe. Đã đối chiếu văn bản, **chưa xác nhận tại quầy**.

### Datanla — giá trang chính thức, chỉ dùng trong ước tính opt-in

Đã mở trực tiếp [trang chọn vé Dalattourist](https://dalattourist.com.vn/dat-ve/buoc1) và [trang Khu du lịch Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla) ngày 16/12/2026. Trang hiển thị admission Thác 1 80.000/50.000đ người lớn/trẻ em; xe trượt Thác 1 một chiều 110.000/80.000đ và khứ hồi 130.000/90.000đ **chưa gồm vé tham quan**; xe trượt Thác 3 khứ hồi 250.000/150.000đ **đã gồm vé tham quan**. Bộ tính chỉ dùng bốn lựa chọn này và cộng đúng cấu phần; không cộng admission lần hai với gói Thác 3.

Không thấy ngày hiệu lực, thời gian hết hạn hoặc xác nhận tại quầy trên hai trang. Vì vậy Datanla **không được chuyển thành ticket policy source_checked** và không tự cộng theo điểm dừng; người dùng phải mở chi tiết ngân sách, chọn sản phẩm, nhập số người lớn/trẻ em theo hạng giá và xác nhận không lặp các dòng chi phí chung. Hạng trẻ em và điều kiện chiều cao/tuổi của từng hoạt động phải kiểm tra lại; khách chưa phân loại được vẫn để unknown. Các dịch vụ khác không cộng tự động khi quan hệ với admission/gói chưa rõ. Chi tiết/caveat tại [COST-SOURCES.md](COST-SOURCES.md) và [STAGE4-HANDOFF.md](STAGE4-HANDOFF.md).

View model cho ticket policy cấu trúc trong prototype giữ nguồn và trạng thái kiểm tra, không biến một con số rời thành giá hiện hành vô điều kiện:

```json
{
  "placeKey": "vung-tau:bach-dinh",
  "label": "Vé vào cổng",
  "amount": 30000,
  "currency": "VND",
  "unit": { "quantity": 1, "measure": "person", "event": "visit", "label": "người/lượt" },
  "effectiveFrom": "2026-10-01",
  "applicability": "Mức chuẩn; miễn/giảm chưa áp dụng",
  "includes": ["Phí tham quan theo Nghị quyết, Điều 2.2"],
  "excludes": ["Phí gửi xe", "dịch vụ/chi phí khác không nằm trong mức phí"],
  "conditions": ["Một số nhóm được miễn/giảm; hỏi giấy tờ áp dụng tại quầy"],
  "source": { "id": "nq_29_2026_hdnd", "publisher": "HĐND TP. Hồ Chí Minh", "url": "https://tphcm.cdnchinhphu.vn/document/2026/10/8/292026nq-hdnd-17914300272591444856588.pdf#page=2", "citation": "Điều 2.2, 3.1, 3.2, 6.1" },
  "verification": { "status": "source_checked", "checkedOn": "2026-12-16", "venueConfirmed": false }
}
```

Ở code, số tiền phải khớp record `source_fact`/`source_checked` hiện có trong `data/vung-tau.js` và policy có nguồn; nút mới chép mức chuẩn theo số người vào khoản vé sau thao tác và cho sửa tiếp. Không áp miễn/giảm tự động vì không có phân loại/giấy tờ nhóm khách. Các ghi chú giá Đà Lạt không đạt schema/độ mới đồng đều, nên không nạp. Kiểm tra lại nghị quyết/đơn vị vận hành trước mọi lần công bố tiếp theo.

## Phương án bản đồ / định vị / tuyến đường

### So sánh nhanh

| Hướng | Khả năng và mobile | Chi phí / điều khoản / vận hành | Nhận xét cho Dạo Việt |
| --- | --- | --- | --- |
| **Google Maps URL** | Mở tìm kiếm hoặc chỉ đường trong Google Maps app/trình duyệt. Có `driving`, `walking`, `bicycling`, `transit`, `two-wheeler`; không cần API key, project hay billing để tạo link. Nếu không truyền origin, Maps có thể dùng vị trí thiết bị làm mặc định. Giới hạn URL 2.048 ký tự; tối đa 3 waypoint trên trình duyệt mobile và 9 trên nền tảng khác. [Tài liệu Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) | Không gọi API trả dữ liệu về app và không có lượt Compute Routes bị tính phí; vẫn là dịch vụ/điều khoản của Google. Khi bấm link, Google Maps nhận các điểm có trong URL. | **Chọn cho pha prototype.** Tạo một link theo từng chặng, chỉ khi khách chủ động bấm. Nếu origin trống, mở tìm kiếm địa danh chứ không để Maps tự lấy vị trí. Tên/pin cần khách kiểm tra. |
| **Google Maps Platform Routes API** | Trả dữ liệu tuyến cho tích hợp trong app; Compute Routes tính theo request, Route Matrix tính theo từng cặp origin × destination. Giới hạn waypoint và tính năng phụ thuộc SKU. | Global Essentials có 10.000 billable events miễn phí/tháng; bảng giá hiện tại ghi Compute Routes Essentials **US$5/1.000 events** ở tier đầu sau ngưỡng miễn phí. Matrix cũng có cap 10.000 nhưng tính theo element. Traffic-aware/feature cao hơn dùng SKU cao hơn; two-wheeler routing API được xếp Enterprise trong tài liệu SKU, cap 1.000 events toàn cầu trước mức tính phí. Bảng giá/đơn vị có thể đổi; cần đặt quota/cảnh báo chi phí, hạn chế API key và xác nhận coverage ở Việt Nam trước triển khai. [Usage/billing](https://developers.google.com/maps/documentation/routes/usage-and-billing) · [Bảng giá Routes](https://developers.google.com/maps/billing-and-pricing/pricing) · [SKU Routes](https://developers.google.com/maps/billing-and-pricing/sku-details/routes) | Phù hợp nếu sau này cần số liệu trong Dạo Việt và có người quản lý billing/backend. Không cần cho bản thử nghiệm; không đưa key chưa giới hạn vào repo công khai. Ma trận không nên gọi để tối ưu hàng loạt 23 điểm. |
| **OpenStreetMap data + Leaflet + tile provider** | Có thể dựng bản đồ tương tác, marker và lớp tuyến trên desktop/mobile; Leaflet chỉ là thư viện hiển thị, không tự cấp tile hoặc tính đường. Leaflet 1.9.4 BSD-2-Clause được vendored trong prototype. | Dữ liệu OSM mở theo ODbL, cần attribution và nghĩa vụ share-alike trong trường hợp áp dụng. Tile server công cộng `tile.openstreetmap.org` là hạ tầng cộng đồng, best-effort, không SLA; bắt buộc attribution/cache đúng chính sách, không bulk download/prefetch/offline. Dùng provider OSM thương mại hoặc tự host nếu cần SLA/offline, có thể phát sinh phí/hạ tầng. [OSM copyright](https://www.openstreetmap.org/copyright) · [Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/) · [Leaflet license](https://github.com/Leaflet/Leaflet/blob/main/LICENSE) | **Chọn OSM Standard chỉ cho prototype tải thấp, opt-in khi có pin source-backed kèm provenance hoặc access point verified.** Đây không phải cam kết dùng public tile cho production; cần nhà cung cấp phù hợp lưu lượng, attribution và cache trước khi phát hành. Không hiển thị marker giả dựa vào tọa độ phỏng đoán. |
| **Nominatim công cộng** | Geocoding theo truy vấn người dùng; không phải router. Không phù hợp để dựng autocomplete/search-as-you-type hoặc bulk geocode danh mục. | Tối đa 1 request/giây cho toàn ứng dụng, referer/User-Agent và attribution; cấm autocomplete, systematic queries và scrape; không gửi dữ liệu cá nhân/mật. Chính sách có thể đổi và truy cập có thể bị rút. [Usage policy](https://operations.osmfoundation.org/policies/nominatim/) | Không dùng để batch tìm pin 23 điểm hoặc làm autocomplete. Nếu cần geocoding thật, chọn nhà cung cấp có điều khoản/quota phù hợp hoặc tự host; chỉ truy vấn do khách yêu cầu, cache/đổi provider đúng điều khoản. |
| **openrouteservice (HeiGIT)** | Routing/Matrix và dịch vụ OSM-derived; Standard page hiện hiển thị 2.000 Directions/ngày, 40/phút; Matrix 500/40; Geocoding 3.000/100; Optimization 500/40. [Plans](https://account.heigit.org/info/plans) | Hosted Standard niêm yết 0€ nhưng quota/restrictions áp dụng. Terms nêu attribution, CC-BY-SA 4.0 cho kết quả và hạn chế dữ liệu cá nhân. [Terms](https://account.heigit.org/info/tos) | Ứng viên sau này nếu pin được xác minh và terms phù hợp, chưa chọn/tích hợp. Từ 25/11/2026 host cũ `api.openrouteservice.org` đã được gỡ; API v2 hiện ở `api.heigit.org/openrouteservice/v2/...`. Cần tài khoản/API key, proxy server-side (không để key trong browser), kiểm tra CORS/quota hiện hành và cách cấp phép kết quả. [Thông báo đổi host](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912) |
| **FOSSGIS routing / OSRM public demo** | Dịch vụ cộng đồng để thử, không phải routing backend có SLA. FOSSGIS công bố tối đa 1 request/giây; OSRM demo cũng giới hạn sử dụng hợp lý/phi thương mại. | Máy chủ đơn, có thể ngừng hoặc thay điều khoản bất kỳ lúc nào; hạn chế scraping/tải lớn. [FOSSGIS terms](https://www.fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen/) · [OSRM demo policy](https://github.com/Project-OSRM/osrm-backend/wiki/Api-usage-policy) | Không dùng cho production/thương mại trọng yếu. Nếu cần thử, chủ dự án chấp nhận rủi ro dịch vụ; không gọi tự động lặp hoặc lưu lượng lớn. |

### Chim bay không phải tuyến đường

Khoảng cách giữa hai tọa độ chỉ là khoảng cách địa lý/đường thẳng. Nó **không** cho biết đường xe chạy, đi bộ, tàu/bus, thời gian, phí phà, điều kiện đường hay giao thông. UI cho phép source-backed/verified reference tham gia đo chim bay, xếp gần, gom cụm (ngưỡng 5 km tới điểm mốc) và nearest-neighbour sơ bộ trong cùng vùng; mọi kết quả gắn nhãn tham khảo. Với source-backed, tọa độ chưa được xác minh độc lập; dù vậy chúng hữu ích để hình dung tương quan không gian ở mức sơ bộ. Không dùng số liệu để khẳng định quãng đường bộ, thời gian lái xe, access point hay pin điều hướng chính xác. Link Google Maps chỉ mở sau thao tác người dùng theo tên điểm, không truyền pin source-backed và app không nhận route result.

### Quyền riêng tư / bảo mật cho bước sau

1. Không tự bật định vị. Cho phép nhập origin bằng tay; xin quyền chỉ khi có nút riêng giải thích rõ mục đích và nơi dữ liệu được gửi.
2. Tránh gửi điểm xuất phát nhạy cảm đến API bên thứ ba theo nền; báo rõ nhà cung cấp nhận origin/destination khi khách mở chỉ đường.
3. Với API key: tạo key riêng cho từng API, giới hạn domain/referrer/quota; key phía trình duyệt có thể bị xem, còn secret/token phải ở server-side secret store. Không commit credential.
4. Nếu lưu/hiện route result, xác minh điều khoản cache, attribution, hiển thị map, vị trí người dùng và lưu kết quả; có timestamp, trạng thái lỗi và nút mở provider khác. Không lưu dữ liệu Google Maps trái hạn chế nội dung.
5. Đặt giới hạn chi tiêu/quota theo SKU; không tự nâng quota hoặc bật billing trong prototype.

## Phương án tìm chỗ nghỉ / giá dịch vụ

| Cách | Điều kiện, độ chính xác và rủi ro | Đề xuất |
| --- | --- | --- |
| **Link tìm kiếm ngoài (prototype)** | Không nạp tên khách sạn, giá, điểm đánh giá hoặc phòng trống vào Dạo Việt. Google Maps tìm theo cụm điểm dừng hoặc điểm neo đang chọn trong ngày; Booking.com tìm theo điểm neo đó. Không gửi ngày/khách, nơi ở tự nhập hoặc toàn bộ lịch đến trang tìm kiếm. Chỗ nghỉ người dùng nhập chỉ sang Google Maps khi bấm mở chặng; có thể sao chép làm điểm đầu cho mọi ngày trong prototype. Tên địa danh/pin là tham chiếu chứ không xác nhận khu phố, lối vào hay đường đi; bên ngoài cần kiểm tra phí, thuế, phụ phí, chính sách huỷ và giá cuối. | **Chọn cho pha đầu.** Nhẹ, không cần tài khoản/API/backend, không giả vờ Dạo Việt xác nhận giá. |
| **Booking.com Demand API** | Tài liệu yêu cầu đăng ký Managed Affiliate Partner, quyền Partner Centre sau hợp đồng, API key token và `X-Affiliate-Id`; credentials không được commit public. API hỗ trợ search, availability/pricing và redirect/booking flow, không phải API mở cho website tĩnh. Giá có `base`, `book`, `total`, phụ phí; endpoint preview cần kiểm tra lại trước khi xác nhận. Tình trạng/giá phụ thuộc thời điểm, ngày, khách, quốc gia và cấu hình partner. [Prerequisites](https://developers.booking.com/demand/docs/getting-started/prerequisites) · [Accommodation quick guide](https://developers.booking.com/demand/docs/accommodations/accommodation-quick-guide) · [Pricing guide](https://developers.booking.com/demand/docs/accommodations/prices-accommodations) | Chỉ cân nhắc sau khi chủ dự án quyết định mô hình đối tác, có hợp đồng và backend bảo vệ token. Không làm engine đặt phòng đầy đủ trong đề án này. Nếu chỉ cần dẫn khách đi đặt, affiliate deep link sau khi được duyệt còn nhẹ hơn Demand API. |
| **Google Places API** | Có thể tìm/dữ liệu địa điểm và có thể trả rating/reviews theo field; không phải dữ liệu phòng trống/giá theo ngày đáng tin cậy để làm báo giá lưu trú. Field masks quyết định SKU; dữ liệu Places có quy định attribution, lưu/cache và chỉ hiển thị trên Google Maps trong các trường hợp tương ứng. [Usage & billing](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing) · [Policies](https://developers.google.com/maps/documentation/places/web-service/policies) | Không dùng Places để tự suy ra giá khách sạn. Nếu cần điểm lưu trú gần một vùng, cần tách rõ “địa điểm lưu trú” khỏi “giá/phòng còn”, lấy giá từ đối tác booking có quyền phân phối. |

Không scraping các trang khách sạn, không tự điền review/giá, không coi giá “từ…” là tổng cuối. Khi có tích hợp partner, hiển thị đơn vị tiền, số đêm/khách, thuế-phí, điều kiện huỷ, thời điểm truy vấn và link/flow xác nhận lại giá.

## Thiết kế prototype và ranh giới dữ liệu

- **Ưu tiên desktop/laptop, responsive mobile:** ba cột thông tin/dự toán, bộ chọn địa danh + bản đồ và lịch trình; map nằm cạnh lịch. Màn khám phá và website phát hành không bị đổi.
- **Đầu vào tối thiểu:** vùng, số ngày và số người có mặc định hợp lý; origin, ngày bắt đầu, chỗ nghỉ, sở thích, mức trần, nhiên liệu và các khoản khác đều tuỳ chọn.
- **Lịch:** thêm/bỏ điểm thủ công, kéo-thả hoặc dùng phím/nút để đổi thứ tự, ghi chú theo ngày/điểm; không cho rút ngắn số ngày nếu ngày bị xoá còn nội dung.
- **Bản đồ:** Leaflet 1.9.4 local; `location.coordinates` source-backed cần source ID phân giải thành publisher/URL/ngày hợp lệ và loại điểm tham khảo; hiển thị kèm nguồn, chưa verified. `location` verified và `accessPoint` verified là hai cổng dữ liệu riêng; access point vẫn cần nhãn và hai publisher khác nhau. Chú giải/popup tách rõ reference/access; popup hai địa danh mới còn ghi VN-2000→WGS 84, EPSG:6960 và tọa độ DMS gốc. OSM Standard tile chỉ tải sau thao tác của người dùng và có attribution/policy link. Hiện có 23 source-backed references, 0 verified location/access point.
- **Chặng/độ gần:** A/B cùng điểm trung gian thuộc ngày hiện chọn; tọa độ source-backed và verified reference dùng cho Haversine chim bay. Có sắp thứ tự danh mục từ một mốc, cụm bán kính 5 km tới mốc và heuristic nearest-neighbour trong cùng vùng, giữ điểm đầu và cần người dùng xác nhận. Tất cả đều là tham khảo, không phải road routing, không tính thời gian và không xác nhận lối vào. Google Maps links là thao tác ngoài theo tên, tối đa 3 điểm qua; source-backed coordinates không được đưa vào URL.
- **Chi phí/nhiên liệu:** nhóm chi phí được tách rõ và mỗi dòng chọn cả nhóm hoặc/người. Tổng/bình quân/mức còn lại được đánh dấu là tạm tính nếu còn khoản trống. Vé chuẩn chỉ từ dòng `source_checked` đủ điều kiện và được chép sau thao tác người dùng. Datanla có estimator Stage 4 riêng, chọn sản phẩm/hạng khách và xác nhận không lặp chi phí; không ghi thành giá catalog. Phòng tính số phòng × đêm × giá do người dùng tra; nhiên liệu chỉ dùng road distance Google Maps do người dùng nhập, tách khỏi đi lại/phí đường.
- **Giá vé/policy:** view model có `{placeKey, amount, currency, unit, effectiveFrom, applicability, includes[], excludes[], conditions[], source:{id,title,publisher,url,publishedOn,citation}, verification:{status,checkedOn,venueConfirmed,note}}`. Hiện Bạch Dinh là ticket policy cấu trúc duy nhất: 30.000đ/người/lượt, hiệu lực 01/10/2026, kiểm tra nguồn 16/12/2026, chưa xác nhận tại quầy; không tính miễn/giảm, gửi xe hay dịch vụ riêng. Giá Dalattourist hiển thị trực tiếp 16/12/2026 (admission Thác 1, xe trượt Thác 1, gói Thác 3) **không có ngày hiệu lực công bố**; chỉ được dùng ở estimator opt-in, không có `source_checked`/guaranteed current status, không tự cộng theo điểm dừng. Chi tiết tính/caveat tại [COST-SOURCES.md](COST-SOURCES.md).
- **Tìm lưu trú:** Maps search theo cụm điểm tham khảo hoặc một điểm neo do người dùng chọn; Booking.com query theo điểm neo. Chỗ nghỉ người dùng nhập chỉ gửi tới Maps khi bấm mở chặng; có thể áp dụng làm điểm đầu mọi ngày. Không nhúng listing/giá/phòng/trạng thái hoặc route distance.
- **Tái sử dụng sở thích:** nạp `selectedInterests` từ core hiện có. Thay đổi trong bản kế hoạch không ghi ngược vào core; tim yêu thích cập nhật riêng mảng `favorites` và giữ nguyên trường khác.
- **Chia sẻ/xuất:** share preview không lấy origin/chỗ nghỉ/nhiên liệu/chi phí/sở thích; tên/ghi chú người dùng nhập có thể chứa dữ liệu riêng. Print có đủ ngày và chỗ nghỉ được nhập. JSON được tải xuống thiết bị và chứa các trường kế hoạch.
- **Lưu cục bộ:** `dao-viet.trip-planner.v1`, không đăng nhập/backend/cloud; không mã hoá. Trình duyệt bị chặn thì giao diện cảnh báo bản nháp chỉ còn trong phiên.

## Khuyến nghị theo pha

**Stage 2B baseline (được giữ nguyên) + Stage 3/4 (đã triển khai trong prototype):** Leaflet local + OSM tile opt-in, 23 pin tham khảo source-backed, đo chim bay/sắp gần/cụm/thứ tự sơ bộ, lodging search theo cụm từng ngày, 23 guide-time estimates có nhãn, cảnh báo density/distance, ngân sách chia nhóm/người và nhiên liệu road-distance-only. Stage 4 thêm start flow gọn, gợi ý ngày opt-in từ sở thích/yêu thích/must/skip/pace/chi phí đủ căn cứ, giữ stop chọn/khoá, thay stop, làm mới từng ngày và bộ ước tính giá Datanla có caveat. Cầu Đất/Lang Biang giữ `pointType: attraction`; `accessPoint` verified vẫn 0. Không dùng routing/hotel/geocoding API, key hoặc tọa độ suy đoán. Tests/handoff: `STAGE3-HANDOFF.md` và `STAGE4-HANDOFF.md`.

**Bước tiếp theo trước phát hành website chính:** journey cốt lõi đã qua Chromium desktop/mobile emulation trong prototype; nếu tích hợp vào origin/deployment khác phải retest link, storage và provider ở môi trường đó. Chủ dự án cần xác nhận owner của tọa độ/lối vào và lịch rà giá; kiểm chứng guide/giá với venue; quyết định privacy notice, lưu lượng, nguồn tile, SLA và tài khoản API/đối tác. Không merge vào homepage mặc định trước quyết định này.

**Định tuyến trong app (chưa chọn nhà cung cấp):** chỉ tích hợp sau khi có pin đủ tin cậy và ngân sách/vận hành. Xem openrouteservice (quota, terms/attribution, key phía server) hoặc Google Routes (Google Cloud project, billing, quota/SKU); không gọi API từ static browser với secret. Tile OSM public chỉ phù hợp prototype/lưu lượng thấp, không phải production SLA.

**Lưu trú:** tiếp tục link ngoài cho tới khi có partner/affiliate approval, quyền hiển thị giá, backend bảo vệ credentials, cách xử lý phụ phí/đổi giá/huỷ, hỗ trợ khách và nguồn lực vận hành. Không mở hệ thống đặt phòng tự xây.

## Nguồn kiểm tra

Các liên kết dưới đây là nguồn chính thức/trang đã phát hành, được mở khi thực hiện đánh giá ngày 16/12/2026. Điều khoản và mức giá có thể thay đổi; kiểm tra lại ngay trước khi triển khai.

- Dạo Việt đã phát hành: [Trang chủ](https://hoangminh206bh-lab.github.io/DaoViet/), [Đà Lạt](https://hoangminh206bh-lab.github.io/DaoViet/dalat.html), [Vũng Tàu](https://hoangminh206bh-lab.github.io/DaoViet/vung-tau.html), [Bạch Dinh](https://hoangminh206bh-lab.github.io/DaoViet/vung-tau-diem-den.html?id=bach-dinh).
- Dalattourist: [Bước chọn vé](https://dalattourist.com.vn/dat-ve/buoc1), [Khu du lịch Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla); đối chiếu trực tiếp 16/12/2026. Trang không nêu ngày hiệu lực; xem [ma trận giá và caveat](COST-SOURCES.md).
- Google: [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started), [Routes API usage/billing](https://developers.google.com/maps/documentation/routes/usage-and-billing), [Global pricing](https://developers.google.com/maps/billing-and-pricing/pricing), [Routes SKU details](https://developers.google.com/maps/billing-and-pricing/sku-details/routes), [Google Maps Platform Terms](https://cloud.google.com/maps-platform/terms), [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies).
- OpenStreetMap / Leaflet / HeiGIT: [OSM copyright & ODbL](https://www.openstreetmap.org/copyright), [Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/), [Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/), [Leaflet 1.9.4 license](https://github.com/Leaflet/Leaflet/blob/main/LICENSE), [openrouteservice plans](https://account.heigit.org/info/plans), [HeiGIT Terms](https://account.heigit.org/info/tos), [API host change announcement](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912), [FOSSGIS OSM server terms](https://www.fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen/), [OSRM demo usage](https://github.com/Project-OSRM/osrm-backend/wiki/Api-usage-policy).
- Lưu trú: [Booking.com Demand API prerequisites](https://developers.booking.com/demand/docs/getting-started/prerequisites), [Accommodation quick guide](https://developers.booking.com/demand/docs/accommodations/accommodation-quick-guide), [Accommodation pricing guide](https://developers.booking.com/demand/docs/accommodations/prices-accommodations).
- Tọa độ Stage 2B: xem [ma trận 23 điểm](COORDINATE-AUDIT.md), gồm các link Apple Maps, OpenStreetMap/Nominatim, Wikimedia, Travelfish và nguồn địa phương; các trang này chỉ là ứng viên theo đúng ghi chú trong từng dòng, không phải endorsement tọa độ.
