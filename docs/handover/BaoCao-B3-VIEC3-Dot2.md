# B3 – VIỆC 3 – Đợt 2/3: Cầu Đất, Ga Đà Lạt, Dinh Bảo Đại III

**Ngày thực hiện:** 12/12/2026 (UTC)
**Nhánh:** `arena/6025a152-daoviet`
**Trạng thái:** Hoàn thành phần nội dung/cấu hình mã trong phạm vi đợt 2; chờ nghiệm thu. Chưa commit, push hoặc mở PR.

## 1. Phạm vi và bảo toàn working tree

Trước khi sửa đã kiểm tra `git status --short --branch`, `git diff --stat` và các tệp mới. Nhánh vẫn là `arena/6025a152-daoviet`. Giữ nguyên các sửa đổi chưa commit đã có ở đợt 1 và tổng rà soát; không reset, xóa hoặc ghi đè các thay đổi đó. Đọc cấu trúc và nội dung `data/dalat.js`, `diadanh.html`, `css/diadanh.css`, `js/diadanh.js` cùng báo cáo bàn giao đợt 1 trước khi nối thêm dữ liệu.

Chỉ thêm ba ID vào data dùng chung: `caudat` (`lm-4`), `ga` (`lm-5`), `dinh` (`lm-6`). Không tạo page/kiến trúc mới; không viết Datanla, Crazy House, Thiền viện Trúc Lâm; không sửa camera/đường bay/chuyển động 3D. Nội dung ba ID của đợt 1 không bị biên tập lại. Footer ảnh của ba điểm mới được điều chỉnh vì attribution cũ chưa đủ bằng chứng đối chiếu WebP.

## 2. Nội dung đã triển khai

Mỗi địa danh có giới thiệu, mùa/thời điểm, không gian, góc nhìn, gợi ý riêng của Dạo Việt, thông tin thực tế, review có người viết/mốc trải nghiệm và link, cùng nguồn. Chỉ có mục “Lượng khách” cho Ga Đà Lạt vì bài VnExpress nêu mốc cụ thể; không tự thêm mục đông/vắng cho Cầu Đất hoặc Dinh III. Dinh III chỉ đưa ý kiến tích cực có nội dung cụ thể; không tạo nhận xét tiêu cực để cân bằng giả.

- **Cầu Đất:** dùng bài VinWonders đã mở/đọc (đăng 08/06/2025) cho mô tả đồi chè, thôn Trường Thọ/Xuân Trường, đường QL20, khoảng 20 km, giờ 07:00–17:00 và miễn phí vào đồi chè. Các số này được gắn thời điểm nguồn, nhắc xác nhận vì có thể đổi; không khẳng định phí gửi xe hay phí dịch vụ hiện tại. Review Tripadvisor đã đọc: Jiayan L — trải nghiệm 01/2025, đăng 07/01/2025 (hài lòng về hướng dẫn viên/chuyến đi); Mex — trải nghiệm 07/2024, đăng 13/08/2024 (không thấy hấp dẫn và phàn nàn phí đỗ xe tại thời điểm ghé). Tóm tắt rõ đây là ý kiến riêng.
- **Ga Đà Lạt:** dùng VnExpress 29/06/2024 cho công trình 1932–1938, hình thức ba chóp mái, khu vực sân/đầu máy/toa và tuyến du lịch Đà Lạt–Trại Mát; nội dung giá/giờ trong bài cũ không trình bày là hiện hành. Mốc đông 08:00–10:00 được gắn rõ là ghi nhận của bài năm 2024, không phải dự báo hiện tại. Review Tripadvisor: Adam M — trải nghiệm 05/2025, đăng 04/05/2025 (khen chuyến tàu và bối cảnh lịch sử); Teresita A — trải nghiệm 03/2025, đăng 11/12/2025 (khen kiến trúc và chuyến tàu); Xhara71 — trải nghiệm 01/2025, đăng 21/01/2025 (cho rằng nội dung tham quan tại ga không nhiều). Dữ liệu đã tách ngày trải nghiệm khỏi ngày đăng.
- **Dinh Bảo Đại III:** dùng bài VnExpress 19/01/2015 cho lịch sử/không gian hai tầng và các phòng; không dùng thông tin vận hành cũ. Tripadvisor ghi địa chỉ số 1 Triệu Việt Vương, khu đồi Ái Ân. Review Sea Dweller — trải nghiệm 04/2024, bài đăng 13/07/2024: thích thiết kế và đi dạo trong dinh/khuôn viên. Không có nhận xét tiêu cực cụ thể được dùng. Giờ và giá vé hiện hành không đưa lên trang vì nguồn đã đọc không xác nhận được.

“Gợi ý trải nghiệm của Dạo Việt” giữ thành khối riêng, là đề xuất biên tập chứ không giả làm dữ kiện hoặc trải nghiệm cá nhân. Không đưa ghi chú nghiên cứu nội bộ vào UI.

## 3. Nguồn đã mở/đọc

- VinWonders, [Cau Dat Tea Hill (Da Lat): A serene escape amidst lush greenery](https://vinwonders.com/en/wonderpedia/news/cau-dat-tea-hill-da-lat/), trang ghi ngày 08/06/2025.
- VnExpress, [Có gì ở ga Đà Lạt - điểm du lịch mới được công nhận?](https://vnexpress.net/co-gi-o-ga-da-lat-diem-du-lich-moi-duoc-cong-nhan-4762392.html), 29/06/2024.
- VnExpress, [Biệt điện mùa hè của vua Bảo Đại ở Đà Lạt](https://vnexpress.net/biet-dien-mua-he-cua-vua-bao-dai-o-da-lat-3134068.html), 19/01/2015.
- Tripadvisor: [Cau Dat Tea Hill](https://www.tripadvisor.com/Attraction_Review-g293922-d14155384-Reviews-Cau_Dat_Tea_Hill-Da_Lat_Lam_Dong_Province.html), [Dalat Railway Station And Museum](https://www.tripadvisor.com/Attraction_Review-g293922-d451014-Reviews-Dalat_Railway_Station_And_Museum-Da_Lat_Lam_Dong_Province.html), [Dalat Last King Summer Palace - Bao Dai Palace](https://www.tripadvisor.com/Attraction_Review-g293922-d28023373-Reviews-Dalat_Last_King_Summer_Palace_Bao_Dai_Palace-Da_Lat_Lam_Dong_Province.html). Review được diễn giải, không sao chép nguyên văn.
- Trang chính thức `dalat.vn` cho Cầu Đất/Ga/Dinh III và một số trang tỉnh Lâm Đồng được tìm thấy nhưng lần mở trực tiếp trả HTTP 500. Vì vậy **không dùng giờ/giá/điện thoại từ trích đoạn tìm kiếm làm dữ kiện UI**; báo cáo ghi rõ giới hạn, trang chỉ đưa các dữ kiện lịch sử/địa chỉ được hỗ trợ bởi nguồn đã đọc trực tiếp.

## 4. Ảnh và license

Đã xem bằng workspace viewer ảnh chính, phụ và texture hiện có:

- Cầu Đất: `images/caudat.webp`, `images/caudat-2.webp`, `images/tex/caudat.webp` — các khung đồi chè; chưa đủ bằng chứng so khớp nhị phân/ảnh gốc với Commons.
- Ga Đà Lạt: `images/ga.webp`, `images/ga-2.webp`, `images/tex/ga.webp` — ảnh mặt tiền nhà ga; chưa xác nhận đúng bản gốc Commons nào.
- Dinh III: `images/dinh.webp`, `images/dinh-2.webp`, `images/tex/dinh.webp` — các góc khác nhau của dinh; chưa xác nhận đúng file Commons.

Đã mở các trang file Commons từng được dẫn trước đó để đọc metadata (không chứng minh được local WebP là cùng ảnh):

- Cầu Đất: ℍmoong, ảnh “Đồi chè Cầu Đất, tháng 11 năm 2011 – 1/2”, CC BY 2.0 ([ảnh 1](https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t,_th%C3%A1ng_11_n%C4%83m_2011_-_1.jpg), [ảnh 2](https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t,_th%C3%A1ng_11_n%C4%83m_2011_-_2.jpg)).
- Ga: calflier001, `DA LAT GA VIETNAM JAN 2012 (6964311027).jpg`, CC BY-SA 2.0; Diane Selwyn, `Da Lat train station 02.JPG`, Public Domain ([ảnh calflier001](https://commons.wikimedia.org/wiki/File:DA_LAT_GA_VIETNAM_JAN_2012_(6964311027).jpg), [ảnh Diane Selwyn](https://commons.wikimedia.org/wiki/File:Da_Lat_train_station_02.JPG)).
- Dinh III: Sandra Cohen-Rose and Colin Rose, hai file `Dinh Bao Dai III` đang được dẫn trong footer cũ, CC BY-SA 2.0 ([23047655302](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_23047655302.jpg), [22643830927](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_22643830927.jpg)).

**Không gán các license trên cho WebP.** Footer `index.html`, `dalat.html`, `dalat-3d.html` đã thay ba dòng attribution chưa được đối chiếu bằng trạng thái chưa xác minh; credit ảnh trong ba data entry cũng không gán tác giả/license. Giữ cảnh báo quyền ảnh tour. Chưa tải hoặc thay ảnh. Cần đối chiếu pixel/binary với file gốc trước khi có thể cấp credit.

## 5. Tệp đã sửa

- `data/dalat.js` — nối ba data entry `caudat`, `ga`, `dinh`; gợi ý trải nghiệm, review, nguồn, credit ảnh chưa xác minh.
- `dalat-3d.html` — thêm link ảnh và CTA của ba mốc về `diadanh.html?id=caudat`, `?id=ga`, `?id=dinh`, có `from=3d` để trang chi tiết trả về đúng `#lm-4/5/6`; giữ nguyên camera/animation.
- `index.html`, `dalat.html`, `dalat-3d.html` — sửa đúng ba dòng credit hình ảnh chưa xác minh; không thay nội dung các địa danh khác.
- `css/style.css` — tăng vùng chạm của CTA dùng chung trên tour lên tối thiểu 44px; đây là style dùng chung nên tác động các CTA cả đợt 1 lẫn đợt 2, không đổi nội dung địa danh.
- `diadanh.html` — tăng cache revision cho data/script sang `20261212c`, để client tải data mới thay vì bản cache `20261212b`.
- Các bản gốc website có sửa đổi được đồng bộ vào đúng cấu trúc `UPLOAD/`; đối chiếu byte-identical.
- `docs/handover/BaoCao-B3-VIEC3-Dot2.md` — báo cáo đợt 2.

Không sửa `css/diadanh.css`, `js/diadanh.js`, camera, `js/main.js` hoặc nội dung ba địa danh đầu. CSS dùng chung hiện tại đã có layout responsive, ảnh 16:9/contain, link/touch target 44px; ảnh thẻ trong tour dùng `loading="lazy"`, alt và kích thước tường minh. Hero chi tiết giữ ưu tiên tải cao như cấu hình dùng chung hiện hành.

## 6. Kiểm thử và giới hạn

- `node --check data/dalat.js`, `node --check js/diadanh.js` — đạt.
- Node VM stub render ba ID mới; xác nhận gợi ý, nguồn, trạng thái credit chưa xác minh và URL quay lại từ `from=3d` — đạt.
- Kiểm tra tĩnh các stop IDs, route links và lazy-loading/alt của thẻ tour — đạt.
- `git diff --check` — đạt.
- Đã so từng file thay đổi với `UPLOAD/` bằng byte equality — đạt.
- Không có browser test thực tế, không chụp screenshot, không khẳng định viewport/visual/browser interaction đã kiểm thử. Các trang nguồn chính thức có trả HTTP 500 được ghi trên đây.

Không commit, push, mở PR; không chuyển sang đợt 3/3. Dừng chờ nghiệm thu.
