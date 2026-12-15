# Dạo Việt — Vũng Tàu — Giai đoạn 1

> **Lưu ý Giai đoạn 4 (15/12/2026):** phạm vi 8+2 và phân nhóm vẫn đúng. Các mục về giờ, giá, tọa độ và ảnh trong tài liệu này là khảo sát ban đầu, đã được thay bằng trạng thái đối chiếu mới trong [giai-doan-4-noi-dung-va-xac-minh.md](giai-doan-4-noi-dung-va-xac-minh.md).
## Nghiên cứu nhu cầu và lựa chọn địa danh sơ bộ

- **Trạng thái:** nghiên cứu Giai đoạn 1 đã được ChatGPT chấp nhận về nội dung; danh sách 8 ưu tiên + 2 dự phòng đã được chủ dự án xác nhận. Giai đoạn 1 hoàn tất; chưa triển khai mã hay thiết kế schema dữ liệu.
- **Ngày kiểm tra nguồn:** 12/12/2026 (UTC, theo mốc ngày của phiên làm việc).
- **Phạm vi địa lý:** khu vực đô thị Vũng Tàu và các điểm ở gần được gọi tên dưới đây; tên hành chính dùng cách gọi quen thuộc trong nguồn, cần xác nhận theo địa giới hiện hành trước khi xuất bản.
- **Không thực hiện:** tải ảnh, tích hợp ảnh vào website, tạo data JavaScript, UI, Maps, tour 3D hay thay đổi mã website.

> Nguyên tắc biên tập: nguồn đáng tin trước; thông tin biến đổi (giờ, giá, lối tiếp cận, thủy triều) phải kiểm tra sát ngày sử dụng. Một điểm có thể có tọa độ ảnh chụp/định vị từ Commons nhưng đó **không mặc nhiên là tọa độ cổng vào**. Chỗ chưa xác minh được ghi “chưa xác minh”, không điền bằng suy đoán.

## 1. Tổng quan nhu cầu du lịch Vũng Tàu

Tổng cục Du lịch Việt Nam mô tả Vũng Tàu là điểm nghỉ ngắn ngày/cuối tuần, cách TP.HCM khoảng 120 km; hành trình đường bộ được nguồn này ước tính hơn hai giờ. Cùng bài gợi ý trải nghiệm biển, đi núi, Bánh khọt, hải sản, cà phê dọc bờ biển và lịch trình khoảng 48 giờ. Đây là cơ sở hợp lý cho một hành trình 1–2 ngày, nhưng thời gian thực tế phụ thuộc giao thông, điểm xuất phát, phương tiện và cuối tuần/lễ. [VNAT — What to do in Vung Tau in 48 hours?](https://vietnamtourism.gov.vn/en/post/19933)

Báo Bà Rịa–Vũng Tàu từng đề xuất các hành trình 1–2 ngày: bảo tàng/di tích, Hồ Mây, bãi biển, Mũi Nghinh Phong–Vọng Nguyệt, các chùa và trải nghiệm làng bè Long Sơn. Bài báo hữu ích để phát hiện nhu cầu, không thay thế xác minh hiện trạng hay giờ/giá mới. [Hai ngày rong ruổi ở Vũng Tàu](https://www.baobariavungtau.com.vn/du-lich/202407/hai-ngay-rong-ruoi-o-vung-tau-1016664/index.htm)

### Nhu cầu nghiên cứu ban đầu (chưa phải nhóm chính thức)

- **Nghỉ biển/cuối tuần:** nghỉ ngắn ngày, đi dạo bờ biển, tắm biển tại khu vực có cứu hộ/cảnh báo.
- **Ngắm cảnh/chụp ảnh/khám phá:** điểm nhìn ven biển, địa hình mũi đá, đường ven núi và cảnh đô thị.
- **Văn hóa–lịch sử–kiến trúc:** di tích, biệt thự, công trình tôn giáo và lịch sử địa phương.
- **Ẩm thực/đời sống địa phương:** Bánh khọt, hải sản, chợ, hoạt động ven biển; chỉ đưa món/quán cụ thể khi có nguồn và thông tin phù hợp.
- **Lịch trình gọn:** các điểm phải được gom theo địa lý và thời lượng; không mô tả như tất cả đều đi bộ được hoặc có thể ghép trong cùng một buổi.

**Hệ quả sản phẩm:** Dạo Việt nên kể Vũng Tàu như một thành phố biển có nhiều lớp trải nghiệm, không chỉ là “bãi biển + danh sách điểm check-in”. Địa danh có vai trò bổ trợ hoặc giá trị riêng có thể được liên kết, không cần ép thành các nhóm cân bằng số lượng.

## 2. Cách đánh giá và giới hạn dữ liệu

Thang nhận định này dùng để sàng lọc biên tập, không phải xếp hạng chính thức:

- **Cao:** có dấu ấn nhận diện hoặc giá trị văn hóa/cảnh quan rõ, nguồn chính thức/địa phương nhắc đến.
- **Vừa:** trải nghiệm hữu ích nhưng dễ trùng với điểm khác, hoặc phụ thuộc điều kiện vận hành.
- **Cần thẩm tra:** thiếu tọa độ/địa chỉ hiện hành, giờ/giá, quyền tiếp cận, dữ liệu an toàn hoặc hình ảnh đúng nơi.

Các nguồn về điểm đến được tra cứu gồm VNAT, báo địa phương, đơn vị vận hành Hồ Mây và hồ sơ từng ảnh Wikimedia Commons. Bài du lịch thương mại/blog chỉ dùng để tìm ứng viên, không dùng độc lập làm nguồn quyết định về giá, lịch mở cửa hay an toàn. Các giờ/giá dưới đây là ghi nhận có ngày nguồn, **không bảo đảm đang áp dụng tại ngày khách đi**.

## Phạm vi đã thống nhất sau phản biện đa AI

Phạm vi Giai đoạn 1 đã được chấp thuận: **8 địa danh ưu tiên và 2 dự phòng**. 8 ưu tiên: Bãi Sau; Bãi Trước; Tháp và Quảng trường Tam Thắng; Hải đăng Vũng Tàu; Mũi Nghinh Phong; Tượng Chúa Kitô Vua; Bạch Dinh; Đình thần Thắng Tam. Hai dự phòng: **Thích Ca Phật Đài và Hồ Mây Park**. Đồi Con Heo, Hòn Bà và các ứng viên khác là nghiên cứu mở rộng, không thuộc danh sách 8+2.

**Phân loại dữ liệu:** “Dữ kiện lịch sử/kiến trúc” là nội dung có nguồn nêu rõ; “vận hành” (giờ, giá, quyền vào, nội quy) có thể đổi và phải kiểm tra sát ngày xuất bản; “gợi ý Dạo Việt” là ý tưởng biên tập, không phải cam kết của địa điểm; “chưa xác minh” phải giữ nguyên trạng thái và không hiển thị như dữ kiện.

## 3. Bảng đánh giá các ứng viên

| Ứng viên | Giá trị/nhu cầu & khác biệt | Địa chỉ / tọa độ | Tiếp cận, giờ, giá, thời lượng, lưu ý | Sơ bộ |
|---|---|---|---|---|
| **Bãi Sau (Thùy Vân)** | Biển, thư giãn và sinh hoạt nghỉ dưỡng; không khí bãi tắm dài, phù hợp kể trải nghiệm an toàn biển hơn chỉ “check-in”. VNAT và báo địa phương đều nhắc như bãi chính. | Nguồn dùng tên Bãi Sau/đường Thùy Vân; chưa xác minh pin vào khu vực công cộng phù hợp. Bờ biển dài, không nên dùng một tọa độ cho toàn bãi. | Đi bộ dọc bờ; bơi chỉ ở khu vực được phép/có lực lượng cứu hộ và theo cờ/cảnh báo. Tài liệu báo địa phương tháng 4/2025 nêu dòng Rip/ao xoáy và cứu hộ, nhưng không thay cảnh báo thời gian thực. Tình trạng chỉnh trang bờ biển, lối vào, bãi xe và tiện ích cần kiểm tra lại trước khi xuất bản. Không có “giờ mở cửa” hay vé bãi biển chuẩn hóa. Thời lượng đề xuất chỉ được ghi sau khi thiết kế nhiệm vụ tham quan. | **Ưu tiên 1/8**; cần ảnh hiện đại, cập nhật vận hành/safety và pin khu vực cụ thể. |
| **Bãi Trước (Tầm Dương)** | Không gian bờ biển đô thị, dạo/cà phê/ngắm hoàng hôn; khác Bãi Sau ở chức năng promenade/đời sống thay vì trọng tâm tắm biển. VNAT gợi ý tuyến cà phê ven biển và ngắm hoàng hôn. | Trục Quang Trung/Trần Phú theo nguồn; chưa xác minh pin bắt đầu/kết thúc tuyến đi bộ. | Không nên ghi là bãi tắm an toàn nếu không có căn cứ. Tiếp cận công cộng; giờ/giá không áp dụng như điểm có vé. Thời lượng tùy hoạt động. | **Ưu tiên 2/8** như đối trọng với Bãi Sau. |
| **Tháp và Quảng trường Tam Thắng** | Không gian công cộng mới bên Bãi Sau, kiến trúc đương đại và quảng trường sự kiện; khác trải nghiệm tắm biển/di tích. Báo chí khi khánh thành mô tả tháp gồm 143 trụ cao 4,55–34,25 m, cảm hứng ba mũi thuyền/ba làng Thắng. | Khu vực trục Thùy Vân, phường Vũng Tàu theo tin 2025; pin lối vào và các khu mở hiện nay cần kiểm tra tại chỗ. | Quảng trường khánh thành 2/9/2025 theo báo chí; không có xác nhận giờ, lịch nhạc nước/sự kiện, khu bán hầm hay tiện ích đang hoạt động tại ngày kiểm tra. Không suy ra mọi hạng mục đều mở. | **Ưu tiên 3/8**; ảnh đại diện bắt buộc phản ánh công trình hoàn thiện sau 2/9/2025, không dùng phối cảnh/ảnh thi công để nói hiện trạng. |
| **Hải đăng Vũng Tàu** | Di sản hàng hải, kiến trúc và điểm nhìn cao; có thể kể lịch sử cùng địa hình Núi Nhỏ, khác với trải nghiệm tắm biển. | Commons có geotag ảnh tại **10.334119, 107.077553**; đó là tọa độ camera/điểm ảnh, chưa xác nhận pin cổng/đường vào. Địa chỉ đường Hải Đăng/Núi Nhỏ cần kiểm chứng với đơn vị quản lý. | Đường dốc/đi bộ hoặc phương tiện; quyền vào bên trong tháp và giờ tiếp cận chưa xác minh từ đơn vị quản lý. Nguồn du lịch thứ cấp khác nhau về giờ, có nơi nói khu vực mở muộn hơn; không dùng giờ đó như giờ chính thức. Không xác nhận giá vé. Thời lượng cần khảo sát lối lên, điểm dừng và thực tế vận hành. | **Ưu tiên 4/8**, có điều kiện xác nhận mở cửa, tuyến tiếp cận và ảnh hiện trạng. |
| **Mũi Nghinh Phong** | Mũi đất/điểm nhìn biển, địa hình và ảnh phong cảnh; gần tượng Chúa/Hòn Bà nhưng là trải nghiệm khác (cảnh quan ven biển, đi bộ/chụp ảnh). Báo địa phương cảnh báo khu Vọng Nguyệt lân cận có sóng lớn/bãi hẹp, không nên gộp thành bãi tắm an toàn. | Nguồn địa phương nêu đường Hạ Long; ảnh Commons chụp từ tượng Chúa nên tọa độ camera không phải tọa độ mũi. Pin chính xác chưa xác minh. | Đi bộ qua lối dốc/đá; gió, sóng, nền trơn và mép đá cần đưa vào lưu ý sau kiểm tra tại chỗ. Cổng/“cổng trời” có thể thay đổi và không nên xem là hạng mục được bảo đảm. Không có giờ/giá chính thức tìm thấy. | **Ưu tiên 5/8** cho cảnh quan; khảo sát an toàn và đường tiếp cận trước. |
| **Tượng Chúa Kitô Vua** | Dấu mốc biểu tượng, tôn giáo/kiến trúc và tầm nhìn; trải nghiệm leo bậc thang tạo nhiệm vụ rõ, khác biệt với bãi biển. VNAT nêu vị trí Núi Nhỏ, 32 m, cầu thang trong tượng và giờ công bố 7:00–17:00 mỗi ngày trong bài 2024. | VNAT nêu trên đường Thùy Vân/Núi Nhỏ. Commons photo geotag **10.326198, 107.084572** là điểm ảnh/camera, cần xác minh bằng pin địa điểm/quản lý. | Hơn 800 bậc ngoài trời và 133 bậc xoắn bên trong theo nguồn VNAT; đòi hỏi sức khỏe, giày phù hợp, nước và che nắng. Giờ 7:00–17:00 là thông tin nguồn 2024, phải xác minh lần nữa. Giá vé và điều kiện trang phục/đóng cửa từng phần chưa được xác nhận bằng nguồn đơn vị quản lý trong đợt này. Không khuyến nghị cho người khó leo nếu chưa mô tả lựa chọn thay thế. | **Ưu tiên 6/8**, giữ lưu ý thể lực/tôn giáo và xác minh giờ/quy định hiện tại. |
| **Đồi Con Heo** | Viewpoint tự nhiên/đô thị, khám phá và ảnh; khác điểm có kiểm soát như Hồ Mây. VNAT mô tả nhìn được đô thị, Thùy Vân, Hòn Bà và hải đăng; địa hình dốc/đá. | VNAT nêu tiếp cận từ hẻm nhỏ đường Phan Chu Trinh; chưa xác minh địa chỉ/pin mới và ranh giới lối công cộng. | Nguồn VNAT cảnh báo dốc, xe hơi không phù hợp; đi bộ/xe máy. Không có giờ/giá chính thức tìm thấy; cần kiểm tra quyền tiếp cận, công trình/nhà dân, rác, chỗ gửi xe và an toàn mép dốc. Không coi là khu du lịch có lối đi/lan can tiêu chuẩn. | **Nghiên cứu mở rộng**; cần thẩm tra an toàn, quyền tiếp cận và ảnh định vị chắc chắn. |
| **Bạch Dinh** | Di tích kiến trúc/biệt thự, bảo tàng và lịch sử; khác các điểm cảnh quan, phù hợp nội dung kể chuyện dựa trên tư liệu. VNAT mô tả nằm đường Trần Phú, có thể nhìn Bãi Trước; báo địa phương nêu là di tích và giá vé 15.000 đồng trong tin năm 2025. | Báo địa phương ghi số 4 Trần Phú (địa chỉ cũ). Commons geotag ảnh **10.350767, 107.068619** là tọa độ chụp; xác minh pin cổng mới theo đơn vị quản lý. | Có đường dốc/bậc thang; khả năng tiếp cận cho người hạn chế vận động cần khảo sát. VNAT 2024 nêu giờ 7:30–17:30; nguồn địa phương 2025 nêu vé 15.000đ, miễn trẻ dưới 14 trong tin ngày miễn phí; cần xác minh ngày/giá/giờ hiện hành từ Bảo tàng–Thư viện. Thời lượng chưa có nguồn quản lý được xác nhận. | **Ưu tiên 7/8**; nguồn ảnh phù hợp nhưng cần đánh giá chất lượng/độ mới và quyền. |
| **Hòn Bà / Miếu Bà** | Điểm tâm linh và hiện tượng đường đá lộ khi triều rút; trải nghiệm riêng, giàu đặc trưng nhưng không thể cam kết luôn tiếp cận. Báo địa phương xác nhận lối đá gập ghềnh phụ thuộc nước rút. | Nằm ngoài bờ gần Mũi Nghinh Phong/Bãi Sau. Tọa độ ảnh Bãi Sau gần Hòn Bà **10.327571, 107.088602** là vị trí ảnh bờ, **không phải** tọa độ đảo/miếu. Cần khảo sát pin đảo và tuyến lộ đá. | **Rủi ro cao:** phải dùng dự báo triều phù hợp, kiểm tra với đơn vị/quản lý địa phương, thời gian quay về an toàn; không đi nếu triều/sóng/thời tiết không đạt hoặc có cảnh báo. Không có giờ mở cửa/giá cố định được xác nhận. Lịch lễ âm lịch không phải lịch tiếp cận an toàn. | **Chưa vào shortlist v1**, chỉ giữ làm ứng viên có điều kiện sau xác minh thủy triều, tuyến, cảnh báo và phương án an toàn. |
| **Đình thần Thắng Tam** | Quần thể tín ngưỡng gắn với cộng đồng làng biển, đình thờ Thành hoàng/tiền hiền, Lăng Ông Nam Hải và Miếu Bà Ngũ Hành theo bài VietnamNet có dẫn Ban quản lý (11/8/2025); khác biệt là di sản văn hóa sống, không chỉ kiến trúc để ngắm. | Đường Hoàng Hoa Thám, phường Vũng Tàu (tên hành chính hiện hành được VietnamNet ghi 2025); số nhà/pin cổng cần đối chiếu trực tiếp. | Nguồn VietnamNet ghi cấu trúc 4 khu nối tiếp, mái ngói âm dương và thông tin lễ hội; lịch, nghi thức, phạm vi khách được vào, giờ, phí, chụp ảnh và tiếp cận hiện chưa xác nhận trực tiếp. Không dùng giờ/giá từ trang bán tour. | **Ưu tiên 8/8**; xác minh với Ban quản lý, giữ sự tôn trọng không gian thờ tự và ngày lễ. |
| **Thích Ca Phật Đài** | Quần thể Phật giáo, kiến trúc và cảnh quan Núi Lớn; bổ sung chiều sâu văn hóa, khác di tích thuộc địa Bạch Dinh. Báo địa phương ghi nhận là điểm tâm linh có khách; Commons có ảnh xác định đúng tượng/phật đài. | Nguồn du lịch ghi địa chỉ lịch sử 608 Trần Phú, phường 5 (địa giới cũ). Địa chỉ hành chính mới và pin cổng cần xác minh. | Nguồn thứ cấp đưa giờ khác nhau, không có xác nhận trực tiếp từ ban quản lý trong đợt này. Không công bố giá/giờ nếu chưa kiểm tra tại chỗ. Quần thể có bậc dốc; trang phục và ứng xử tôn trọng nơi thờ tự. Thời lượng cần khảo sát đường đi và khu vực mở. | **Dự phòng 1/2**; giữ trong phạm vi 8+2, giờ và khả năng tiếp cận chưa xác minh. |
| **Hồ Mây Park** | Điểm du lịch thương mại trên Núi Lớn; cáp treo, vui chơi/gia đình, ngắm cảnh. Trải nghiệm có tổ chức, khác các điểm công cộng/di tích. | Đơn vị vận hành nêu 1A Trần Phú; site chính thức có link bản đồ. Tọa độ chưa trích/xác nhận độc lập trong báo cáo. | Trang chính thức tại thời điểm kiểm tra nêu công viên 08:00–22:00, khu trò chơi 08:00–18:00; vé trọn gói website hiển thị 475.000đ người lớn/237.500đ trẻ em (giá niêm yết cũ gạch 500.000/250.000), gói cáp treo+Royal Garden 100.000/50.000. Giá/bao gồm đổi theo gói, ngày, ưu đãi; phải đối chiếu trang vé đúng ngày. Thời lượng toàn khu phụ thuộc gói, chưa xác nhận bằng đo tại chỗ. | **Dự phòng 2/2**; điểm hoạt động gia đình trả phí, cần tránh trùng trải nghiệm vui chơi/đồi núi và nêu chi phí minh bạch. |
| **Ẩm thực địa phương: Bánh khọt, hải sản, chợ** | Đây là nhu cầu/đề tài biên tập, không phải một địa điểm đơn lẻ. VNAT gợi ý Bánh khọt, hải sản và chợ đêm; báo địa phương cũng nêu quán/chợ nhưng danh sách thay đổi. | Chưa chọn quán cụ thể, pin chưa xác minh. | Giá, giờ, chất lượng, vệ sinh và hoạt động quán thay đổi; không lập ranking hay khẳng định “đặc sản ngon nhất” từ nguồn quảng cáo. Có thể kể món/đời sống bằng bài viết và link nguồn thay vì tạo POI giả. | **Đề xuất thành nội dung chuyên đề/đời sống**, chưa tạo địa danh quán ở đợt đầu. |
| **Bãi Dứa / Bãi Vọng Nguyệt** *(ứng viên bổ sung)* | Bờ biển nhỏ, điểm nhìn và cảnh quan; khác Bãi Sau nhưng dễ trùng nhóm “biển”. Báo địa phương nói Vọng Nguyệt bãi hẹp/sóng lớn, phù hợp ngắm cảnh hơn cam kết tắm. | Tuyến Hạ Long/Núi Nhỏ; chưa xác minh pin/lối vào chính thức. | Tiếp cận, quyền vào bãi, điều kiện sóng và an toàn chưa xác minh; không nên gọi là bãi tắm an toàn mặc định. | **Nghiên cứu mở rộng**; chỉ cân nhắc sau khi phạm vi 8+2 thay đổi chính thức. |
| **Đình Thần Thắng Tam** | Di sản tín ngưỡng/lịch sử làng biển, có giá trị kể đời sống địa phương khác với kiến trúc thuộc địa/tôn giáo Phật giáo. Báo địa phương ghi nhận là di tích và có lượng khách lễ hội. | Địa chỉ/pin hiện hành chưa xác minh. | Lịch lễ, khu vực khách được vào, giờ mở và quy tắc chụp ảnh cần hỏi ban quản lý. Có thể đông vào ngày lễ; thời lượng chưa xác minh. | **Thuộc 8 ưu tiên**; xem thông tin cập nhật ở hàng đánh giá Đình thần Thắng Tam bên dưới. |
| **Bảo tàng Bà Rịa–Vũng Tàu** *(ứng viên bổ sung)* | Nơi diễn giải lịch sử, địa lý và đời sống toàn tỉnh; có thể là nguồn bối cảnh cho nhiều địa danh, nhưng không chỉ riêng thành phố biển. Báo địa phương ghi 4 Trần Phú; vé 40.000đ người lớn được nêu 2024–25. | Địa chỉ cũ số 4 Trần Phú; pin và tên cơ quan quản lý hiện tại cần kiểm chứng. | Tin 2025 cho Bạch Dinh vé 15.000đ và bảo tàng tỉnh 40.000đ; không dùng như giá hiện hành nếu chưa kiểm tra trực tiếp. Giờ có chênh lệch giữa bài báo, cần xác nhận. | **Nghiên cứu mở rộng**; không nằm trong danh sách dự phòng đã thống nhất. |
| **Làng bè Long Sơn** *(ứng viên mở rộng vùng lân cận)* | Trải nghiệm nuôi hàu/làng bè và ẩm thực/đời sống nghề biển; nguồn VNAT nêu hơn 10 km từ trung tâm, trải nghiệm thăm bè và ăn hải sản. Khác hẳn các điểm trong bán đảo. | Địa chỉ/tuyến tới bè, nhà cung cấp và tọa độ chưa xác minh. | Cần đi tour/được chủ bè đồng ý; an toàn đường thủy, thời tiết, lịch hoạt động, giá và trách nhiệm môi trường cần xác nhận. Không đưa vào danh sách core city nếu không xác định phạm vi trải nghiệm. | **Nghiên cứu mở rộng** ngoài lõi đô thị; không thuộc 8+2 hiện tại. |

## 4. Danh sách làm việc 8 ưu tiên + 2 dự phòng

Theo phạm vi đã thống nhất sau phản biện và đính chính cuối Giai đoạn 1, danh sách chính thức về phạm vi nghiên cứu gồm 8 ưu tiên + 2 dự phòng dưới đây. Việc đưa một điểm vào danh sách không hàm ý toàn bộ thông tin đã đạt chuẩn xuất bản.

**8 địa danh ưu tiên:**
1. Bãi Sau — nhịp sống nghỉ dưỡng bên biển.
2. Bãi Trước — đi chậm giữa thành phố và biển.
3. Tháp và Quảng trường Tam Thắng — diện mạo Vũng Tàu hiện đại.
4. Hải đăng Vũng Tàu — dấu ấn hàng hải và góc nhìn từ trên cao.
5. Mũi Nghinh Phong — khám phá địa hình nơi đất liền gặp biển.
6. Tượng Chúa Kitô Vua — hành trình lên cao và kiến trúc tôn giáo.
7. Bạch Dinh — dấu tích lịch sử qua kiến trúc.
8. Đình thần Thắng Tam — bản sắc và tín ngưỡng cư dân làng biển.

**2 địa danh dự phòng:** Thích Ca Phật Đài (giá trị văn hóa/tôn giáo; giờ và khả năng tiếp cận cần xác minh) và Hồ Mây Park (hoạt động có tổ chức, trả phí; vận hành cần xác minh theo ngày).

**Nghiên cứu mở rộng:** Đồi Con Heo, Hòn Bà, ẩm thực/đời sống, Bãi Dứa/Vọng Nguyệt, bảo tàng, Long Sơn và các ứng viên khác. Các nội dung nghiên cứu về những điểm này được giữ lại nhưng không xếp vào 8+2. Với Hòn Bà, điều kiện triều và an toàn cần xử lý trước mọi cân nhắc sau này.

## 5. Đề xuất phân nhóm trải nghiệm riêng

**Quy tắc định hướng đã thống nhất: một địa danh có thể thuộc nhiều nhóm; chưa bắt buộc trường nhóm chính.** Nếu sau này lọc nhóm, cùng POI được phép xuất hiện trong nhiều kết quả; khi hiển thị toàn bộ danh sách, mỗi ID chỉ xuất hiện một lần. Không triển khai giao diện phân nhóm trong nghiên cứu/Giai đoạn 1. Lý do: Bãi Trước có thể vừa là cảnh quan vừa là đời sống; Hải đăng vừa kiến trúc vừa viewpoint; Hòn Bà vừa văn hóa vừa trải nghiệm triều; ranh giới cứng làm trùng lặp và ép nội dung.

Nếu kiểm thử cho thấy người dùng cần lọc, thử ba hướng nhãn sau (đây **là đề xuất nghiên cứu, chưa phải taxonomy đã duyệt**):

1. **Biển & thư giãn** — Bãi Sau, Bãi Trước, có thể Bãi Dứa/Vọng Nguyệt (không gán mặc định bơi được).
2. **Cảnh quan & dạo khám phá** — Mũi Nghinh Phong, Hải đăng, Đồi Con Heo, các đoạn đi bộ có thể tiếp cận.
3. **Di sản & đời sống địa phương** — Bạch Dinh, Tượng Chúa, Thích Ca Phật Đài, Đình Thắng Tam, chợ/ẩm thực.

Hồ Mây có thể đứng như một nhãn riêng **“Vui chơi có tổ chức”** nếu đủ nhiều nội dung và người dùng cần lọc, không nên tạo hẳn nhóm chỉ có một điểm nếu không có mục đích. Hòn Bà có thể thuộc nhiều nhãn nhưng cần cảnh báo thủy triều nổi bật.

### Cách kiểm chứng trước khi chọn nhóm

Phỏng vấn/quan sát người đi lần đầu: giao nhiệm vụ lập chuyến ngắn/cuối tuần, tìm một điểm ngắm cảnh, một điểm văn hóa và mở thông tin thực tế. Ghi nhận người dùng tự tìm theo “nhu cầu”, “địa lý”, “loại điểm” hay “thời lượng”; chỉ sau đó mới quyết định có bộ lọc nhóm chính thức hay chỉ dùng tags.

## 6. Ứng viên hình ảnh — nghiên cứu song song

Các liên kết bên dưới là **ứng viên kiểm tra**, không phải ảnh đã được chọn/tải/tích hợp. Kích thước và license được chép theo trang Commons khi tìm; vẫn cần mở trang nguồn kiểm tra attribution, quyền tại Việt Nam, điều khoản ShareAlike, ảnh có đúng địa danh không, chất lượng hiện tại và tính phù hợp crop desktop/mobile. Commons cũng khuyến nghị người tái sử dụng tự kiểm chứng thông tin quyền. Không dùng raw file URL thay cho trang nguồn.

| Địa danh | Ứng viên 1 | Ứng viên 2 / 3 | Đánh giá sơ bộ |
|---|---|---|---|
| Bãi Sau | [Willyvu — “Ảnh đẹp Vũng Tàu - Biển bãi sau - Gần Hòn Bà”](https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_%C4%91%E1%BA%B9p_V%C5%A9ng_T%C3%A0u_-_Bi%E1%BB%83n_b%C3%A3i_sau_-_G%E1%BA%A7n_H%C3%B2n_B%C3%A0.jpg), 2592×1944, CC BY-SA 4.0. | [trungydang — “Vung tau bai sau - viet nam - panoramio”](https://commons.wikimedia.org/wiki/File:Vung_tau_bai_sau_-_viet_nam_-_panoramio.jpg), 2592×1936, CC BY 3.0 (ảnh 2011). | Hai ứng viên tìm được chưa đủ để xác nhận phù hợp hiện trạng sau chỉnh trang; bắt buộc tìm ảnh mới/kiểm tra ngày ảnh và không dùng file cũ làm đại diện hiện tại nếu không phản ánh đúng. CC BY-SA cần thỏa share-alike nếu sửa/crop thành phái sinh. |
| Bãi Trước | [NDTK08 — “Bai Truoc Vung Tau.jpg”](https://commons.wikimedia.org/wiki/File:Bai_Truoc_Vung_Tau.jpg), 6000×4000, CC BY 4.0 (2022). | [Genghiskhanviet — “FrontBeachVungtau.JPG”](https://commons.wikimedia.org/wiki/File:FrontBeachVungtau.JPG), 2592×1944, tác giả công bố public domain (2007). | Ảnh 2022 có license rõ nhưng chưa xác nhận phản ánh hiện trạng xuất bản sau chỉnh trang; cần ảnh mới/đúng đoạn bờ. Ảnh 2007 không đại diện hiện trạng hiện nay. |
| Tháp/Quảng trường Tam Thắng | Chưa có ứng viên ảnh được xác minh trong bảng này. | Có thể tìm Google Images/Commons để phát hiện ảnh, nhưng truy trang gốc, kiểm ngày ảnh và quyền; ảnh phối cảnh/thi công không làm ảnh hiện trạng. | Cần ảnh chụp sau khi hoàn thành (2/9/2025 trở đi), địa điểm xác thực và license rõ; nếu thiếu thì chưa dùng ảnh đại diện. |
| Hải đăng | [BrightRaven — “Vung Tau lighthouse.JPG”](https://commons.wikimedia.org/wiki/File:Vung_Tau_lighthouse.JPG), 2736×3648, CC BY 3.0 (2012). | Chưa xác minh thêm ảnh cá nhân thứ hai có metadata/licence đầy đủ trong vòng này. | Ảnh dọc, cũ; có thể dùng trang chi tiết nhưng cần ảnh landscape mới hơn cho hero. |
| Mũi Nghinh Phong | [Hoangvantoanajc — “Mũi Nghinh Phong.JPG”](https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong.JPG), 4592×3056, CC BY-SA 3.0 (2010), ảnh nhìn từ tượng Chúa. | Chưa xác minh thêm một ảnh 2–3 có license/tác giả tương đương. | Cảnh đúng vị trí nhưng ảnh cũ; crop cần kiểm tra nội dung/crowd và share-alike. |
| Tượng Chúa Kitô | [Chris Phan — “Statue of Jesus in Vung Tau.jpg”](https://commons.wikimedia.org/wiki/File:Statue_of_Jesus_in_Vung_Tau.jpg), 1600×1200, CC BY-SA 2.0. | [BrightRaven — “Vung Tau Thanh Gioc 2.JPG”](https://commons.wikimedia.org/wiki/File:Vung_Tau_Thanh_Gioc_2.JPG), 2736×3648, Commons page ghi CC BY-SA 3.0 **và GFDL**; đọc điều khoản tại trang trước khi chọn. | Có ít nhất 2 ứng viên; một ảnh 2007 độ phân giải vừa và một ảnh dọc 2012. Cần rà thêm lựa chọn hiện đại. |
| Đồi Con Heo | Chưa tìm được 2 ảnh cá nhân đã xác minh trang license trong lượt này. | Bài VNAT có ảnh gán nguồn VnExpress nhưng chưa kiểm quyền tái sử dụng; không dùng như ảnh free. | Để trống đến khi tìm được ảnh định vị chắc chắn, tránh nhầm với cảnh Núi Nhỏ/Đồi khác. |
| Bạch Dinh | [BrightRaven — “Vung Tau Bach Dinh.JPG”](https://commons.wikimedia.org/wiki/File:Vung_Tau_Bach_Dinh.JPG), 3648×2736, CC BY-SA 3.0 (2012; Commons đồng thời liệt kê GFDL). | [Category:Bạch Dinh](https://commons.wikimedia.org/wiki/Category:B%E1%BA%A1ch_Dinh) có thêm nhiều ảnh mặt ngoài/nội thất nhưng chưa rà trang từng file. | 1 ứng viên đã có metadata, cần tìm thêm 2–3 góc rộng và kiểm nội quy ảnh bên trong di tích. |
| Hòn Bà | [BrightRaven — “Vung Tau Hon Ba.JPG”](https://commons.wikimedia.org/wiki/File:Vung_Tau_Hon_Ba.JPG), CC BY 3.0 (2012; ảnh miếu nhìn từ khu tượng Chúa). | [Willyvu — ảnh Bãi Sau gần Hòn Bà](https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_%C4%91%E1%BA%B9p_V%C5%A9ng_T%C3%A0u_-_Bi%E1%BB%83n_b%C3%A3i_sau_-_G%E1%BA%A7n_H%C3%B2n_B%C3%A0.jpg), CC BY-SA 4.0, 2023. | Hai góc bổ trợ: miếu/đảo và con đường đá khi triều rút. Kiểm nội dung, triều và quyền crop rất cẩn thận. |
| Thích Ca Phật Đài | [Petertan — “Buddha in Vung Tau.JPG”](https://commons.wikimedia.org/wiki/File:Buddha_in_Vung_Tau.JPG), 2448×3264, tác giả dedicate public domain. | Chưa xác minh được ứng viên thứ hai ghi rõ đúng Phật Đài và giấy phép. | Một ảnh dọc, 2008; cần ảnh toàn quần thể hiện đại và cảnh quan lối đi. |
| Hồ Mây | [Trang chính thức Hồ Mây Park](https://homaypark.com/) có gallery ảnh khu điểm đến; quyền dùng lại ảnh cho Dạo Việt chưa nêu/cho phép trong trang đã đọc. | Chưa xác minh ảnh Commons có thể dùng, đúng khu Hồ Mây. | Xin phép hoặc dùng ảnh Commons/stock có điều khoản rõ; không sao chép ảnh site vận hành. |
| Ẩm thực/đời sống | [Long Nguyễn — Pexels, Vũng Tàu skyline](https://www.pexels.com/photo/vung-tau-city-skyline-in-vietnam-18738830/) — ảnh toàn đô thị 3214×2156, Pexels page xác định chụp Vũng Tàu. | [Thien Le Duy — trẻ em trên bãi biển lúc hoàng hôn](https://www.pexels.com/photo/children-playing-on-vung-tau-beach-at-sunset-36820181/), Pexels page ghi địa điểm Vũng Tàu; không phải ảnh ẩm thực. | Chỉ là ảnh địa phương phụ trợ, không thay ảnh cụ thể của món/quán. Cần tìm ảnh món Bánh khọt/đời sống do tác giả chụp và kiểm quyền. |
| Bãi Dứa/Vọng Nguyệt | Chưa có 2 ảnh được xác minh license trong lượt này. | Có thể bắt đầu từ [Commons Category:Vung Tau](https://commons.wikimedia.org/wiki/Category:Vung_Tau), nhưng phải xác minh từng file. | Không lấy ảnh Mũi Nghinh Phong rồi gán chung cho bãi. |
| Đình Thần Thắng Tam | Chưa tìm đủ ảnh định vị và license minh bạch. | Có thể phát hiện qua Google Images, nhưng phải truy nguồn gốc, quyền/tác giả; không dùng ảnh báo như ảnh tự do. | Ảnh lịch sử có thể dùng nếu chính xác, đẹp và tái sử dụng được; kiểm quyền hiện vật/nghi lễ nếu cần. |

**Không tải ảnh** từ link original ở Commons, không đưa ảnh vào `images/`, không tạo bản crop/thumbnail và không thay đổi website ở giai đoạn nghiên cứu này.

## Nội dung trải nghiệm cho 8 địa danh ưu tiên

Các câu dưới đây là **gợi ý biên tập của Dạo Việt**, không phải lời xác nhận về dịch vụ. Điểm khác biệt được chủ ý tách để tránh cùng một khuôn “check-in/ngắm cảnh”. Dữ kiện cụ thể có chú thích nguồn và mốc kiểm tra; khoảng trống vẫn cần xác minh.

| Địa danh | Vì sao đến / điểm khác biệt | Trải nghiệm gợi ý của Dạo Việt | Chuẩn bị và lưu ý |
|---|---|---|---|
| Bãi Sau | Nhịp sống nghỉ dưỡng bên biển: bãi tắm dài, khách sạn/dịch vụ và hoạt động bờ biển; khác Bãi Trước thiên về dạo phố ven biển. | Chọn một đoạn bờ phù hợp, dạo hoặc tắm ở khu được phép; quan sát nhịp biển thay vì hứa hẹn hoạt động cụ thể. | Ảnh chỉ dùng hiện trạng mới sau chỉnh trang; kiểm cờ/cứu hộ, sóng và thời tiết ngay ngày đi. Tin địa phương 4/2025 nói về cứu hộ/dòng rip, không phải cảnh báo hiện hành. Không công bố giờ/giá bãi tắm chung. |
| Bãi Trước | Đi chậm giữa thành phố và biển; trải nghiệm promenade/đời sống đô thị, khác Bãi Sau tập trung nghỉ biển. | Dạo theo đoạn bờ, dừng quan sát đô thị/biển; quán cụ thể chỉ đưa khi đã kiểm tra hoạt động. | Không quảng bá như điểm tắm an toàn nếu chưa có căn cứ. Ảnh đại diện cần đúng bối cảnh hiện tại và điểm cụ thể, không gán ảnh từ Bãi Sau. |
| Tháp và Quảng trường Tam Thắng | Diện mạo Vũng Tàu hiện đại, công trình công cộng mới; khác kiến trúc lịch sử của Bạch Dinh/Đình Thắng Tam. | Quan sát cụm tháp, chất liệu/nhịp cột và không gian quảng trường; sự kiện/nhạc nước chỉ ghi nếu lịch chính thức xác nhận. | Ảnh hiện trạng phải chụp/đăng sau khi hoàn thành, không dùng phối cảnh hoặc ảnh thi công làm ảnh hiện tại. Khánh thành 2/9/2025; 143 trụ, cao 4,55–34,25m theo SGGP 1/9/2025 và Tin nhanh chứng khoán 5/9/2025, kiểm tra nguồn 12/12/2026. Giờ, tiện ích đang mở và tiếp cận chưa xác minh. |
| Hải đăng | Dấu ấn hàng hải và góc nhìn từ trên cao; khác viewpoint tự nhiên ở Nghinh Phong. | Tìm hiểu lịch sử công trình và quan sát đường bờ từ điểm được phép; không hứa được vào tháp khi chưa xác minh. | Đường dốc, nắng và quyền vào nội thất cần kiểm tra. Mốc giờ/giá hiện hành chưa có xác nhận quản lý; không dùng thông tin du lịch cũ như lịch hiện tại. |
| Mũi Nghinh Phong | Khám phá địa hình nơi đất liền gặp biển; khác bãi tắm đô thị và điểm nhìn có lối kiểm soát. | Đi bộ quan sát địa hình, gió, đường bờ và cảnh quan; tránh biến mép đá thành “điểm check-in” được khuyến khích bất chấp an toàn. | Xác minh lối mở, sóng/gió/mưa; không xuống nước nếu không có khu tắm được phép. Pin, giờ, giá chưa xác minh. |
| Tượng Chúa Kitô Vua | Hành trình lên cao kết hợp kiến trúc tôn giáo; khác tháp/quảng trường hiện đại và hải đăng hàng hải. | Nếu đủ sức khỏe và điều kiện mở cửa, xem kiến trúc/tầm nhìn; giới thiệu ý nghĩa tôn giáo một cách tôn trọng, không ép leo. | VNAT bài 2024 nêu tượng cao 32m, sải tay 18,4m, 133 bậc trong tượng, hơn 800 bậc ngoài và giờ 7:00–17:00; đã tra lại 12/12/2026 nhưng dữ kiện vận hành vẫn cũ, cần đơn vị quản lý xác nhận. Chuẩn bị giày, nước; xác minh nội quy/trang phục/khả năng tiếp cận. |
| Bạch Dinh | Dấu tích lịch sử qua kiến trúc; khác di sản tín ngưỡng và kiến trúc mới. | Quan sát kiến trúc, tư liệu trưng bày và quan hệ cảnh quan với Bãi Trước khi khu vực mở cửa cho phép. | VNAT 2024 nêu công trình Pháp cuối thế kỷ 19, 3 tầng, khoảng 25m dài/19m cao và giờ 7:30–17:30; các chi tiết/giờ phải đối chiếu hồ sơ di tích/đơn vị quản lý hiện hành. Tin địa phương 2025 nêu 15.000đ nhưng không xác nhận giá hiện tại. Kiểm bậc dốc, nội quy ảnh và khả năng tiếp cận. |
| Đình thần Thắng Tam | Bản sắc và tín ngưỡng cư dân làng biển; khác điểm kiến trúc thuộc địa/điểm tôn giáo mang tính biểu tượng. | Tìm hiểu không gian đình, Lăng Ông và Miếu Bà nếu ban quản lý cho phép; ghé thăm yên tĩnh, ưu tiên diễn giải bối cảnh cư dân biển thay vì biến nghi lễ thành màn trình diễn. | VietnamNet 11/8/2025 dẫn Ban quản lý: đình gắn lịch sử cộng đồng Thắng Tam, các khu nối tiếp, và các lễ hội; tra ngày 12/12/2026. Năm khởi dựng, hồ sơ công nhận, lịch lễ chi tiết phải xác minh nguồn di tích/ban quản lý vì các trang thứ cấp bất nhất. Chưa xác nhận giờ, giá, quy định ảnh/ăn mặc/tiếp cận. |

## Phân nhóm và quy tắc dữ liệu (định hướng, chưa triển khai)

- Một POI được gắn nhiều nhóm trải nghiệm; chưa bắt buộc `primary group`.
- Danh sách tổng hợp phải unique theo ID (mỗi ID đúng một lần); bộ lọc nhóm có thể trả cùng POI trong nhiều nhóm phù hợp.
- Nếu được duyệt về sau, đây là quy tắc dữ liệu/hiển thị để kiểm thử, không phải giao diện cần làm hiện tại. Không tạo UI hay data JS trong nghiên cứu này.
- Nhãn nhóm chỉ là gợi ý nghiên cứu ở phần 1; bộ nhóm/tên cuối cùng cần người dùng/chủ dự án duyệt.

## Hình ảnh: tiêu chí hiện trạng và quyền

- **Tháp/Quảng trường Tam Thắng, Bãi Sau, Bãi Trước:** ảnh đại diện phải phản ánh đúng hiện trạng phù hợp nội dung tại thời điểm xuất bản. Loại ảnh phối cảnh, thi công hoặc ảnh trước khi chỉnh trang/công trình hoàn thành nếu dùng để thể hiện diện mạo hiện tại. Ghi ngày chụp/đăng, nguồn, tác giả, license/quyền và xác nhận đúng địa điểm; nếu không xác minh được thì chưa dùng ảnh đại diện.
- **Địa danh lịch sử:** ảnh cũ có thể phù hợp nếu hình ảnh vẫn chính xác, chất lượng tốt và quyền tái sử dụng rõ. Ghi rõ ảnh lịch sử/niên đại khi dễ gây hiểu nhầm.
- Google Images chỉ dùng để khám phá ứng viên; phải truy về trang gốc và kiểm tra tác giả, license/điều kiện sử dụng và quyền liên quan. Kết quả tìm kiếm không phải giấy phép.
- Bảng ảnh hiện có **không xác nhận** ảnh đáp ứng yêu cầu cập nhật của Bãi Sau/Bãi Trước/Tam Thắng; chưa tìm đủ 2–3 ảnh được xác minh cho từng POI. Để trống ảnh đại diện còn tốt hơn dùng sai hiện trạng. Không tải/tích hợp hàng loạt.

## Kiến trúc và các quyết định sản phẩm đang mở

Tái sử dụng nhận diện thương hiệu và thành phần Đà Lạt phù hợp là hướng đánh giá, không đồng nghĩa dùng nguyên renderer/schema/registry ảnh. Chưa có bằng chứng renderer, schema hoặc attribution system hỗ trợ đa địa phương; phải kiểm thử từng phần sau khi scope được duyệt. Khi sang triển khai, Google Maps là ưu tiên, dựa trên tọa độ lối vào đã xác minh và có fallback. Tour 3D, bản đồ tổng hợp và lịch trình tự động **chưa được quyết định**, không mặc định trong phạm vi.

## 7. Dữ liệu chưa xác minh được

1. Tọa độ entrance/visitor pin đáng tin cho Bãi Sau, Bãi Trước, Đồi Con Heo, Mũi Nghinh Phong, Bạch Dinh, Thích Ca Phật Đài, Hòn Bà và cổng Hồ Mây. Geotag ảnh Commons là điểm máy ảnh chụp, không thay thế pin cổng.
2. Địa chỉ hành chính sau sắp xếp địa giới 2025 và tên đơn vị quản lý hiện tại; báo cũ dùng phường/quận/tỉnh trước sắp xếp. Không chuẩn hóa địa chỉ hiện hành bằng cách suy luận.
3. Giờ/giá mới nhất có xác nhận trực tiếp cho tượng Chúa, Hải đăng, Bạch Dinh, Thích Ca Phật Đài, các bãi biển và điểm tự nhiên. Với Bạch Dinh báo địa phương có giá 15.000đ từ 2025; trang VNAT 2024 nêu lịch giờ, nhưng cả hai phải kiểm tra lại.
4. Bãi Sau: trạng thái hoàn tất chỉnh trang, các đoạn đang mở, khu cứu hộ/cờ hiệu, vệ sinh công cộng, tiếp cận cho người khuyết tật và các thay đổi cuối tuần.
5. Hòn Bà: lịch thủy triều theo ngày tại đúng lối đá, biên độ/thời gian an toàn đi và về, điều kiện thời tiết, đầu mối cứu hộ/ban quản lý và việc có cần xin phép/đóng mở.
6. Hải đăng: có mở nội thất cho khách hay chỉ cho phép đi đường quanh ngọn; giờ, phí gửi xe, điểm bắt đầu đường dốc.
7. Bạch Dinh và Thích Ca Phật Đài: khu vực được phép vào, ảnh chụp/flash, đường bậc thang/khả năng tiếp cận, lịch lễ và ngày đóng cửa.
8. Đồi Con Heo/Mũi Nghinh Phong: ranh giới công cộng, tình trạng thi công/đóng lối, lan can, nguy cơ trượt/ngã, hướng dẫn an toàn và hoạt động tắm biển ở Vọng Nguyệt.
9. Hồ Mây: chính sách giá chính thức áp dụng (giá quầy/online, ngày thường/lễ, gói bao gồm), vận hành cáp treo, trò chơi đang hoạt động và phù hợp độ tuổi/thể lực.
10. Thời lượng tham quan, đường di chuyển thực tế, thời điểm đông và kết hợp cụm điểm cần quan sát/đi thử; hiện chưa có nghiên cứu người dùng/thực địa.
11. Ảnh: ảnh hiện đại, ảnh bối cảnh cụ thể của phần lớn điểm; quyền thương mại, quyền nhân thân, điều khoản share-alike khi chỉnh sửa và xác nhận ảnh có đúng điểm không. Không có ảnh nào ở bảng trên được coi là đã được chọn.
12. Món/quán địa phương: nguồn đáng tin để nêu tên quán, giờ, giá, vệ sinh và khả năng hoạt động hiện tại.

## 8. Rủi ro và quyết định còn chờ

- **Phạm vi địa danh:** danh sách 8 ưu tiên + 2 dự phòng đã được chủ dự án xác nhận (mục 4); các điểm nghiên cứu mở rộng không thuộc phạm vi này.
- **Nguồn lịch sử/kỹ thuật:** đối chiếu hồ sơ di tích, đơn vị quản lý hoặc hồ sơ công trình; bài báo có thể tóm lược/khác nhau. Đình Thắng Tam cần xác minh niên đại, cấp xếp hạng và lịch lễ qua hồ sơ/ban quản lý.
- **Vận hành:** giờ/giá/nội quy, access và khả năng tiếp cận có thể đổi; không công bố nếu thiếu nguồn hiện hành và ngày kiểm tra sát lúc xuất bản.
- **An toàn biển/địa hình:** cảnh báo phải theo ngày và nguồn tại chỗ; nội dung tĩnh không thay thế cứu hộ. Hòn Bà còn rủi ro triều cao và không nằm trong 8+2.
- **Ảnh:** chưa có ảnh được phê duyệt; ưu tiên cập nhật Bãi Sau/Bãi Trước/Tam Thắng. Kiểm quyền từng asset, kể cả quyền với công trình/hiện vật và điều khoản license.
- **Phân nhóm:** nguyên tắc many-to-many và unique ID khi xem toàn bộ đã thống nhất; taxonomy cuối, schema và UI chưa quyết định/không làm trong Giai đoạn 1.
- **Địa giới/tên:** dùng tên quen thuộc cho POI trong nội dung nghiên cứu; xác minh địa chỉ hành chính mới trước khi xuất bản.
- **Kiến trúc:** tái dùng nhận diện/thành phần phù hợp; không giả định renderer, schema hoặc hệ thống ghi công ảnh đa địa phương. Google Maps là ưu tiên ở bước triển khai; tour 3D, bản đồ tổng hợp, lịch trình tự động chưa quyết định.

## 9. Nguồn đã tham khảo

### Du lịch, lịch trình, điểm đến

- [Vietnam National Authority of Tourism — What to do in Vung Tau in 48 hours?](https://vietnamtourism.gov.vn/en/post/19933) — nguồn chủ đạo về lịch trình 48 giờ, Bánh khọt, bãi biển, Christ statue/Bạch Dinh; giờ được ghi trong bài xuất bản 2024, cần tái xác minh.
- [Vietnam National Authority of Tourism — Ba Ria–Vung Tau: New destination for visitors](https://vietnamtourism.gov.vn/en/post/13849) — Đồi Con Heo, cảnh nhìn và gợi ý đường vào; nội dung cũ, chỉ dùng phát hiện ứng viên.
- [Báo Bà Rịa–Vũng Tàu — Hai ngày rong ruổi ở Vũng Tàu](https://www.baobariavungtau.com.vn/du-lich/202407/hai-ngay-rong-ruoi-o-vung-tau-1016664/index.htm) — các bãi, Bãi Vọng Nguyệt, Hồ Mây, bảo tàng, Long Sơn.
- [Báo Bà Rịa–Vũng Tàu — Bãi Sau sẵn sàng đón khách dịp lễ 30/4](https://baobariavungtau.com.vn/du-lich/202504/bai-sau-san-sang-don-khach-dip-le-304-15-1040134/index.htm) — cảnh báo dòng Rip/ao xoáy và quy trình cứu hộ theo thời điểm bài báo 2025.
- [Báo Bà Rịa–Vũng Tàu — Du khách đổ về điểm du lịch tâm linh dịp tháng Giêng](https://www.baobariavungtau.com.vn/du-lich/202502/du-khach-do-ve-diem-du-lich-tam-linh-dip-thang-gieng-1034318/) — Hòn Bà phụ thuộc triều rút; không dùng lịch lễ làm lịch đi bộ.
- [Báo Bà Rịa–Vũng Tàu — Miễn phí vé Bảo tàng và Bạch Dinh dịp 18/5](https://baobariavungtau.com.vn/xa-hoi/202505/mien-phi-ve-tham-quan-nha-bao-tang-va-di-tich-bach-dinh-vao-ngay-185-1042822/index.htm) — thông tin giá được trích năm 2025, không phải giá hiện hành đã xác nhận.
- [Báo Bà Rịa–Vũng Tàu — Quy hoạch Núi Lớn–Núi Nhỏ](https://baobariavungtau.com.vn/kinh-te/202410/nui-lon-nui-nho-se-la-diem-nhan-cua-vung-tau-1022858/index.htm) — quy hoạch và mạng điểm, không thay thông tin mở cửa cụ thể.

### Bổ sung sau phản biện — nguồn cụ thể cho kiến trúc/lịch sử

- [Báo Sài Gòn Giải Phóng — “Tháp Tam Thắng Vũng Tàu – kỷ lục thần tốc trong 75 ngày”](https://www.sggp.org.vn/thap-tam-thang-vung-tau-ky-luc-than-toc-trong-75-ngay-post811202.html), 1/9/2025 — khánh thành, 143 trụ, khoảng cao 4,55–34,25m và ý tưởng thiết kế; kiểm tra trang 12/12/2026. Dữ liệu báo chí, cần đối chiếu hồ sơ công trình nếu cần độ chính xác kỹ thuật.
- [Tin nhanh Chứng khoán — thông tin khánh thành Quảng trường Tam Thắng](https://www.tinnhanhchungkhoan.vn/bieu-tuong-moi-cua-vung-tau-duoc-kien-tao-boi-sun-group-va-nhan-tai-kien-truc-chau-au-post376061.html), 5/9/2025 — mô tả công trình/tiện ích; không xác nhận tiện ích đang vận hành hôm nay. Kiểm tra 12/12/2026.
- [VietnamNet — “Ngôi đình hơn 200 tuổi gắn với lịch sử khai phá vùng biển nổi tiếng Việt Nam”](https://vietnamnet.vn/ngoi-dinh-hon-200-tuoi-gan-voi-lich-su-khai-pha-vung-bien-noi-tieng-viet-nam-2430305.html), 11/8/2025 — thông tin lịch sử/kiến trúc có dẫn Ban quản lý; kiểm tra 12/12/2026. Là nguồn báo chí, chưa thay hồ sơ di tích/trao đổi trực tiếp Ban quản lý.

### Đơn vị vận hành

- [Hồ Mây Park — trang chính thức](https://homaypark.com/) — trang vận hành, mô tả dịch vụ, giờ và giá theo gói hiển thị lúc tra cứu. Giá/ưu đãi cần kiểm tra lại khi xuất bản và đúng ngày sử dụng.

### Nguồn ảnh và điều khoản

- Các trang file Wikimedia Commons đã ghi trực tiếp tại bảng ảnh cho từng photographer/license.
- [Wikimedia Commons — Reusing content outside Wikimedia](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) — phải đọc license từng tệp, ghi tác giả/đường dẫn/license và kiểm các hạn chế khác.
- [Pexels — Vũng Tàu city skyline, Long Nguyễn](https://www.pexels.com/photo/vung-tau-city-skyline-in-vietnam-18738830/) và [Pexels — Vũng Tàu beach sunset, Thien Le Duy](https://www.pexels.com/photo/children-playing-on-vung-tau-beach-at-sunset-36820181/) — chỉ là ảnh vùng/khung cảnh, không ảnh đại diện đúng từng POI; kiểm điều khoản từng asset trước khi sử dụng.

## Kết luận nghiên cứu sau phản biện

Giai đoạn 1 hoàn tất với phạm vi 8 ưu tiên + 2 dự phòng như mục 4. Nội dung vận hành/ảnh còn cần xác minh trước khi xuất bản. Dừng nghiên cứu Giai đoạn 1 tại đây; việc tiếp theo là thiết kế mô hình dữ liệu Vũng Tàu khi chủ dự án giao nhiệm vụ. Chưa tự triển khai giai đoạn tiếp theo.
