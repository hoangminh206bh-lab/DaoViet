# Việc còn lại của Dạo Việt

Cập nhật 30/12/2026. Làm xong việc nào thì xoá dòng đó.

## Nên làm trước khi nộp đơn affiliate

1. **Xem 58 ảnh cần xem lại.** Danh sách và lý do nằm ở đầu `docs/BANG-GIAY-PHEP.md`: 48 ảnh chụp cận công trình hoặc tượng, 8 ảnh có người cần xem lại, 1 ảnh có dấu tên người chụp, 1 ảnh minh hoạ không chụp đúng nơi đó. Ảnh có giấy phép mở của người chụp, nhưng công trình và người trong ảnh có thể có quyền riêng. Lý do phải để ý: luật Việt Nam từ 01/01/2023 cho chụp công trình, tượng đặt nơi công cộng để giới thiệu, *không nhằm mục đích thương mại* (Luật 07/2022/QH15, điều 25; xem [bản tóm tắt của Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/Vietnam)). Nơi nào có sẵn ảnh thay thì bảng đã ghi.
2. **Mở lại trang vé Phương Trang** ([futabus.vn](https://futabus.vn/)), xem giá TP.HCM – Đà Lạt có đúng 320.000 đồng một người không. Trang này chặn trình duyệt tự động, nên giá lấy từ bản lưu trên máy tìm kiếm của trang đặt vé, chuyến 17/12/2026. Sai thì sửa trong `js/app/gia-da-lat.js`.
3. **Chạy kiểm tra link ra ngoài** trên máy của mình: `node scripts/kiem-link.mjs --ngoai`. Khoảng 1.000 link nguồn và ghi công chưa được kiểm tra, vì máy dựng web không mở được phần lớn các trang đó.
4. **Đọc điều khoản của chương trình định nộp.** Có nơi đòi tên miền riêng, lượng khách tối thiểu, hoặc cách ghi câu hoa hồng khác với câu đang có ở chân trang.

## Rủi ro cần biết

- **GitHub Pages.** [Điều khoản](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features) không cho dùng Pages để chạy một việc kinh doanh trên mạng hay trang bán hàng, và không nói gì về link tiếp thị. Web hiện chỉ giới thiệu, chưa có link nào. Khi được duyệt và gắn link thật thì nên tính chuyện chuyển nơi đặt web.
- **Bản đồ đường phố** dùng OpenFreeMap: cho dùng thương mại, không cần khoá, không cookie, nhưng có thể dừng mà không báo trước. Lúc đó bản đồ vẫn hiện nền xa, địa danh và đường đi, chỉ mất tên đường. Điều khoản yêu cầu người gắn bản đồ đủ 18 tuổi và phải giữ dòng ghi nguồn ở góc bản đồ.
- **Lịch sử Git vẫn còn 3 ảnh đã xoá** và ảnh của bản web cũ. Kho mã đang để công khai nên người khác vẫn xem được. Muốn mất hẳn thì phải viết lại lịch sử, việc này cần làm riêng và cẩn thận.

## Ảnh chưa có link giấy phép (8 ảnh)

Trang gốc ghi là phạm vi công cộng, nhưng chưa tra được đúng loại vì Wikimedia Commons giới hạn số lần hỏi. Mở trang gốc, xem khung giấy phép, rồi điền `licenseUrl` ở `data/credits.json` và `data/places/<mã>.json` (ví dụ `https://commons.wikimedia.org/wiki/Template:PD-self`).

| Địa danh | Tệp | Xem ở |
|---|---|---|
| [Làng chài Hàm Ninh](https://daoviet.id.vn/dia-danh.html?id=lang-chai-ham-ninh) | `img/h/lang-chai-ham-ninh.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Fishignet.jpg) |
| [Miếu bà Phi Yến](https://daoviet.id.vn/dia-danh.html?id=mieu-ba-phi-yen) | `img/h/mieu-ba-phi-yen.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:An_S%C6%A1n_Mi%E1%BA%BFu_%E1%BB%9F_C%C3%B4n_%C4%90%E1%BA%A3o_n%C6%A1i_th%E1%BB%9D_b%C3%A0_Phi_Y%E1%BA%BFn.jpg) |
| [Hồ Dầu Tiếng](https://daoviet.id.vn/dia-danh.html?id=ho-dau-tieng) | `img/h/ho-dau-tieng.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Dau_Tieng_Lake_-_50766650163.png) |
| [Viện Hải dương học Nha Trang](https://daoviet.id.vn/dia-danh.html?id=vien-hai-duong-hoc) | `img/h/vien-hai-duong-hoc.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Vi%E1%BB%87n_H%E1%BA%A3i_d%C6%B0%C6%A1ng_h%E1%BB%8Dc_-_B%E1%BA%A3o_t%C3%A0ng_H%E1%BA%A3i_d%C6%B0%C6%A1ng_h%E1%BB%8Dc.jpg) |
| [Núi Phja Oắc – Phja Đén](https://daoviet.id.vn/dia-danh.html?id=phja-oac) | `img/g/phja-oac-2.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Rung_suong_mu_Phia_Oac.JPG) |
| [Vườn quốc gia Bạch Mã](https://daoviet.id.vn/dia-danh.html?id=vuon-quoc-gia-bach-ma) | `img/g/vuon-quoc-gia-bach-ma-1.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Thacdoquyen.jpg) |
| [Lăng Thoại Ngọc Hầu](https://daoviet.id.vn/dia-danh.html?id=lang-thoai-ngoc-hau) | `img/h/lang-thoai-ngoc-hau.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Tr%C6%B0%E1%BB%9Bc_l%C4%83ng_Th%E1%BA%A1i_Ng%E1%BB%8Dc_H%E1%BA%A7u.jpg) |
| [Nhà cổ Bình Thủy](https://daoviet.id.vn/dia-danh.html?id=nha-co-binh-thuy) | `img/h/nha-co-binh-thuy.webp` | [trang gốc](https://commons.wikimedia.org/wiki/File:Nha_co_Binh_Thuy_1.jpg) |

## Địa danh Đà Lạt còn thiếu

Web có 32 nơi ở Đà Lạt, gồm cả Puppy Farm, làng hoa Vạn Thành, Samten Hills, Thác Pongour, Làng Cù Lần, Thác Voi (kèm chùa Linh Ẩn) và Thiền viện Vạn Hạnh. Ngày 30/12/2026 đã thêm Chợ Đà Lạt ban ngày và Thác Bảo Đại. So với hai tour đang bán của Hoa Dalat Travel ([nội thành](https://hoadalattravel.vn/tour-da-lat/tour-noi-thanh-da-lat/), [TP.HCM – Đà Lạt 3 ngày 2 đêm](https://hoadalattravel.vn/tour-da-lat/tour-sai-gon-da-lat-3-ngay-2-dem/), xem ngày 30/12/2026), web có 15 trong 19 điểm. Còn thiếu Rừng hoa, đồi cẩm tú cầu, Dapa Hill và xưởng mứt BerryLand.

Mỗi nơi dưới đây chỉ còn thiếu ảnh giấy phép mở. Có ảnh thì làm theo phần 5 trong `HUONG-DAN.md`. Toạ độ lấy từ OpenStreetMap, trừ chỗ ghi khác.

Hai ảnh mới lấy từ [hồ sơ Antigravity](https://github.com/hoangminh206bh-lab/DaoViet/blob/5e2b60da3d405cffe2adcca4c30b0fa49a80663f/docs/handover/anh-da-lat-youtube/NGUON.md). Hồ sơ ghi CC BY và ngày đăng, không ghi phiên bản giấy phép hay ngày quay. YouTube trả HTTP 403 lúc đối chiếu. Ảnh Puppy Farm có khách đứng nghiêng bên trái. Đã xem lại cả 9 ảnh. Hai khung dùng cho Puppy Farm và làng hoa Vạn Thành không có chữ hay logo đè lên, không có trẻ em trong ảnh. Bảy ảnh còn lại bị viền đen, tên kênh, logo hoặc chỉ thấy cận cảnh hoa.

| Nơi | Toạ độ | Giá, giờ (tháng 12/2026) | Nguồn | Ảnh |
|---|---|---|---|---|
| Dapa Hill | chưa có | 100.000đ, xem lại | [Lâm Đồng Tours](https://lamdongtours.com/dia-diem-du-lich-da-lat/check-in/dapa-hill-da-lat/) | Chưa có |
| Vườn cẩm tú cầu | tuỳ vườn | chưa có | [Lâm Đồng Tours](https://lamdongtours.com/dia-diem-du-lich-da-lat/thien-nhien/vuon-hoa-cam-tu-cau-da-lat/) | Pexels có ảnh cô gái váy hồng giữa vườn cẩm tú cầu Đà Lạt, nằm trong [trang tìm kiếm này](https://www.pexels.com/search/dalat%20flower%20garden/); cần mở bằng trình duyệt để lấy link ảnh |
| Rừng hoa Đà Lạt | chưa có | chưa có | [Lâm Đồng Tours](https://lamdongtours.com/dia-diem-du-lich-da-lat/check-in/rung-hoa-da-lat/) | Chưa có |

Chưa có thông tin lẫn ảnh: xưởng mứt BerryLand, ZooDoo, Mongo Land, Dalat Wonderland.

Crazy House (Biệt thự Hằng Nga) từng có rồi được thay bằng Thung lũng Tình Yêu, vì chưa rõ quyền đối với công trình. Muốn đưa lại thì xem kỹ chỗ này trước.

Trang lập lịch có Chợ Đà Lạt, Làng Cù Lần, Thiền viện Vạn Hạnh và Puppy Farm. Ghim Vạn Thành chỉ khu làng nghề, chưa có giá vé và giờ mở cửa chung cho các vườn. Thác Bảo Đại, Thác Pongour, Thác Voi và Samten Hills ở xa nên để ngoài lịch. Chưa xác nhận giá vé trẻ em ở Làng Cù Lần. Giờ Thác Pongour (7:00–17:30) theo trang Nam Thiên Travel cập nhật 27/01/2026. Giá vé Thác Voi (20.000đ) lấy từ một bài cũ, trên web ghi "Tham khảo". Giờ Thiền viện Vạn Hạnh (7:00–19:00) theo trang Hoa Dalat Travel cập nhật 26/10/2026, giờ Thác Voi (8:00–17:00) theo trang Lâm Đồng Tours cập nhật 23/06/2026; cổng du lịch tỉnh ghi thác đóng lúc 16:00 nhưng không có ngày cập nhật, nên trên web có dặn tới trước 16:00.

## Giá chưa có hoặc chưa chắc

Trang lập lịch & dự toán Đà Lạt (`da-lat-2-ngay-1-dem.html`) hiện mới lưu nháp cục bộ trên máy khách (gồm ghi chú riêng tư, bản nháp, tuổi và chiều cao trẻ em — đã khai báo trong `js/app/policy.js`); hồ sơ tách 3 phần Lưu trú / Xe / Vé tham quan đều ở trạng thái **Dự kiến**, chưa có đăng nhập, trang đối tác hay thanh toán. Các khoản giá còn thiếu hoặc cần kiểm tra thêm:

- Vé xe chiều về: các nơi ghi từ 290.000 đến 470.000 đồng, chưa có giá của nhà xe. Trang ghi "chưa có giá" và để ô cho khách tự nhập. Xem được giá Phương Trang chiều Đà Lạt – TP.HCM thì điền vào `BUS.back` trong `js/app/gia-da-lat.js`.
- Đi theo tour của đối tác: chưa làm, đợi có đối tác thật gửi lịch dừng, giá và quy định. Không dựng tour mẫu.
- Vé xe từ Nha Trang, Đà Nẵng, Cần Thơ: có giá tham khảo nhưng chưa đưa lên trang. [MerPerle](https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/xe-di-da-lat) (cập nhật 08/12/2026) ghi Nha Trang 180.000 đến 230.000 đồng, Đà Nẵng 450.000 đến 800.000 đồng, xe chạy từ 13:30 đến 18:00; [vietnamtourism.com](https://www.vietnamtourism.com/vi/transport/can-tho-da-lat) (10/12/2026) ghi Cần Thơ từ 600.000 đồng.
- Giờ tới của xe sáng, xe nhà là ước tính theo số tiếng đường (`roadHours` trong `ORIGINS`). Hà Nội và tỉnh khác chưa có số nên đang dùng mốc của TP.HCM, trang có câu nhắc. Máy bay chỉ chọn được giờ đáp muộn nhất là 18 giờ (`ARRIVE` trong `js/app/tinh-chuyen.js`).
- Luật chở trẻ em bằng xe máy (Điều 33 Luật Trật tự, an toàn giao thông đường bộ) đọc qua hai trang báo, chưa mở được văn bản gốc.
- Vé máy bay, vé xe từ nơi khác TP.HCM và giá phòng homestay / villa / resort: khách tự nhập (khi chưa nhập tiền phòng, tổng tiền và thanh điện thoại ghi rõ "chưa gồm tiền phòng").
- Giá thuê ô tô có tài xế lấy từ [bảng giá Lâm Đồng Tours](https://lamdongtours.com/thue-o-to-da-lat/) cập nhật 3/6/2026, có ghi số chỗ. Nơi khác ghi khác: [Hoa Dalat Travel](https://hoadalattravel.vn/thue-o-to-da-lat/) từ 1,2 triệu xe 4 chỗ, 1,4 triệu xe 7 chỗ, 1,8 triệu xe 16 chỗ; MerPerle 500.000 đến 850.000 đồng nhưng không ghi mấy chỗ. Có đối tác xe thì sửa `CARS` trong `js/app/gia-da-lat.js`, xe 29 và 45 chỗ ở `COACHES` trong `js/app/group.js`.
- Lịch nghỉ lễ 2027 (`HOLIDAYS`) tính theo ngày lễ trong luật và tin báo tra qua máy tìm kiếm, chưa mở được văn bản gốc. Xem lại Tết (4/2 đến 10/2) và Quốc khánh (2/9 đến 5/9).
- Giờ nhận phòng và phụ thu vào sớm của Pine Hill: trang của họ không ghi. Gọi 0981 393 039 hỏi rồi điền vào `STAYS` trong `js/app/gia-da-lat.js`.
- Vé Hồ Than Thở, Bảo tàng Lâm Đồng, Thung lũng Vàng, Bảo tàng Trà Long Đỉnh, và vé trẻ em ở Thác Prenn (đang tính như người lớn).
- Tiền xăng, cà phê, quà, bữa trưa dọc đường không cộng sẵn vì mỗi người mỗi khác, trang có ô để khách tự điền; các dòng đã tính cũng sửa trực tiếp từng dòng được.
- Thời gian kẹt xe và xếp hàng ngày cuối tuần, lễ Tết là ước tính, chưa có nơi nào đo. Chỉ có cáp treo là có chỗ dựa: cẩm nang MerPerle ghi cuối tuần và ngày lễ hàng chờ có thể lâu hơn cả thời gian ngồi cáp (12 phút). Sửa ở `wait` và `WHEN` trong `js/app/gia-da-lat.js`.
- Giá ngày lễ mới có của xe máy, Thác Prenn và Thung lũng Tình Yêu. Phòng, xe khách và các vé khác vẫn tính giá thường.
- Giá xe máy, món ăn và vài vé tham quan lấy từ cẩm nang của khách sạn MerPerle (họ ghi kiểm tra tháng 10/2026), không phải do nơi bán đăng.
- Trang booking hiện chỉ hỗ trợ tiếng Việt; chưa dịch sang Anh, Trung, Hàn, Nhật và chưa nhân rộng sang 34 vùng còn lại.

86 địa danh còn nhãn "chưa xác minh" ở giá vé:

- Đà Lạt: Dinh Bảo Đại (Dinh III), Thung lũng Tình Yêu, Bảo tàng Lâm Đồng, Thác Prenn, Thung lũng Vàng, Hồ Than Thở, Bảo tàng Trà Long Đỉnh, Thác Voi
- Vũng Tàu: Hồ Mây Park, Sun World Vũng Tàu Aqua Adventure
- Hà Giang: Sông Nho Quế và Hẻm Tu Sản, Bãi đá Mặt Trăng Đồng Văn
- Mũi Né: Bàu Trắng, Suối Tiên Mũi Né
- Phan Thiết: Tháp Pô Sah Inư, Hải đăng Kê Gà, Dinh Vạn Thủy Tú, Chùa Núi Tà Cú
- Hà Nội: Chùa Trấn Quốc và Hồ Tây, Nhà hát Lớn Hà Nội, Chùa Một Cột
- Sa Pa: Đỉnh Fansipan, Thung lũng Mường Hoa, Bản Cát Cát, Thác Bạc
- Cao Bằng: Thác Bản Giốc, Động Ngườm Ngao, Hồ Thang Hen, Núi Phja Oắc – Phja Đén
- Mộc Châu: Thác Dải Yếm, Rừng thông Bản Áng, Cầu kính Bạch Long
- Mai Châu: Bản Lác, Pù Luông
- Cát Bà: Pháo đài Thần Công
- Đà Nẵng: Bà Nà Hills và Cầu Vàng
- Hội An: Rừng dừa Bảy Mẫu, Làng gốm Thanh Hà, Làng rau Trà Quế
- Phong Nha – Kẻ Bàng: Hang Sơn Đoòng, Hang Én
- Quy Nhơn: Eo Gió, Kỳ Co, Tháp Đôi, Tháp Bánh Ít, Hòn Khô
- Phú Yên: Gành Đá Đĩa, Mũi Điện, Bãi Xép
- Nha Trang: Hòn Mun và vịnh Nha Trang
- Buôn Ma Thuột: Bảo tàng Thế giới Cà phê, Buôn Đôn, Biệt điện Bảo Đại, Bảo tàng Đắk Lắk, Di tích Nhà đày Buôn Ma Thuột
- Thành phố Hồ Chí Minh: Rừng ngập mặn Cần Giờ, Landmark 81
- Cần Thơ: Nhà cổ Bình Thủy, Vườn cò Bằng Lăng
- Bến Tre: Cồn Phụng, Bảo tàng Bến Tre, Sân chim Vàm Hồ
- Châu Đốc: Rừng tràm Trà Sư, Đồi Tức Dụp, Núi Sam
- Phú Quốc: Vườn quốc gia Phú Quốc, Suối Tranh, Cáp treo Hòn Thơm
- Tây Ninh: Núi Bà Đen, Vườn quốc gia Lò Gò – Xa Mát
- Đồng Nai: Khu du lịch Bửu Long, Núi Chứa Chan
- Mù Cang Chải: La Pán Tẩn
- Huế: Vườn quốc gia Bạch Mã
- Lý Sơn: Đảo Lý Sơn (đảo Lớn), Cổng Tò Vò
- Côn Đảo: Hòn Bảy Cạnh
- Sa Đéc – Đồng Tháp: Nhà cổ Huỳnh Thủy Lê, Vườn quốc gia Tràm Chim
- Cà Mau: Mũi Cà Mau, Vườn quốc gia U Minh Hạ, Hòn Đá Bạc
- Hà Tiên: Thạch Động, Biển Mũi Nai
- Sóc Trăng – Bạc Liêu: Cánh đồng điện gió Bạc Liêu, Nhà Công tử Bạc Liêu

## Hai trang thêm ngày 30/12/2026

- `di-doan.html` (Đi đông người) chỉ soạn phiếu để khách tự gửi, không gửi đi đâu và không lưu. Có đối tác nhận khách đoàn thì mới thêm nút gửi thẳng cho họ.
- `ve-dao-viet.html` (Về Dạo Việt) đang ghi "chưa hợp tác với công ty nào và chưa gắn link nhận hoa hồng". **Ngày gắn link hoa hồng đầu tiên phải sửa câu này** ở mục "Có ai trả tiền cho Dạo Việt không" trong `js/app/about.js`, đủ 5 thứ tiếng.
- Vũng Tàu, Hà Giang và 32 vùng còn lại chưa có trang tính tiền như Đà Lạt.

## Chưa kiểm tra

- Chưa thử trên điện thoại thật, mới giả lập iPhone và màn hình 390 px.
- Chưa thử lúc EmailJS hỏng trên web thật. Đã giả lập trên máy: trang báo lỗi và hiện nút gửi bằng email.
- Bản dịch Anh, Trung, Hàn, Nhật chưa có người bản xứ đọc lại.
- Chưa mở xem 12 đoạn quay màn hình trong `docs/handover/media/`, và ảnh ghép `docs/handover/anh-de-duyet/previews/ContactSheet-9-Dia-Danh.png` có thể còn hình nhỏ của ảnh không rõ nguồn. Cả hai không được đưa lên web, nhưng vẫn nằm trong kho mã công khai.

## Việc nhỏ

- **Tag dự phòng chưa lên GitHub.** Máy dựng web không có quyền đẩy tag. Bản cũ vẫn an toàn trong lịch sử của `main`, mã `111b10f`. Muốn có tag thì chạy trên máy mình:

  ```bash
  git fetch origin
  git tag -a backup-truoc-affiliate-20261229 111b10f -m "Bản web trước khi chuẩn bị nộp affiliate"
  git push origin backup-truoc-affiliate-20261229
  ```

- **Bài kiểm tra "Tuyết và cánh hoa né chữ" thỉnh thoảng báo hỏng** trên GitHub (3 lần trong 30 lần chạy gần nhất), vì tuyết và hoa rơi ngẫu nhiên. Web vẫn đăng bình thường. Thấy dấu đỏ ở *Browser i18n QA* thì bấm vào đọc: nếu chỉ hỏng đúng bài này thì chạy lại, hỏng bài khác thì phải sửa.
- Trang trí Tết tự hiện từ 1/1 tới rằm tháng Giêng, ngày rằm đang ghi cho năm 2027. Sang năm phải sửa trong `js/app/store.js`, dòng dưới chữ "Trang trí theo mùa".
