# Báo cáo B3 – VIỆC 3 – Đợt 1/3

**Ngày:** 12/12/2026 (UTC)  
**Phạm vi đợt:** 3 địa danh đầu theo thứ tự Phụ lục B: Hồ Xuân Hương (`xuanhuong`), Quảng trường Lâm Viên (`lamvien`), Núi Langbiang (`langbiang`).  
**Nhánh:** `arena/6025a152-daoviet` (tracking `origin/arena/6025a152-daoviet`).  
**Trạng thái:** Đã triển khai đợt 1, đang chờ người dùng nghiệm thu. Chưa chuyển sang đợt 2.

## 1. Kết quả

Đã tạo cấu trúc dùng chung cho trang chi tiết địa danh và nạp dữ liệu theo tham số `?id=`. Đợt này có nội dung cho 3 địa danh đầu, mỗi địa danh có đủ 8 nhóm: tổng quan; mùa/khung giờ; không gian; thời điểm đông/vắng; góc nhìn; ghi chú trải nghiệm; thông tin thực tế; nguồn/mức độ xác minh.

Ảnh trong ba mục tương ứng trên tour 3D hiện liên kết tới trang chi tiết. Các địa danh còn lại chưa được thêm dữ liệu đầy đủ trong đợt này; nếu gọi trực tiếp URL của chúng, trang hiển thị thông báo nội dung đang được chuẩn bị. Việc này tránh tạo nội dung suy đoán cho 6 địa danh chưa tới lượt.

## 2. Tệp tạo mới và sửa đổi

### Tạo mới

- `diadanh.html` — khung HTML tĩnh dùng chung; tải CSS và hai script cục bộ; giữ đường dẫn tương đối cho GitHub Pages.
- `css/diadanh.css` — phong cách trang chi tiết mobile-first, dựa trên navy/pink/gold và font đã dùng trong dự án; có `scroll-padding-top` và `scroll-margin-top: 64px` cho mục nội dung; có hỗ trợ `prefers-reduced-motion`.
- `data/dalat.js` — dữ liệu của 3 địa danh đợt 1, tách khỏi HTML, gồm hình ảnh, thông tin nhanh, 8 nhóm nội dung và nguồn tham khảo.
- `js/diadanh.js` — đọc `id` query bằng JavaScript thuần, dựng trang từ dữ liệu; escape chuỗi trước khi đưa vào HTML; hiển thị trạng thái rõ ràng khi thiếu hoặc chưa có ID.

### Sửa

- `dalat-3d.html` — liên kết ảnh và lời gọi hành động ở 3 mục đầu tới `diadanh.html?id=xuanhuong`, `?id=lamvien`, `?id=langbiang`.
- `css/style.css` — thêm style cho liên kết ảnh và liên kết “Đọc chi tiết” trong các khối địa danh.

### Không sửa

Không chỉnh `index.html`, `dalat.html`, `js/main.js`, ảnh, credit ảnh hay logic camera 3D. Không tạo 9 trang riêng. Không thêm lightbox.

## 3. Lý do thiết kế

- Trang chung + dữ liệu riêng đáp ứng kiến trúc đã thống nhất và giảm lặp HTML.
- Dùng ID theo Phụ lục B để nối từ các mốc `#lm-1…#lm-3` tới trang chi tiết tương ứng.
- Chỉ bật liên kết cho 3 địa danh thuộc đợt đang làm; không giả vờ rằng 6 trang còn lại đã có nội dung.
- Các phần chưa có dữ liệu đáng tin (ví dụ số khách theo giờ, mùa đẹp nhất, giờ mở cửa, giá vé, lịch vận hành) được nói rõ là chưa xác minh; không tự điền số liệu hoặc lời hứa.
- Ảnh dùng lại WebP hiện có, không tải ảnh mới, nên không phát sinh giấy phép/credit mới.

## 4. Nội dung và nguồn

- **Hồ Xuân Hương:** nội dung lịch sử/khoảng cách sử dụng dữ kiện từ báo cáo B3 – VIỆC 2 và trang du lịch Đà Lạt được dẫn trong dữ liệu. Lần tải trực tiếp trang `dalat.vn` bằng trình lấy trang thất bại HTTP 500; vì thế dữ kiện vận hành không được thêm và giới hạn này được ghi trong nội dung nguồn.
- **Quảng trường Lâm Viên:** trang Wikipedia tiếng Việt đã được đọc trực tiếp để kiểm tra vị trí, hình khối kiến trúc và các mốc xây dựng; trang được ghi rõ là nguồn tổng hợp, không phải nguồn chính thức. Cần thêm đối chiếu nguồn quản lý địa phương trước khi nâng mức xác tín.
- **Langbiang:** trang điểm đến `dalat.vn/vi/langbiang` hiện trong kết quả tìm kiếm, với khoảng cách và mô tả khu vực. Không đưa giờ/giá thành thông tin hiện hành; các chi tiết này cần kiểm tra trực tiếp với đơn vị vận hành.
- **Gợi ý trải nghiệm/góc nhìn:** được diễn đạt như lời khuyên biên tập, không giả thành trải nghiệm cá nhân hoặc dữ kiện đo đạc.

Các mục nguồn thể hiện cả nguồn xuất bản và giới hạn xác minh để người đọc phân biệt dữ kiện với gợi ý. Đây chưa phải đợt xác minh sâu cho toàn bộ 9 địa danh.

## 5. Kiểm thử

- `node --check js/diadanh.js` — đạt.
- `node --check data/dalat.js` — đạt.
- Python `HTMLParser` đọc được `diadanh.html` và `dalat-3d.html` — đạt. Đây là kiểm tra cú pháp cơ bản, không thay thế validator HTML5.
- Kiểm thử JavaScript bằng Node VM với DOM stub cho 3 ID: mỗi route dựng đúng tiêu đề, đủ 8 nhóm, có nhóm nguồn và ghi chú trải nghiệm — đạt.
- Kiểm tra ảnh có trong workspace và tồn tại cho cả 3 dữ liệu — đạt.
- Kiểm tra các CTA trong tour trỏ tới đúng ba ID — đạt.
- Máy chủ HTTP tạm trong tiến trình kiểm tra trả HTTP 200 cho trang, CSS, JS, data, tour và ba ảnh WebP — đạt.
- `git diff --check` — không phát hiện whitespace error.

### Chưa kiểm thử

Không có trình duyệt/Playwright/Chromium khả dụng trong workspace ở lượt này. Vì vậy chưa kiểm tra trực quan ở các khổ 1440×900, 1366×768, 1024×900, 390×844; chưa xác minh tràn ngang, console/runtime browser, accessibility bằng công cụ, tải font bên ngoài hay trải nghiệm thiết bị thật. Đề nghị nghiệm thu sau khi xem preview thực tế.

## 6. Giới hạn và việc chưa hoàn tất

- Đây là **đợt 1/3**, không phải toàn bộ VIỆC 3. Dữ liệu 6 địa danh còn lại chưa có.
- URL cho 6 ID chưa có dữ liệu sẽ hiển thị thông báo “Nội dung đang được chuẩn bị”; chưa thể coi các địa danh đó đã hoàn thiện.
- Nguồn Hồ Xuân Hương không tải trực tiếp được trong lượt kiểm tra. Nguồn Quảng trường Lâm Viên hiện có là trang tổng hợp; cần thêm nguồn chính thức. Nội dung Langbiang về giá/giờ/tình trạng hoạt động cần xác minh mới nếu sau này muốn đưa vào.
- Tên ảnh/credit trên trang chi tiết ghi rõ ảnh được lấy từ bộ hiện có; credit bản quyền đầy đủ vẫn ở chân trang tour 3D. Không thêm ảnh hoặc thay credit trong lượt này.
- Không tạo commit, không push, không PR. Mã nguồn thay đổi chỉ nằm trong working tree của nhánh được phép.

## 7. Trạng thái Git

- Nhánh: `arena/6025a152-daoviet`.
- `HEAD`: `0526b32123ece32232fd0b4cded7b0029ab98b09` — chưa tạo commit mới.
- Upstream: `origin/arena/6025a152-daoviet`.
- Thay đổi mã nguồn chưa commit: `css/style.css`, `dalat-3d.html`; các tệp mới: `diadanh.html`, `css/diadanh.css`, `data/dalat.js`, `js/diadanh.js`.
- Tài liệu trong `docs/handover/` gồm báo cáo tiếp nhận trước đó và báo cáo đợt này; báo cáo đợt này là tài liệu mới, chưa commit.
- Không có thay đổi trên `main`; không có thao tác push/commit trong đợt này.

## 8. Checklist nghiệm thu đợt 1

- [x] Dùng một trang chi tiết chung `diadanh.html` và query `?id=`.
- [x] Nội dung được giữ trong `data/dalat.js`, không viết cứng từng địa danh vào HTML.
- [x] Có đủ 8 nhóm nội dung cho Hồ Xuân Hương, Quảng trường Lâm Viên và Núi Langbiang.
- [x] Liên kết ảnh/CTA 3 địa danh đầu từ tour 3D tới đúng ID.
- [x] Không lightbox, không ảnh mới, không thêm giá/giờ chưa kiểm chứng.
- [x] Kiểm tra cú pháp, render bằng test harness, assets, HTTP 200 và `git diff --check`.
- [ ] Người dùng xem giao diện thực tế và nghiệm thu đợt 1.
- [ ] Chỉ sau nghiệm thu và cho phép mới tiếp tục đợt 2 (3 địa danh tiếp theo).

## 9. Cập nhật sau phản hồi nghiệm thu — rà soát đợt 1

**Ngày:** 12/12/2026 (UTC)  
**Phạm vi:** Chỉ xử lý phản hồi du khách, ghi công ba ảnh trên trang chi tiết và kiểm tra khả năng chạy trình duyệt. Không chuyển sang đợt 2, không chỉnh camera hay phần ngoài phạm vi.

### Kết quả cập nhật

- Thay nội dung cũ của nhóm 06 bằng **“Phản hồi du khách”** cho từng địa danh. Mỗi mục phân biệt điểm được khen và điều một số khách chưa hài lòng; nội dung được diễn giải, không dùng câu giả lập hoặc trích dẫn nguyên văn. Ghi rõ Tripadvisor là nguồn đánh giá do người dùng tạo, số điểm/lượt là ảnh chụp tại thời điểm kiểm tra và có thể thay đổi. Các ý kiến cá nhân không được coi là đại diện cho toàn bộ du khách.
- Giữ riêng **“Gợi ý trải nghiệm của Dạo Việt”** bên ngoài phần phản hồi du khách, để không lẫn nhận định biên tập với đánh giá thật.
- Kiểm tra nguồn ảnh gốc và giấy phép tại Wikimedia Commons; hiển thị ngay dưới ảnh trên trang chi tiết tên tác giả, liên kết trang nguồn và liên kết giấy phép. Nêu rõ bản hiển thị đã được chuyển sang WebP/crop. Không tải hoặc thay ảnh.
- Không tìm thấy trình duyệt thực thi (Chromium/Chrome/Firefox) hoặc Playwright/Puppeteer trong PATH và các thư mục kiểm tra của môi trường. Vì vậy không chụp ảnh hay xác nhận giao diện ở 1440×900, 1366×768, 1024×900 và 390×844; không lấy test Node làm bằng chứng kiểm thử giao diện.

### Nguồn phản hồi đã kiểm tra

- Hồ Xuân Hương: [Tripadvisor — Xuan Huong Lake](https://www.tripadvisor.com/Attraction_Review-g293922-d451022-Reviews-Xuan_Huong_Lake-Da_Lat_Lam_Dong_Province.html). Các bài được đọc nhắc tới cảnh hồ, đi bộ/ngắm hoàng hôn; một số phản ánh đường xe đông/ồn, rác hoặc tình trạng mặt nước/lối đi ở thời điểm họ ghé. Ghi nhận các ý kiến cụ thể có ngày đăng khác nhau; không suy ra tình trạng hiện tại.
- Quảng trường Lâm Viên: [Tripadvisor — Lam Vien Square](https://www.tripadvisor.com/Attraction_Review-g293922-d9989939-Reviews-Lam_Vien_Square-Da_Lat_Lam_Dong_Province.html). Chủ đề tích cực gồm kiến trúc, tầm nhìn hồ và không khí sinh hoạt; một số khách cho rằng phần thương mại/ăn uống không có nhiều điểm hấp dẫn, và phản ánh khu vực đông vào dịp cao điểm.
- Langbiang: [Tripadvisor — Lang Biang](https://www.tripadvisor.com/Attraction_Review-g14759657-d671834-Reviews-Lang_Biang-Lac_Duong_Lam_Dong_Province.html). Có khách khen cảnh nhìn và hoạt động đi bộ/xe jeep; các nhận xét chưa hài lòng nêu khó khăn đường mòn, chỉ dẫn/phí hoặc cảm giác du lịch quá thương mại. Đây là trải nghiệm riêng, không phải kết luận về tình hình vận hành hiện tại.
- Các trang Tripadvisor hiển thị xếp hạng/lượt đánh giá tại thời điểm truy cập; đây không phải số liệu cố định và không thay cho nghiên cứu đại diện. Nội dung trên trang được tóm tắt chứ không sao chép câu chữ của người đánh giá.

### Kiểm tra ghi công ảnh

Đối chiếu với phần ghi công ảnh chính sẵn có ở `dalat-3d.html`, sau đó mở trang file tương ứng trên Wikimedia Commons:

| Ảnh WebP dùng trên trang chi tiết | Tác giả theo Commons | Giấy phép đã kiểm tra | Trang nguồn |
|---|---|---|---|
| `images/xuanhuong.webp` | Diane Selwyn | CC BY-SA 3.0 | [Xuan Huong Lake 14.jpg](https://commons.wikimedia.org/wiki/File:Xuan_Huong_Lake_14.jpg) |
| `images/lamvien.webp` | Damian Vo | CC BY-SA 2.0 | [Lâm Viên square (August 7, 2018)](https://commons.wikimedia.org/wiki/File:L%C3%A2m_Vi%C3%AAn_square_(August_7,_2018)_(42208026670).jpg) |
| `images/langbiang.webp` | Bem photography | CC BY 2.0 | [Trên Đỉnh Langbiang](https://commons.wikimedia.org/wiki/File:Tr%C3%AAn_%C4%90%E1%BB%89nh_Langbiang_(9264489773).jpg) |

Trang Commons của từng ảnh ghi tác giả/giấy phép như bảng trên. Các liên kết này hiện trực tiếp dưới ảnh ở từng trang chi tiết; người xem không cần quay lại trang 3D để đọc credit.

### Tệp được sửa trong lần rà soát này

- `data/dalat.js` — bổ sung phản hồi tích cực/chưa hài lòng và liên kết Tripadvisor cho ba nơi; bổ sung metadata tác giả, trang nguồn và giấy phép ảnh; giữ gợi ý biên tập riêng.
- `js/diadanh.js` — render hai phía phản hồi cùng nguồn; render credit ảnh có liên kết nguồn và giấy phép.
- `css/diadanh.css` — trình bày nguồn phản hồi và credit ảnh dễ đọc trên trang chi tiết; sửa cú pháp giá trị độ rộng trang mobile về dạng `calc()` để trình duyệt CSS phổ biến phân tích nhất quán.
- `docs/handover/BaoCao-B3-VIEC3-Dot1.md` — bổ sung mục rà soát này để giữ lịch sử nghiệm thu.

Không sửa `dalat-3d.html`, `css/style.css`, ảnh, `js/main.js`, hoặc bất cứ logic camera nào trong lần rà soát này.

### Kiểm thử sau cập nhật

- `node --check` cho `data/dalat.js` và `js/diadanh.js`: đạt.
- Kiểm tra cấu trúc dữ liệu/renderer bằng Node VM: xác nhận từng ID có 8 nhóm, có phân loại phản hồi hai phía, nguồn review, credit (tác giả/nguồn/giấy phép), và ảnh tồn tại. Đây chỉ là kiểm thử logic/render chuỗi, **không** được dùng thay kiểm thử giao diện trình duyệt.
- Python HTMLParser đọc `diadanh.html` và `dalat-3d.html`: đạt ở mức phân tích cú pháp cơ bản.
- Kiểm tra browser executables/tools trong PATH và thư mục hệ thống đã rà soát: không tìm thấy; các ma trận kích thước, tràn ngang, ảnh/điều hướng bằng trình duyệt, console và chụp ảnh: **chưa xác minh do thiếu browser**.

### Trạng thái Git và nghiệm thu

- Nhánh vẫn là `arena/6025a152-daoviet`; không commit, push hoặc tạo PR.
- Các thay đổi B3 – VIỆC 3 đợt 1 và báo cáo vẫn ở working tree; `main` không bị sửa.
- Đợt 1 tiếp tục ở trạng thái **chưa nghiệm thu hoàn toàn** cho tới khi người dùng kiểm tra giao diện. Đợt 2 chưa bắt đầu.
- Checklist bổ sung: [x] phản hồi du khách có nguồn và không giả trích dẫn; [x] credit ba ảnh hiển thị ngay trên trang chi tiết; [x] khả năng có/không có browser đã kiểm tra và giới hạn ghi rõ; [ ] kiểm thử giao diện ở bốn khổ màn hình khi có browser; [ ] người dùng nghiệm thu đợt 1.

## 10. Sửa tham chiếu nội bộ theo phản hồi — Hồ Xuân Hương và rà soát ba địa danh

**Ngày:** 12/12/2026 (UTC)  
**Phạm vi:** Chỉ sửa nội dung trong `data/dalat.js` của ba địa danh đợt 1; cập nhật chính báo cáo này. Không thay layout, CSS, ảnh hay JavaScript; không chuyển sang đợt 2.

- Đã xóa các nhãn và ghi chú nội bộ như “Báo cáo B3 – VIỆC 2”, “tài liệu bàn giao”, “hồ sơ dự án” khỏi dữ liệu website của cả ba địa danh.
- Hồ Xuân Hương: dữ kiện lịch sử năm 1919, hồ nhân tạo, diện tích khoảng 25 ha và chu vi khoảng 5 km hiện dẫn nguồn công khai [dalat.vn — Thủy Tạ và hồ Xuân Hương](https://dalat.vn/vi/detailnews/?t=dalat&id=news_621). Kết quả công khai của trang nêu các dữ kiện này. Lần gọi trực tiếp từ môi trường kiểm tra trả HTTP 500; ghi chú này được giữ minh bạch trong thông tin nguồn của trang. Không còn dữ kiện lịch sử hay chiều dài nào chỉ dựa trên tài liệu nội bộ.
- Quảng trường Lâm Viên: câu ghi rõ nguồn chuyển thành mô tả dựa trên bài tổng hợp Wikipedia; nguồn B3 nội bộ bị gỡ khỏi danh sách nguồn. Tripadvisor vẫn là nguồn riêng của mục phản hồi du khách.
- Langbiang: câu “hơn 2.100 m” không còn dựa trên hồ sơ dự án; thay bằng thông tin công khai trên [Cổng thông tin du lịch Đà Lạt — Langbiang](https://dalat.vn/vi/langbiang): khoảng cách khoảng 12 km và hai đỉnh 2.167 m / 2.064 m. Nguồn nội bộ bị xóa khỏi danh sách nguồn.
- Rà soát toàn bộ `data/dalat.js` bằng tìm kiếm các cụm `báo cáo`, `phụ lục`, `B3`, `việc [số]`, `bàn giao`, `hồ sơ dự án`, `tài liệu nội bộ`: không còn kết quả. Các link nguồn hiển thị cho khách đều là nguồn công khai.

**Kiểm tra:** `node --check data/dalat.js` đạt; `git diff --check` đạt; rà soát chuỗi nội bộ đạt (0 kết quả). Không chạy kiểm thử trình duyệt vì yêu cầu lần này chỉ sửa dữ liệu; giới hạn browser ở mục 9 vẫn giữ nguyên. Không commit, push hoặc tạo PR.

**Tệp được sửa trong lượt này:**
- `data/dalat.js` — thay nội dung dựa trên tài liệu nội bộ bằng thông tin có nguồn công khai; xóa tham chiếu nội bộ ở cả ba địa danh.
- `docs/handover/BaoCao-B3-VIEC3-Dot1.md` — ghi lại lần xử lý này.

Đợt 1 vẫn chờ nghiệm thu; chưa bắt đầu đợt 2.

## 11. Điều chỉnh gợi ý trải nghiệm và đường quay lại từ tour 3D

**Ngày:** 12/12/2026 (UTC)  
**Phạm vi:** Chỉ viết lại ba gợi ý trải nghiệm và điều hướng trang chi tiết trở về tour 3D có ID rõ ràng; dự phòng về `dalat.html` khi truy cập trực tiếp. Không đổi thiết kế, không chỉnh logic camera, không chuyển đợt.

### Nội dung đã cập nhật

- Hồ Xuân Hương: gợi ý đi bộ/đạp xe một đoạn ven hồ, không bắt buộc đi hết vòng; lưu ý lối ven hồ sát tuyến xe và chú ý giao thông/người đi lại.
- Quảng trường Lâm Viên: gợi ý đi chậm qua hai khối dã quỳ/atisô, nối quãng tham quan với hồ Xuân Hương; lưu ý ít bóng râm ở phần mở và chuẩn bị nước/che nắng ban ngày.
- Langbiang: gợi ý chọn hình thức tham quan phù hợp thể lực trên tuyến được phép; xác minh điểm đến, phí và thời gian về với đơn vị vận hành; lưu ý thời tiết/mặt đường vùng núi, mang nước và giày phù hợp.
- Giữ nguyên tên mục **“Gợi ý trải nghiệm của Dạo Việt”**; bỏ nội dung gợi ý chụp ảnh khỏi chính ba đoạn gợi ý này.

### Điều hướng

- Sáu liên kết ảnh/CTA của ba địa danh trong `dalat-3d.html` nay gửi thêm `from=3d` cùng ID địa danh.
- Trang chi tiết nhận diện tham số tường minh `from=3d`; khi có ID hợp lệ, liên kết cuối trang quay về `dalat-3d.html#lm-1`, `#lm-2` hoặc `#lm-3` tương ứng.
- Khi không có `from=3d` (truy cập trực tiếp), liên kết cuối trang giữ mặc định `dalat.html`; không phụ thuộc `history.back()` hay `document.referrer`.
- Tour 3D đã có xử lý hash ban đầu để căn camera/scroll vào `#lm-n`; giữ nguyên `js/main.js`, không sửa logic camera.

### Tệp được sửa

- `data/dalat.js` — chỉ nội dung `experienceNote` của 3 địa danh.
- `dalat-3d.html` — thêm tham số nguồn `from=3d` cho ảnh và CTA của 3 điểm.
- `diadanh.html` — gắn ID cho liên kết dự phòng footer, giữ sẵn `href="dalat.html"`.
- `js/diadanh.js` — đọc tham số nguồn và chọn đúng URL trả về; không dùng lịch sử trình duyệt.
- `docs/handover/BaoCao-B3-VIEC3-Dot1.md` — lưu báo cáo phiên này.

Không sửa CSS, hình ảnh, thiết kế tổng thể hay `js/main.js`.

### Kiểm thử

- `node --check data/dalat.js` và `node --check js/diadanh.js`: đạt.
- Test harness kiểm tra đủ ba ID khi `from=3d`: URL quay về đúng hash (`lm-1`, `lm-2`, `lm-3`) và gợi ý trải nghiệm được dựng — đạt.
- Test truy cập trực tiếp `?id=xuanhuong` không có nguồn: fallback còn là `dalat.html` — đạt.
- Phân tích HTML cơ bản cho `diadanh.html` và `dalat-3d.html`: đạt.
- Kiểm tra cả sáu link ảnh/CTA có `from=3d`: đạt.
- `git diff --check`: đạt.
- Chưa xác minh bằng trình duyệt thực tế/điện thoại sau sửa trong lượt này; test harness không thay thế kiểm thử trực quan.

### Trạng thái bàn giao

Không commit, push hoặc tạo PR. Nhánh vẫn là `arena/6025a152-daoviet`. Working tree còn các thay đổi chưa commit từ lượt triển khai đợt 1 trước đó; lần điều chỉnh này không tác động `main`. Đợt 1 chờ nghiệm thu, đợt 2 chưa bắt đầu.

## 12. Chẩn đoán preview không hiện bản mới và làm mới cache

**Ngày:** 12/12/2026 (UTC)  
**Phạm vi:** Xác định thư mục nguồn/preview đang phục vụ, xử lý khả năng cache cũ cho các tệp trang chi tiết và kiểm tra lại. Không đổi nội dung hay thiết kế.

- Xác nhận tiến trình preview chạy đúng tại gốc repository (đường dẫn máy cục bộ không ghi lại); các URL được phục vụ trực tiếp từ chính cây dự án này, không phải bản phụ/ZIP khác. Dữ liệu mới trong `data/dalat.js`, `diadanh.html`, `js/diadanh.js` và các liên kết trong `dalat-3d.html` có mặt trong HTTP response hiện tại.
- Log preview ghi nhận một số yêu cầu `/8000` trả 404 (đó là đường dẫn con sai; cổng preview đang là 4173), tiếp theo đã có yêu cầu trang chi tiết với `from=3d` trả 200.
- Để tránh tài nguyên cũ trong cache phía trình duyệt/proxy, preview được khởi động lại với `Cache-Control: no-store, no-cache, must-revalidate`. Đồng thời thêm revision query `20261212b` cho CSS/JS/data trang chi tiết và các link detail từ tour. Không thay đổi chức năng trang.
- Kiểm tra HTTP sau cập nhật: route chi tiết có revision, `data/dalat.js?v=20261212b`, `js/diadanh.js?v=20261212b`, và tour 3D đều trả 200; response có header no-store và chứa nội dung/đường dẫn mới.

**Tệp sửa trong lượt này:** `diadanh.html` (cache-bust tài nguyên), `dalat-3d.html` (revision trên liên kết detail), cùng báo cáo này. Không sửa `data/dalat.js`/`js/diadanh.js` nội dung trong lượt chẩn đoán.

Không commit/push/PR. Vẫn cần người dùng mở trực tiếp trang chi tiết với revision mới để xác nhận hình ảnh giao diện phía thiết bị.
