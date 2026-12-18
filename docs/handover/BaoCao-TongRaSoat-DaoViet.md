# Báo cáo tổng rà soát Dạo Việt — trạng thái giữa chừng

**Ngày cập nhật:** 12/12/2026 (UTC)  
**Thời gian ghi nhận:** khoảng 15:32–15:59 UTC (ước tính 27 phút, theo mốc log preview đầu tiên và thời điểm cập nhật báo cáo; không phải bộ đếm thời gian hoạt động liên tục).  
**Phạm vi yêu cầu:** tổng rà soát nội dung, hình ảnh, điều hướng và trải nghiệm; chỉ ba địa danh VIỆC 3 đợt 1, không viết sáu địa danh còn lại.  
**Nhánh:** `arena/6025a152-daoviet`; không chuyển nhánh.  
**Trạng thái:** ĐÃ THỰC HIỆN MỘT PHẦN — chưa đủ tiêu chí hoàn tất/ nghiệm thu. Không commit, push hoặc mở PR.

## 1. Tóm tắt và giới hạn quan trọng

Đã đọc trạng thái Git và các thay đổi chưa commit trước khi sửa. Preview/working tree dùng đúng gốc repository (không ghi đường dẫn máy cục bộ trong tài liệu); các sửa đổi chưa commit từ VIỆC 3 đợt 1 được giữ nguyên. Đã rà HTML/CSS/JS/data của `index.html`, `dalat.html`, `dalat-3d.html`, trang chi tiết và xem trực tiếp các ảnh WebP đang dùng bằng trình xem workspace. Môi trường hiện không có Chromium/Chrome/Firefox/Playwright/Selenium; không chụp ảnh kiểm thử và không tuyên bố đã kiểm thử giao diện. Kết nối ngoài sandbox chỉ cho phép một tập host không gồm Wikimedia, Tripadvisor, Pexels, dalat.vn hay Wikipedia; do đó không thể mở trang nguồn/đánh giá, xác minh giấy phép, đọc review hoặc cập nhật dữ kiện từ các trang đó trong lượt này. Đây là lý do chính khiến đợt rà soát chưa hoàn tất.

## 2. Các chỉnh sửa đã thực hiện

- Cập nhật câu phụ ở hero `dalat.html` và hero `dalat-3d.html` thành đúng câu đã chốt: **“Sáng săn mây, chiều dạo hồ, tối nghe phố thở”**.
- Bổ sung nút điều hướng riêng **“Trang chủ Dạo Việt” → `index.html`** trên hành trình 3D; giữ nút **“← Các địa danh Đà Lạt” → `dalat.html`**.
- Điều chỉnh ảnh thẻ hành trình 3D về tỷ lệ 16:9 theo tệp ảnh gốc (trước đó cố định chiều cao 185/148/112/104px, làm crop dọc đáng kể); ảnh thẻ Đà Lạt cũng dùng khung 16:9. Ảnh hero chi tiết đổi sang tỷ lệ 16:9, tránh crop ngang ảnh gốc 16:9.
- Loại bỏ các khối **Phản hồi du khách** của ba địa danh: trong phiên này không truy cập được trang đánh giá để đọc mẫu thực tế theo yêu cầu. Không giữ điểm số/số lượt hay tóm lược chưa tái xác minh.
- Viết lại một số đoạn mùa/khung giờ, đông-vắng, góc nhìn và thông tin thực tế của ba địa danh để loại bỏ câu kiểu “chưa tìm thấy nguồn”, “trang không đưa ra”, “nguồn được dẫn…” và tập trung vào lời khuyên khách có thể dùng. Không thêm sáu địa danh đợt 2/3.
- Xóa ghi chú nội bộ được render trên trang chi tiết (“ý kiến cá nhân…”, “gợi ý được ghi riêng…”, “dữ kiện vận hành chưa xác minh…”); bỏ dòng kỹ thuật “Đã chuyển WebP/crop để hiển thị” khỏi credit ảnh.
- Chỉnh vùng chạm liên kết ghi công tối thiểu 44px; các nút hero hiện có có padding đủ cho vùng bấm 44px. Nút trên thanh điều hướng 3D vốn có chiều cao tối thiểu 44px.
- Texture ảnh khung 3D chưa đặt anisotropy. Đặt anisotropy tối đa 4 trên desktop/2 trên thiết bị yếu, chỉ tại texture; giữ nguyên camera, đường bay, chuyển động, sương mù và thiết lập mipmap mặc định.
- Giữ cảnh báo quyền ảnh hiển thị ở cuối trang 3D; không xóa cảnh báo trong khi nguồn/điều kiện sử dụng chưa được xác minh.

## 3. Đối chiếu sáu vấn đề đã biết

| # | Trạng thái trước sửa / nguyên nhân theo mã nguồn | Cách xử lý và kết quả hiện tại | Giới hạn |
|---|---|---|---|
| 1. Crop mất chủ thể | Ảnh gốc 16:9 nhưng thẻ tour đặt height cố định 185px và các breakpoint còn giảm thấp hơn; hero chi tiết đặt 4:3. `object-fit: cover` vì vậy cắt ảnh. | Chuyển thẻ 3D, thẻ Đà Lạt về 16:9; hero chi tiết về 16:9. Đã xem ảnh thực: chủ thể ở các ảnh 9 địa danh vẫn nằm trong frame nguồn. | Chưa xem render desktop/mobile trong browser; cần xác nhận bằng screenshot thực tế.
| 2. Ảnh khung 3D mờ | Ảnh texture dùng 800×450; `makeFrame` đặt ảnh trên mặt phẳng chéo nhưng không đặt anisotropy. Mipmap được để mặc định Three.js. Fog là `THREE.Fog(…, 8, 55)`. | Thêm anisotropy giới hạn 4/2; không đổi camera/mipmap/fog. | Chưa đo trực quan mức cải thiện. Fog và độ phân giải ảnh vẫn có thể ảnh hưởng khi nhìn xa; không chỉnh thêm nếu chưa thấy lỗi thật trên browser.
| 3. Ảnh bị che khi bấm mũi tên | Listener `keydown` toàn cục gọi `goTo()` với ArrowUp/Down, chủ ý chuyển mốc nội dung/cảnh. | Không đổi logic camera/điều hướng đã nghiệm thu. Mã đang neo tâm thẻ; chưa tìm thấy bằng chứng tĩnh rằng ảnh bị lớp phủ che bởi sự kiện riêng. | Chưa kiểm thử tương tác trên browser nên chưa thể kết luận lỗi đã tái hiện hay đã hết; cần xác minh trực quan.
| 4. Deep-link `#lm-n` lệch | Có xử lý trong `js/main.js`: tính neo theo tâm thẻ và căn lại fragment trong tối đa 1,2 giây sau load. | Cơ chế đã có từ trước, giữ nguyên vì chưa có kiểm thử cho thấy lỗi còn tồn tại. | Chưa đo sai số pixel trên desktop/mobile; không báo là đã được browser xác nhận.
| 5. Câu phụ cũ | Hai hero có câu phụ khác nhau trước sửa; title/meta có cụm “thành phố ngàn thông” nhưng không phải câu phụ. | Hai hero hiển thị đúng câu bắt buộc; grep xác nhận cụm cũ không còn ở vị trí hero/footer được yêu cầu. | Chưa chụp screenshot.
| 6. Link credit/nút hero nhỏ | Link credit là inline text, không có min-height; nút hero dùng padding nhưng chưa khai báo target cụ thể. | Link credit được đặt min-height 44px ở stylesheet thương hiệu/tour/chi tiết; nút nav 3D min-height 44px; nút hero có padding dọc >= 24px. | CSS tĩnh đã kiểm tra, chưa đo vùng chạm thực tế trên browser/điện thoại.

## 4. Hình ảnh — kiểm tra trực quan tại workspace, nhưng chưa xác minh nguồn web

Đã xem 9 ảnh phụ `images/<id>-2.webp` của tour 3D và ảnh chính của ba trang chi tiết. Chủ thể nhìn thấy đúng chủ đề địa danh; ảnh gốc/ảnh hiển thị có kích thước khoảng 1000×562 hoặc 700×394; texture `images/tex/*.webp` là 800×450. Tỷ lệ đồng nhất 16:9. Các file texture là biến thể ảnh trong repo, nhưng chưa xác minh lịch sử chỉnh sửa/crop hoặc tính phù hợp với giấy phép.

Bảng dưới ghi đúng **thông tin credit đang khai báo trong repo**, không phải kết quả xác minh độc lập. Tình trạng tác giả/trang nguồn/giấy phép của tất cả mục: **CHƯA XÁC MINH trong phiên này**. Trang nguồn nêu là link đang có trong footer/mã nguồn; không thể truy cập theo giới hạn network hiện hành.

| Địa danh | Tệp đang dùng (ảnh chính; ảnh phụ 3D; texture) | Credit/điều kiện đang khai báo trong repo (chưa xác thực) | Trang nguồn đang được dẫn |
|---|---|---|---|
| Hồ Xuân Hương | `images/xuanhuong.webp`; `images/xuanhuong-2.webp`; `images/tex/xuanhuong.webp` | Diane Selwyn / CC BY-SA 3.0; biến thể -2 ghi Public domain | Wikimedia Commons: `Xuan_Huong_Lake_14.jpg`, `Xuan_Huong_Lake_07.JPG` |
| Quảng trường Lâm Viên | `images/lamvien.webp`; `images/lamvien-2.webp`; `images/tex/lamvien.webp` | Damian Vo / CC BY-SA 2.0; biến thể -2: EA / CC BY-SA 4.0 | Wikimedia Commons: trang file của Damian Vo và `Lâm_Viên_Đà_Lạt.JPG` |
| Langbiang | `images/langbiang.webp`; `images/langbiang-2.webp`; `images/tex/langbiang.webp` | Bem photography / CC BY 2.0; biến thể -2: Damian Vo / CC BY-SA 2.0 | Wikimedia Commons: `Trên_Đỉnh_Langbiang_(9264489773).jpg`, `Langbiang_Mountain_(August_6,_2018)_(30157438818).jpg` |
| Cầu Đất | `images/caudat.webp`; `images/caudat-2.webp`; `images/tex/caudat.webp` | ℍmoong / CC BY 2.0 cho hai ảnh | Wikimedia Commons: hai trang file Cầu Đất tháng 11/2011 đang dẫn trong `index.html` |
| Ga Đà Lạt | `images/ga.webp`; `images/ga-2.webp`; `images/tex/ga.webp` | calflier001 / CC BY-SA 2.0; Diane Selwyn / Public domain | Wikimedia Commons: `DA_LAT_GA_VIETNAM_JAN_2012_(6964311027).jpg`, `Da_Lat_train_station_02.JPG` |
| Dinh Bảo Đại | `images/dinh.webp`; `images/dinh-2.webp`; `images/tex/dinh.webp` | Sandra Cohen-Rose and Colin Rose / CC BY-SA 2.0 cho cả hai | Wikimedia Commons: hai trang file Dinh III đang dẫn trong `index.html` |
| Thác Datanla | `images/datanla.webp`; `images/datanla-2.webp`; `images/tex/datanla.webp` | Du Tran / CC BY 2.0; Prenn / CC BY-SA 3.0 | Wikimedia Commons: `Datanla_Waterfall_1.jpg`, trang file Thác Datanla đang dẫn trong `index.html` |
| Crazy House | `images/crazy.webp`; `images/crazy-2.webp`; `images/tex/crazy.webp` | ruben i / CC BY 1.0 và CC BY 2.0 | Wikimedia Commons: `Hang_Nga_guesthouse_01.jpg`, `Hang_Nga_guesthouse_03.jpg` |
| Thiền viện Trúc Lâm | `images/truclam.webp`; `images/truclam-2.webp`; `images/tex/truclam.webp` | Diane Selwyn / Public domain được khai báo cho cả hai | Wikimedia Commons: `Truc_Lam_Zen_Monastery_14.jpg`, `Truc_Lam_Zen_Monastery_22.JPG` |

Ảnh hero còn có `images/langbiang-hero.webp` (1600×900) / `images/langbiang-hero-sm.webp` (900×506), credit trong `dalat.html` ghi Damian Vo, CC BY-SA 2.0; ảnh bìa trang chủ gồm `images/dalat-dawn.webp`, `images/dalat-dawn-tall.webp`, `images/dalat-dawn-3d.webp`, `images/dalat-dawn-3d-sm.webp` và ảnh dự phòng, credit Pexels/Quang Nguyen Vinh hoặc Phi Long theo HTML. Các nguồn/giấy phép này cũng **chưa xác minh trực tiếp**. Cảnh báo khách truy cập vẫn được giữ trên chân trang 3D; đề xuất giữ tới khi xác minh xong. Chưa thay ảnh vì chưa có căn cứ về ảnh nào cần thay và chưa thể xác nhận ảnh thay thế.

## 5. Nội dung, đánh giá, và UX chưa hoàn tất

- Ba phần review đã bỏ để không đăng tóm tắt review chưa thể đọc/xác minh ở lượt này. Không triển khai tính năng đánh giá người dùng.
- Nội dung ba địa danh có một số câu đã biên tập lại; các số liệu lịch sử/địa lý và các nguồn có sẵn từ đợt trước vẫn cần mở nguồn, đối chiếu lại trước khi coi là nội dung xuất bản đã xác minh. Không bổ sung giờ/giá mới.
- Chưa rà soát từng dòng nội dung trên toàn bộ trang chủ/Đà Lạt/tour 3D; các tuyên bố tiếp thị như “ảnh thật”, “đúng giờ, đúng mùa”, “con số trước khi đi” cần đối chiếu với dữ liệu thực tế.
- Link qua lại hiện có breadcrumb và nút điều hướng; ba trang chi tiết giữ `from=3d` quay lại đúng hash theo JS đã có. Chưa xác nhận scroll restoration trên browser.
- Không có browser trong môi trường: không kiểm tra overflow, clipping, desktop 1366×768, mobile 390×844, console/network, vùng bấm đo thực, hay chụp screenshot. Không dùng Node VM/thử cú pháp thay cho kiểm thử giao diện.

## 6. Tệp đã tạo/sửa và UPLOAD

**Tệp website được chỉnh trong đợt tổng rà soát này:**
`dalat.html`, `dalat-3d.html`, `css/brand.css`, `css/home.css`, `css/style.css`, `css/diadanh.css`, `data/dalat.js`, `js/diadanh.js`, `js/main.js`.

`UPLOAD/` đã được tạo với cấu trúc nguyên bản cho toàn bộ tệp website còn thay đổi chưa commit thuộc VIỆC 3 đợt 1 và lượt rà soát này: `UPLOAD/dalat.html`, `UPLOAD/dalat-3d.html`, `UPLOAD/diadanh.html`, `UPLOAD/css/brand.css`, `UPLOAD/css/home.css`, `UPLOAD/css/style.css`, `UPLOAD/css/diadanh.css`, `UPLOAD/data/dalat.js`, `UPLOAD/js/diadanh.js`, `UPLOAD/js/main.js`. `diadanh.html` được đưa vào vì nó là tệp mới của VIỆC 3 đợt 1 và vẫn là một phần của thay đổi triển khai hiện có; không phải chỉnh sửa mới của lượt tổng rà soát. Đã kiểm tra từng cặp trong danh sách: bản UPLOAD byte-identical với tệp gốc. Không sao chép báo cáo hoặc ảnh kiểm thử vào UPLOAD.

Báo cáo đợt 1 hiện có ở `docs/handover/BaoCao-B3-VIEC3-Dot1.md`; báo cáo giữa chừng này ở `docs/handover/BaoCao-TongRaSoat-DaoViet.md`.

## 7. Kiểm tra đã chạy và chưa chạy

- Đã chạy `node --check` cho `js/main.js`, `js/diadanh.js`, `data/dalat.js` — đạt.
- Python `HTMLParser` đọc được `index.html`, `dalat.html`, `dalat-3d.html`, `diadanh.html` — đạt (không thay thế validator/browser).
- `git diff --check` — đạt.
- Dùng ImageMagick `identify` đo ảnh active; ảnh chính 1000×562/563, ảnh phụ 700×394, texture 800×450. Đã xem ảnh qua workspace viewer.
- Chưa chạy browser runtime, chụp ảnh, kiểm tra external links, review sites hay nguồn bản quyền.

## 8. Git, phần còn lại và bước tiếp theo

Nhánh vẫn là `arena/6025a152-daoviet`, `HEAD` không tạo commit mới; thay đổi trước đó vẫn ở working tree. Không commit/push/PR. Sáu địa danh còn lại không được viết dữ liệu.

**Chưa đạt tiêu chí hoàn thành và chưa sẵn sàng nghiệm thu cuối.** Để tiếp tục đúng yêu cầu cần môi trường browser chạy được để chụp hai viewport, cùng khả năng truy cập các trang nguồn (Commons, Pexels, Tripadvisor, dalat.vn và nguồn tham khảo khác). Sau khi có điều kiện đó: kiểm tra từng link/giấy phép và sample review, rà nội dung toàn trang, xác minh các câu/số liệu, chạy desktop/mobile end-to-end, sửa lỗi đã tái hiện, chụp screenshot thực, đồng bộ UPLOAD lần cuối rồi dừng chờ nghiệm thu. Không chuyển sang VIỆC 3 đợt 2/3.

## 9. Cập nhật sau khi nhận tài liệu nghiên cứu bổ sung từ người dùng

**Ngày nghiên cứu do người dùng ghi:** 12/12/2026. **Thời điểm cập nhật báo cáo:** 12/12/2026, 16:38 UTC. Đây là mốc cập nhật, không có bộ đếm thời lượng riêng cho lượt bổ sung nên không ước đoán số phút.

### Dữ kiện và review đã đưa vào nội dung

Áp dụng các kết quả và URL được người dùng cung cấp; chúng được dẫn tại phần “Nguồn tham khảo” cuối từng trang chi tiết. Do môi trường vẫn không truy cập trực tiếp được các host nguồn, trạng thái dưới đây là **được cung cấp trong hồ sơ nghiên cứu của người dùng, chưa được trợ lý mở lại độc lập trong sandbox**:

- **Hồ Xuân Hương:** nội dung cập nhật là vào cửa miễn phí, giờ 00:00–23:59 theo cổng du lịch địa phương; trang liệt kê đi bộ, xe đạp đôi và pedalo. Ghi chú không suy ra dịch vụ thuê là miễn phí và đề nghị hỏi giá riêng. Link: `https://dalat.vn/vi/hoxuanhuong`. Review được tóm tắt có mốc 10/2024, 04/2025 và một số nhận xét năm 2024: có người thích cảnh quan/đi bộ/đạp xe; có người thấy xe cộ ảnh hưởng sự yên tĩnh và giao thông lộn xộn. Link Tripadvisor gắn ngay tại mục review và phần nguồn.
- **Quảng trường Lâm Viên:** nội dung cập nhật là miễn phí, 07:00–22:00, diện tích hơn 72.000 m² theo cổng du lịch địa phương. Không dùng thông tin xây dựng cũ thay cho vận hành, không thêm tuyên bố nhạc nước/sự kiện chưa có link chứng minh. Link: `https://dalat.vn/vi/quangtruonglamvien`. Review tháng 05/2025 nêu vị trí gần hồ, đồ ăn vặt/mua sắm/cà phê; bài cũ hơn có nhắc đông người, không suy ra hiện trạng. Dùng link Tripadvisor tiếng Việt do người dùng gửi.
- **Langbiang:** nội dung ghi khoảng 12 km, 07:00–17:00 và vé tham quan 30.000đ theo cổng du lịch; ghi rõ ngày cập nhật chưa được nêu và khách cần xác nhận trước. Không gộp giá này với xe/dịch vụ khác, không khẳng định có đường mòn miễn phí, không nhầm Langbiang với Langbiang Land. Số liên hệ do người dùng cung cấp được ghi trong trang chi tiết, kèm yêu cầu xác nhận lại. Link: `https://dalat.vn/vi/langbiang`. Review tháng 02/2025 và 04/2024 được diễn đạt là trải nghiệm/cảm nhận riêng, không phải kết luận độc lập; link Tripadvisor được gắn ở cuối trang.

Các tóm tắt review không dùng trích dẫn trực tiếp, số sao hay số lượt. Riêng các trích đoạn Langbiang được cung cấp tập trung vào quan ngại; trang không bịa phần khen để tạo cân bằng giả.

### Ảnh và license sau khi đối chiếu tài liệu bổ sung

Người dùng đã cung cấp trang Commons cụ thể xác nhận thông tin giấy phép của một số **ảnh gốc**. Tệp local và các biến thể `-2`/`tex` đã được xem trực quan; các texture Xuan Huong/Lâm Viên/Langbiang có nội dung tương ứng rõ với ảnh chính cùng địa danh. Tuy vậy, khi không thể tải/đặt cạnh từng trang file Commons, **chưa thể khẳng định các WebP là đúng chính xác ảnh gốc được dẫn** (đặc biệt ảnh phụ/crop) và không sửa credit chỉ theo suy đoán:

- Hồ Xuân Hương: người dùng cung cấp nguồn Diane Selwyn, `Xuan_Huong_Lake_07.jpg` (Public Domain) và `Xuan_Huong_Lake_13.jpg` (CC BY-SA 3.0), cùng một ảnh khác của Lê Minh Phát (CC BY 2.0). Không dùng ảnh Lê Minh Phát để đổi credit của ảnh Diane Selwyn. Mapping giữa `images/xuanhuong.webp` (đang ghi File Lake 14), `images/xuanhuong-2.webp` (đang dẫn Lake 07), và texture vẫn cần đối chiếu trực tiếp; giữ cảnh báo, không thay credit.
- Quảng trường Lâm Viên: nguồn người dùng cung cấp xác nhận trang Damian Vo CC BY-SA 2.0 và EA CC BY-SA 4.0. Các credit hiện tại khớp nguồn khai báo, nhưng match chính xác của hai binary WebP chưa được xác nhận độc lập.
- Langbiang: nguồn người dùng cung cấp xác nhận trang Bem photography CC BY 2.0 và Damian Vo CC BY-SA 2.0. Không tìm thấy bằng chứng đủ để gắn chính xác từng bản WebP/crop với ảnh gốc, nên giữ credit hiện có và cảnh báo.
- Sáu địa danh còn lại và ảnh hero: vẫn chỉ có khai báo nguồn trong repo; nguồn gốc, license, và phép đối chiếu ảnh chưa được độc lập xác minh. Không sửa hoặc thay ảnh.

Cảnh báo ở footer tour 3D được giữ. Tệp không bị thay hoặc chuyển license trong lượt này.

### Tệp cập nhật trong lượt bổ sung

- `data/dalat.js`: cập nhật fact, trải nghiệm, thông tin thực tế, review có mốc tháng/năm và URL nguồn cho ba địa danh; thứ tự nội dung kết thúc bằng nguồn tham khảo.
- `js/diadanh.js`, `css/diadanh.css`: chỉ hiển thị nhãn khen khi có tóm tắt khen; đẩy nguồn tham khảo xuống cuối trang; bảo đảm link nguồn có vùng tối thiểu 44px.
- `dalat.html`, `dalat-3d.html`, `css/style.css`: sửa ba thẻ tóm tắt theo thông tin mới; cập nhật các số liệu 3D và dẫn nguồn/ghi chú cho giá Langbiang.
- Đã đồng bộ các tệp website hiện có vào `UPLOAD/` theo cấu trúc tương ứng. Từng cặp UPLOAD/gốc được xác nhận byte-identical sau cập nhật.
- Cập nhật báo cáo này. Không thêm 6 địa danh còn lại.

### Kiểm tra và hạn chế sau cập nhật

Sau bản cập nhật này đã chạy `node --check js/main.js`, `node --check js/diadanh.js`, `node --check data/dalat.js`, Python `HTMLParser` cho bốn trang, `git diff --check`, kiểm tra danh sách fact/link/review và HTTP 200 trên các trang/tài nguyên liên quan; đạt. Đã đồng bộ 10 cặp tệp website trong `UPLOAD/` và xác nhận byte-identical. HTTP preview chỉ xác nhận phản hồi máy chủ, không thay kiểm thử browser. Browser/screenshots thực tế vẫn chưa có, nên chưa xác nhận 1366×768/390×844, vùng bấm, overflow, hiệu quả anisotropy hay căn hash bằng giao diện. Nguồn external và ảnh gốc Commons chưa được mở trực tiếp trong sandbox.

**Trạng thái:** tiếp tục là công việc giữa chừng, chưa đủ tiêu chí nghiệm thu tổng. Giữ nhánh `arena/6025a152-daoviet`; không commit/push/PR theo ràng buộc trong tài liệu bổ sung của người dùng. Không chuyển sang VIỆC 3 đợt 2/3.

## 10. Cập nhật theo báo cáo đối chiếu bổ sung — 12/12/2026

**Mốc cập nhật:** 16:48 UTC. Không có bộ đếm thời lượng cho lượt này; thời gian được ghi là mốc cập nhật, không ước đoán phút. Phạm vi vẫn ba địa danh đợt 1.

### Đối chiếu bổ sung theo hồ sơ Deep Research và ảnh WebP thực tế

- Đã xem qua viewer workspace ảnh chính, phụ và texture hiện có của Hồ Xuân Hương, Lâm Viên, Langbiang. Đây là nhận diện theo nội dung hình nhìn thấy, **không phải xác minh metadata/license nguồn**. Với nhóm Xuân Hương, ảnh chính/texture cho thấy hồ ban ngày có thuyền, không khớp rõ với trang Lake 14 nếu trang đó là cảnh hoàng hôn; ảnh phụ có bờ hồ, cây và lan can, có thể trùng Lake 07 nhưng chưa đối chiếu file gốc nên chưa kết luận.
- `images/lamvien.webp` và `images/tex/lamvien.webp` có cùng khung cận mái dã quỳ; `images/lamvien.jpg` có góc rộng bao gồm mái dã quỳ và khối atisô, còn `images/lamvien-2.webp` là góc nhìn xa với mái dã quỳ. Không có đủ căn cứ khẳng định các WebP này là đúng file Commons số 29079784067, vì vậy bỏ attribution/licence xác quyết khỏi credit ảnh chi tiết Lâm Viên; ghi rõ “Chưa xác minh” thay vì gán tên/giấy phép. Footer các trang vẫn giữ cảnh báo rằng một số ảnh đang đối chiếu.
- `images/langbiang.webp` là cảnh cao nguyên nhìn từ trên cao, không khớp rõ ảnh Damian Vo `30157438818` (biển chữ LANGBIANG); ảnh phụ `langbiang-2.webp` là panorama thung lũng, cũng không khớp ảnh biển chữ. Texture trùng nội dung với ảnh chính. Credit ở trang chi tiết được đặt về “Chưa xác minh”; không gán tác giả/license dựa vào tên địa danh hay cảnh tương tự.
- Đã bỏ tổng hợp review Lâm Viên và khối “đông/vắng” dựa trên review chưa xác định được. Giữ nội dung Langbiang về lối bên phải cổng rõ là lời kể cá nhân, không phải chỉ dẫn vận hành. Giữ riêng Rachel H (04/2025) về tiếng xe và BrockleyPhil (03/2024) về accessibility Hồ Xuân Hương, không trộn thành một nhận xét.
- Pexels: chưa mở trang từng ảnh; không sửa thành CC0 hay khẳng định license cụ thể ngoài tên Pexels License. Giữ nguyên cảnh báo bản quyền ở tour.
- Điều chỉnh credit trong `data/dalat.js`, footer credit ở `index.html`, `dalat.html`, `dalat-3d.html`; renderer `js/diadanh.js` cho phép nguồn/license chưa xác minh hiển thị mà không tạo link rỗng. Nội dung ba địa danh vẫn dựa trên báo cáo người dùng cung cấp; không xác minh độc lập các trang web nguồn.
- Đã cập nhật số thứ tự một số mục, bỏ nội dung Lâm Viên không có căn cứ cụ thể. Gợi ý trải nghiệm được giữ dưới nhãn rõ ràng là đề xuất của Dạo Việt, tách khỏi dữ kiện vận hành.
- Đã đồng bộ các tệp website thay đổi trong lượt này vào UPLOAD và kiểm tra byte-identical. Chưa chạy browser/screenshot, không commit/push/PR; giữ sáu địa danh ngoài phạm vi và cảnh báo bản quyền.

## 10. Kiểm tra cuối theo phản hồi nghiệm thu

Đã kiểm tra `data/dalat.js` và footer trong `index.html`, `dalat.html`, `dalat-3d.html`: ảnh Hồ Xuân Hương chính cùng ảnh phụ/texture chưa được xác minh khớp file Commons, nên dữ liệu trang chi tiết hiển thị tác giả/giấy phép là **“Chưa xác minh”**; footer chỉ nêu Lake 14 là nguồn ứng viên và nêu rõ chưa xác minh mapping/license. Không đổi credit thêm. Lâm Viên và Langbiang cũng vẫn ở trạng thái chưa xác minh cho các tệp chưa đối chiếu được.

Giữ cảnh báo bản quyền tour 3D; không gọi Pexels/Unsplash là CC0, không thêm review BrockleyPhil hoặc review Lâm Viên mới. Review Rachel H được giữ dưới dạng tóm tắt tiếng Việt, có link Tripadvisor và được phân định là trải nghiệm cá nhân. Nhận xét lối đi Langbiang vẫn chỉ là lời kể du khách, không phải hướng dẫn hay thông tin vé.

Đã đồng bộ các tệp website vừa rà soát vào `UPLOAD/`; đã kiểm tra byte-identical với nguồn. Không chạy browser hoặc chụp screenshot trong bước này; kiểm thử nhiều viewport vẫn chưa thực hiện. Không commit, push, mở PR hoặc mở rộng phạm vi. Dừng chờ nghiệm thu.
