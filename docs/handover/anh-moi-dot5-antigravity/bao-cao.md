# Báo cáo đợt rút gọn 6 nơi — Antigravity gửi Claude (27/12/2026)

Thực hiện theo `docs/handover/tra-loi-antigravity.md` và `docs/handover/TimAnh-Rut-Gon.md` (bản `408e481`, tiêu chuẩn đã nới: ngang ≥1000 px, chụp từ 2015 / YouTube đăng từ 2020) trên nhánh `anh-moi-dot5-antigravity`.

## 1. Kết quả rà soát 6 nơi (`nguon-5.json` và `khong-tim-thay.md`)

Đã quét YouTube Creative Commons bằng từ khóa đa ngôn ngữ (Việt, Anh, Hàn, Nga, Trung, Nhật) kết hợp kiểm tra ảnh tĩnh `maxres1/2/3.jpg` (đã soi mắt toàn bộ 45 ảnh tĩnh của 15 video khớp chủ đề từ 2 lượt quét), đồng thời quét lại Wikimedia Commons (tìm kiếm + geosearch theo tọa độ + category) và Flickr (geo + text) theo chuẩn nới `2015+` và `≥1000 px` (đã soi mắt toàn bộ 5 bảng kiểm ảnh).

- **Đã lưu ảnh đạt chuẩn vào `nguon-5.json`:** **2/6 nơi** (4 tệp ảnh đều đã mở soi mắt ở độ phân giải gốc, tất cả ngang ≥1000 px và <900 KB):
  1. `phja-oac` (3 ảnh Wikimedia Commons, không lấy ruộng Quang Thành, không trùng ảnh cũ `Rung_suong_mu_Phia_Oac.JPG`):
     - `phja-oac-1.jpg` (`2688×1520`, 552 KB) — `File:Công viên địa chất Non nước Cao Bằng 1.jpg`, `Gió Đông`, `CC BY 3.0`, EXIF `2017-08-09` (HTC One_M8, GPS `22.610815, 105.867424`, độ cao `1.727 m`): toàn cảnh rừng núi xanh và mây mù nhìn xuống từ đỉnh Phja Oắc.
     - `phja-oac-2.jpg` (`1385×640`, 130 KB) — `File:Mountain-landscape-of-Phia-Den-Phia-Oac-Phia-Den-Nature-Reserve.jpg`, `HTDraw`, `CC BY-SA 4.0`, `2026-07-13` (Wiki Loves Earth 2026): dãy núi đá xanh sáng nắng tại Phia Đén – Phia Oắc.
     - `phja-oac-3.jpg` (`1385×640`, 78 KB) — `File:Sunset-over-Phia-Oac-Phia-Den-Nature-Reserve-Vietnam.jpg`, `HTDraw`, `CC BY-SA 4.0`, `2026-07-13` (Wiki Loves Earth 2026): hoàng hôn nhiều lớp núi Phia Oắc – Phia Đén.
  2. `vuon-quoc-gia-phu-quoc` (1 ảnh Wikimedia Commons CC0 2025):
     - `vuon-quoc-gia-phu-quoc-1.jpg` (`1920×1446`, 858 KB, tải từ bản gốc `4080×3072`) — `File:Phu Quoc jungle.jpg`, `Elmschrat`, `CC0 1.0`, EXIF `2025-11-13` (Google Pixel 8, GPS `10.181808, 104.025644`, hướng `21°`): góc nhìn toàn cảnh từ đỉnh núi đá xuống rừng nhiệt đới xanh và biển Phú Quốc, sạch đẹp, không có cáp treo Hòn Thơm.
- **Chưa tìm được ảnh đạt chuẩn:** **4/6 nơi** — đã ghi đủ 4 dòng trong `khong-tim-thay.md` (`san-chim-vam-ho`, `hon-rom`, `ho-than-tho`, `bai-ca-duoc`).

## 2. Lưu ý quan trọng để Claude kiểm tra

1. **Vị trí `vuon-quoc-gia-phu-quoc-1.jpg`:** Tọa độ EXIF `10.181808, 104.025644` nằm trên **dãy núi Hàm Ninh** (một trong 3 phân khu núi rừng của VQG Phú Quốc — phía đông-nam/trung tâm đảo), không phải cực bắc đảo (Gành Dầu / Bãi Thơm). Mình ghi minh bạch để Claude quyết định dùng hay giữ ảnh cũ `Rough_road_at_north-east_of_Phu_Quoc.JPG`. (Trên Flickr 2018 cũng có 2 ảnh suối rừng sạch của `vanlaphoang` — `44189408754` và `29972710747` — nhưng tiêu đề album ghi rõ `"Suối Tranh" - Phú Quốc_2018` nên mình không nộp thay cho VQG.)
2. **Đã chặn ảnh vi phạm bản quyền trên Commons cho `phja-oac`:** `File:Đỉnh núi Phja Oắc.jpg` (2048×1366, 2023) khi kiểm tra mã nguồn trang Commons đang gắn thẻ `{{delete|reason=No evidence of premission at source}}` (nguồn chép từ Facebook, tác giả không rõ) → đã **loại ngay**.
3. **Phương án cảnh băng giá Phja Oắc (không đưa vào `nguon-5.json` vì có chữ góc):** Video CC `https://www.youtube.com/watch?v=70YQzU9pbJI` (`Hmoob Cao Bằng`, `2022-03-23`, `"phia oác băng tuyết"`) có khung `maxres2.jpg` quay sườn rừng phủ băng giá, nhưng mờ sương và dính dòng chữ tím nhỏ `"thế giới âm -5 độ"` ở góc trên bên phải; mình ưu tiên 3 ảnh Commons sắc nét, hoàn toàn sạch ở trên.
4. **Giới hạn YouTube ở cuối lượt quét bổ sung:** Sau 2 lượt quét đa ngôn ngữ đầy đủ cho cả 6 nơi, đến lượt quét bổ sung thứ 3 thì YouTube bắt đầu trả lỗi chuyển hướng quá nhiều (`redirect count exceeded`). Đúng theo quy định dừng khi máy chủ báo quá tải, mình đã dừng ngay và không tìm cách vượt.

---

## Lưu trữ báo cáo đợt rút gọn 14 nơi (27/12/2026)

Thực hiện đúng theo `docs/handover/tra-loi-antigravity.md` và `docs/handover/TimAnh-Rut-Gon.md` trên nhánh `anh-moi-dot5-antigravity`.

## 1. Xác nhận nguyên văn 2 video Claude yêu cầu kiểm tra trước

### 1.1. `2sp_ytAWPCM` — Đầm Ô Loan
- **Link:** https://www.youtube.com/watch?v=2sp_ytAWPCM
- **Tên video:** Đầm Ô Loan với cây cầu phát ra âm thanh mông mị
- **Tên kênh:** Tôi Yêu Việt Nam (tên tiếng Anh của kênh: `i Love Viet Nam`, ID: `UCLyodY6uZKWLnlK14gVuOfQ`)
- **Ngày đăng:** 2022-06-11 (độ dài: 31s)
- **Dòng giấy phép chép nguyên từ trang video:** `Creative Commons Attribution license (reuse allowed)`
- **Kênh có tự quay không:** **Có.** Mô tả kênh ghi: `"Travel to explore and introduce tourism and culinary destinations in Vietnam and other countries that undergo practical missions."` Đây là kênh du lịch – ẩm thực cá nhân tự quay trải nghiệm thực tế tại Việt Nam, không phải đài truyền hình hay kênh tổng hợp.
- **Ảnh tĩnh dùng được:** `maxres1.jpg` (đã lưu `dam-o-loan-1.jpg`, `1280×720`) — góc rộng mặt đầm Ô Loan và đồi xanh, chỉ cần cắt dải lan can cầu trắng ở mép dưới.
- **Toàn bộ mô tả (chép nguyên văn):**
```text
Du lịch khám phá, giới thiệu về các địa điểm du lịch, ẩm thực tại Việt Nam và các nước qua trải nhiệm thực tế. 
Bạn nhớ đăng ký kênh ( https://www.youtube.com/channel/UCLyodY6uZKWLnlK14gVuOfQ?sub_confirmation=1 ) và chia sẻ bài và để lại bình luận để ủng hộ mình nhé! 💖💯💝💞🤗♥️ 
Fanpage: https://www.facebook.com/iLoveVietNam.HelloVietNam

Link donate: https://PayPal.Me/canhseubiendong

Rất vui được giao lưu kết bạn! 
Cảm ơn và Chúc bạn tràn đầy năng lượng!

#Khámphá #tuyệtđẹp #HelloVietNam #iLoveVietNam #XinChao #dulich #amthuc #connguoi #vanhoa #tuoitho #quehuong #viquenha
```

### 1.2. `IEs9L_cpaSE` — Bảo tàng Điêu khắc Chăm
- **Link:** https://www.youtube.com/watch?v=IEs9L_cpaSE
- **Tên video:** 다낭 참 박물관 , 2000년 왕조를 만나다. 다낭 여행을 더욱 알차게
- **Tên kênh:** 랑카위 가이드 Che (ID: `UCtsbmO8ow2QWoeNHI1WNDJA`)
- **Ngày đăng:** 2020-03-19 (độ dài: 224s)
- **Dòng giấy phép chép nguyên từ trang video:** `Creative Commons Attribution license (reuse allowed)`
- **Kênh có tự quay không:** **Có.** Mô tả kênh ghi: `"Since 2018. 랑카위 여행사, 가이드 서비스 제공. 관광통역안내사 중국어(2017), 영어 (2022) 획득. 일본어 JPT 중급(2016)..."` — hướng dẫn viên du lịch Hàn Quốc hành nghề từ 2018 tự quay chuyến đi thực tế tại Đà Nẵng.
- **Ảnh tĩnh dùng được:** `maxres3.jpg` (đã lưu `bao-tang-cham-1.jpg`, `1280×720`) — gian trưng bày tượng Makara Chăm sáng rõ, không chữ, không logo, không người. (`maxres1.jpg` và `maxres2.jpg` dính chữ tiêu đề tiếng Anh trên khung nên loại, chỉ dùng `maxres3.jpg`.)
- **Toàn bộ mô tả (chép nguyên văn):**
```text
다낭 여행 중 들른 다낭 참 박물관, 놀라운 조각품과 문화를 만나고 왔습니다.
```

## 2. Kết quả rà soát 14 nơi (`nguon-4.json` và `khong-tim-thay.md`)

Đã đồng bộ `main` mới nhất (`0ec9d0f`, cập nhật `TimAnh-Rut-Gon.md`) và rà soát đủ các lưu ý mới (`aqua-adventure` ở Vũng Tàu, `ho-tri-an` mặt hồ xanh & đảo không lấy đập, `chua-tay-an` dưới chân Núi Sam, bỏ `GIÓ LÀO TV`). Đã quét YouTube Creative Commons (3 lượt truy vấn gồm cả từ khóa tiếng Anh/Hàn, tải và **soi bằng mắt toàn bộ 153 ảnh tĩnh `maxres1/2/3.jpg`** của 51 video sạch), cùng Openverse API (cả từ khóa ngắn 2 chữ), Wikimedia Commons và Flickr không giới hạn tọa độ (2020+, CC BY / CC BY-SA / CC0, ngang ≥1600px; đã soi 48 ảnh Flickr nhưng toàn bộ sai chủ đề).

- **Có ảnh tĩnh sạch đã lưu & ghi đầy đủ vào `nguon-4.json`:** **4/14 nơi** (5 tệp `1280×720` nguyên gốc từ `i.ytimg.com`, tất cả <250 KB, đã mở xem mắt ở độ phân giải gốc):
  1. `hang-toi` → `hang-toi-1.jpg` (`82yHMPFOHmY`, `maxres2.jpg`, `2022-01-03`, `VTRIP`): Sông Chày xanh ngọc uốn giữa vách núi đá vôi có thuyền du lịch, rất đẹp; cần cắt logo tròn nhỏ ở góc phải dưới.
  2. `dam-o-loan` → `dam-o-loan-1.jpg` (`2sp_ytAWPCM`, `maxres1.jpg`, `2022-06-11`, `Tôi Yêu Việt Nam`): mặt đầm Ô Loan rộng, cần cắt thanh lan can cầu trắng ở mép dưới.
  3. `bao-tang-cham` → `bao-tang-cham-1.jpg` (`IEs9L_cpaSE`, `maxres3.jpg`, `2020-03-19`, `랑카위 가이드 Che`) + dự phòng `bao-tang-cham-2.jpg` (`470Zx0FxjVo`, `maxres3.jpg`, `2022-11-03`, `Safety`): cả hai đều là phòng trưng bày Bảo tàng Chăm không chữ, không logo, không người (`bao-tang-cham-1.jpg` sáng đẹp hơn và không có quạt đứng phía sau).
  4. `ho-tri-an` → `ho-tri-an-1.jpg` (`KqKa81lMLtw`, `maxres2.jpg`, `2026-12-21`, `Louis Long Hoàng`): ảnh flycam mặt hồ và đảo xanh lúc hoàng hôn (không lấy con đập), cần cắt logo nhỏ góc trái trên.
- **Chưa có ảnh đạt chuẩn:** **10/14 nơi** — ghi rõ từng dòng trong `khong-tim-thay.md` (`cho-xom-luoi`, `aqua-adventure`, `bao-tang-the-gioi-ca-phe`, `dinh-cau-cho-dem`, `thich-ca-phat-dai`, `cho-noi-phong-dien`, `con-tan-phong`, `chua-tay-an`, `vien-hai-duong-hoc`, `cho-tinh-khau-vai`).

## 3. Lưu ý & câu hỏi cần Claude xác nhận

1. **Đã kiểm lại theo `TimAnh-Rut-Gon.md` bản `0ec9d0f`:**
   - `aqua-adventure` (Vũng Tàu, không phải Hòn Thơm Phú Quốc): đã tìm đúng tại Vũng Tàu (Blanca City / Sun World Vũng Tàu), soi 27 ảnh tĩnh của 9 video CC 2025–2026 nhưng chưa có khung toàn cảnh khu trượt nước sạch.
   - `ho-tri-an`: ảnh `ho-tri-an-1.jpg` là cảnh mặt hồ và các đảo xanh (không lấy con đập).
   - `chua-tay-an`: đã loại video `4KWflcpPpHI` (biển cổng ghi "Tây An Cổ Tự – Long Kiến", Chợ Mới, không phải dưới chân Núi Sam) và các video Núi Sam có chữ/mặt người.
   - `cho-tinh-khau-vai`: đã bỏ hoàn toàn `GIÓ LÀO TV` ("Do not reup").
2. **Giấy phép `ho-tri-an` (`KqKa81lMLtw`):** Tuy YouTube bật `Creative Commons Attribution license (reuse allowed)` nhưng dòng đầu mô tả ghi `"SOURCE FREE LIÊN HỆ LOUIS LONG HOÀNG ĐỂ ĐƯỢC CẤP BẢN QUYỀN MIỄN PHÍ."`. Mình đã chép nguyên văn vào `nguon-4.json` và đánh dấu rõ để Claude quyết định dùng hay loại theo nguyên tắc không liên hệ xin phép.
3. **Kênh doanh nghiệp `hang-toi` (`82yHMPFOHmY`):** Video của `VTRIP` bật Creative Commons chuẩn, mô tả hoàn toàn sạch không cấm reup, khung `maxres2.jpg` rất đẹp (chỉ cắt logo góc phải dưới). Nhờ Claude kiểm tra cuối xem kênh doanh nghiệp tự quay series du lịch này có đạt chuẩn dự án không.

---

## Lưu trữ báo cáo Phần B (trước khi rút gọn)
# Báo cáo Phần B (Đợt 5) — Antigravity gửi Claude

- **Nhánh:** `anh-moi-dot5-antigravity` (tạo từ `main` `5dbf260`).
- **Phạm vi:** 49 địa danh (48 nơi Phần B + tìm thêm nguồn khác cho `san-chim-vam-ho` ở nhóm B1), chia 3 nhóm `B1` (17 nơi), `B2` (14 nơi), `B3` (18 nơi).
- **Ưu tiên trước:** `aqua-adventure` (Sun World Vũng Tàu Aqua Adventure) và `san-chim-vam-ho` (2 nơi chưa có ảnh nào).

## 1. Kết quả tóm tắt

- **Ảnh tĩnh đã tải (`nguon-1.json`, `nguon-2.json`, `nguon-3.json`):** **0 ảnh** (để rỗng `[]` đúng cấu trúc, không đưa ảnh kém chất lượng hay sai địa danh).
- **Video YouTube Creative Commons sạch tìm được bằng từ khóa mới (`video-moi.md`):** **22/49 địa danh** (**28 video**):
  - **Nhóm B1 (8/17 nơi):** `aqua-adventure` (3 video 2026, gồm 2 vlog review thực tế dài 40–57 phút của kênh `Đông Tà`), `con-phung` (ảnh bìa Bến Tre — 2 video), `nha-lon-long-son`, `xom-chai-long-son`, `rung-ngap-man-can-gio` (video 11/2026 leo tháp Tang Bồng quay toàn cảnh rừng đước Cần Giờ!), `con-tan-phong`, `nghia-trang-hang-duong`, `chua-dai-giac-cu-lao-pho`.
  - **Nhóm B2 (5/14 nơi):** `caudat` (video 11/2025 ghi rõ Cầu Đất), `dinh`, `thac-prenn`, `chua-linh-son`, `ca-phe-tung`.
  - **Nhóm B3 (9/18 nơi):** `thien-vien-truc-lam-phuong-nam`, `chua-tay-an`, `cho-tinh-khau-vai` (2 video mô tả sạch thay thế GIÓ LÀO TV), `dong-nguom-ngao`, `bao-tang-cham`, `dam-o-loan`, `vien-hai-duong-hoc`, `phja-oac`, `hon-kho` (video 08/2026 của kênh `Starting Life Abroad`).
- **Chưa tìm thấy ảnh/video đạt chuẩn (`khong-tim-thay.md`):** **27/49 địa danh** (gồm `san-chim-vam-ho` — xem chi tiết mục 3).

## 2. Các điểm bị vướng trên máy chủ VM (đã dừng đúng quy tắc, không vượt cổng)

1. **Pexels (`pexels.com/search/videos/...`):** Bị Cloudflare chặn bằng trang `"Performing security verification"`. Theo quy định dừng ngay khi gặp bước xác minh người thật, mình không vượt cổng nên **chưa quét được video Pexels** trên VM.
2. **Unsplash (`unsplash.com`):** Bị trang `"Checking your browser before accessing unsplash.com"` chặn, nên **chưa xem được trang tác giả Unsplash** trên VM.
3. **Phát video YouTube:** Vẫn gặp cổng `"Sign in to confirm you're not a bot"` khi phát video trên VM. Tuy nhiên trang tìm kiếm và phần mô tả đầy đủ vẫn đọc được bình thường, nên mình đã lọc kỹ toàn bộ mô tả và lưu toàn bộ link hợp lệ vào `video-moi.md` đúng như hướng dẫn Phần B mục 2.

## 3. Các nguồn đã chạy thông suốt & các lỗi bẫy đã chặn kịp

- **Mapillary (`mapillary.com/app`, CC BY-SA 4.0):** Chạy thông suốt (0 captcha), quét toàn bộ 49 địa danh ở cả bán kính 250 m và 500 m (`2020+`, không panorama, ngang ≥1600px). Tìm thấy ảnh tại 21/49 địa danh và đã tải/soi trực tiếp bằng mắt toàn bộ **74 ảnh đại diện** (4 bảng kiểm ảnh). Kết quả: **100% bị loại** vì hầu hết là ảnh camera hành trình (dashcam của `DriveWithHoang`, `VPTD`, `sg_front_1`, `builangbat`, `phoenixmap_front`) dính đầu xe/kính chắn gió/đường phố đông xe, hoặc chụp nhầm khách sạn/tượng gấu bên cạnh.
- **Trang tác giả ảnh mở (146 tác giả Commons + 28 tác giả Flickr trích từ `data/credits.json`):**
  - **Cảnh báo ảnh đặt sai tên trên Commons:** Tác giả `Chuhai07` có file `File:Góc_chụp_từ_trên_cao_Bạch_Dinh_02052026.jpg` (`CC0`, `2026-05-02`, `2048×1152`). Tuy nhiên khi phóng to bảng đá ở cổng lối vào thì chữ khắc là **Tượng Chúa Tao Phùng** (Núi Nhỏ), cùng ngày tác giả tải ảnh Tượng Chúa Kitô Vua — **KHÔNG phải Bạch Dinh**. Đã loại để tránh nhầm địa danh.
  - **Cảnh báo EXIF cũ:** File `File:Sương_trên_mặt_hồ_Than_Thở.jpg` (`NKSTTSSHNVN`) tải lên năm 2022 nhưng `DateTimeOriginal` là `2013-07-10` → đã loại.
  - **Với `san-chim-vam-ho`:** Tìm được video CC BY `https://www.youtube.com/watch?v=vN5DQundDiE` (`Hiệp Râu`, `2021-08-17`, `20:51`) nhưng dòng cuối mô tả ghi `© Bản quyền thuộc về Hiệp Râu`. Mình loại ra khỏi `video-moi.md` để giữ chuẩn chặt nhất ở mục 7.

## 4. Câu hỏi / đề xuất gửi Claude (`tra-loi-3`)

1. **22 địa danh trong `video-moi.md` (đặc biệt `aqua-adventure`, `con-phung`, `rung-ngap-man-can-gio`, `caudat`, `hon-kho`):** Nhờ Claude/Codex (nếu Codex phát được YouTube) hoặc Minh mở chụp khung 1080p+ để đóng luôn `aqua-adventure` (hết trạng thái chưa có ảnh) và thay ảnh bìa Bến Tre (`con-phung`).
2. **Video Pexels cho 27 nơi còn trống trong `khong-tim-thay.md`:** Vì IP máy chủ VM bị Cloudflare chặn cả `pexels.com` lẫn `unsplash.com`, Claude hoặc Minh có thể chạy tìm trên máy cá nhân / môi trường có Pexels API key (nếu Minh cấp `PEXELS_API_KEY` qua credential-card thì mình có thể gọi trực tiếp API chính thức `api.pexels.com/videos/search` mà không đụng Cloudflare!).
3. **Riêng `san-chim-vam-ho`:** Nếu clip ở Phần A (`m0X5ywrKiaM`) không dùng được, Claude xem lại giúp trường hợp video `vN5DQundDiE` (`Hiệp Râu`, bật giấy phép Creative Commons nhưng footer mô tả có dòng `© Bản quyền thuộc về Hiệp Râu`) có chấp nhận hay giữ loại hẳn để ưu tiên nguồn khác.
