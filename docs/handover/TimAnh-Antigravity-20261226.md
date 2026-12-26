# Việc cho Antigravity: tìm ảnh mới cho 122 địa danh

Ảnh chính của 118 địa danh dưới đây chụp từ 2018 trở về trước, thêm 4 nơi chưa có ảnh. Việc của bạn là **tìm, tải và ghi nguồn**. Việc đưa ảnh vào web (cắt cỡ, chú thích, dịch, ghi công) do Claude làm sau khi kiểm tra.

## Ảnh cần tìm

1. **Từ trên cao hoặc toàn cảnh.** Không lấy ảnh zoom, ảnh cận cảnh đồ vật, cây cỏ hay mặt người.
2. **Đúng địa danh.** Trang ảnh phải ghi tên nơi đó, hoặc cảnh trong ảnh nhận ra được chắc chắn. Không lấy cảnh "trông giống".
3. **Mới.** Ưu tiên chụp từ 2022, chấp nhận từ 2020. Xem **ngày chụp** (Taken at / Taken on), không phải ngày đăng.
4. **Ảnh ngang**, rộng ít nhất 1600 px. Ảnh dọc chỉ lấy khi không còn ảnh nào khác.
5. Không có chữ, logo, viền trắng, đám đông che cảnh. Không lấy ảnh AI hay ảnh ghép.

## Nguồn được dùng

Chỉ lấy ảnh dùng tự do, không phải xin phép:

| Nguồn | Điều kiện |
|---|---|
| Pexels | mọi ảnh thường |
| Unsplash | trừ ảnh Unsplash+ |
| Pixabay | trừ ảnh AI |
| Flickr | chỉ CC BY, CC BY-SA, CC0, Public Domain |
| Wikimedia Commons | chỉ CC BY, CC BY-SA, CC0, Public Domain |

**Không dùng:** TikTok, Facebook, Instagram, YouTube, Google Hình ảnh, Pinterest, báo, trang tour, giấy phép có NC hoặc ND. Kể cả khi ảnh đẹp.

Mở trang bằng trình duyệt và tải từng ảnh. Trang nào chặn hoặc hiện bước xác minh người thật thì dừng, nhờ chủ web bấm, không tìm cách lách.

## Cách nộp

1. Tạo nhánh `anh-moi` từ `main` mới nhất. **Không** đẩy lên `main`, không gộp, không mở PR.
2. Chỉ thêm tệp trong `docs/handover/anh-moi/`. **Không sửa tệp nào khác.**
3. Mỗi nơi 1 ảnh, tên tệp là `<id>.jpg`. Có thêm ảnh thứ hai thật đẹp thì đặt `<id>-2.jpg`. Tải cỡ khoảng 1920 px, dưới 1,5 MB, giữ nguyên ảnh gốc (không cắt, không chỉnh màu).
4. Mỗi ảnh có một dòng trong `docs/handover/anh-moi/nguon.json`:

```json
[
  {
    "id": "ky-co",
    "file": "ky-co.jpg",
    "trang": "https://www.pexels.com/photo/...",
    "tacGia": "tên đúng như trên trang",
    "giayPhep": "Pexels License",
    "ngayChup": "2024-05-10",
    "noiGhiTrenTrang": "Quy Nhơn, Bình Định",
    "chacDungNoi": true,
    "ghiChu": ""
  }
]
```

- Không biết ngày chụp thì ghi `"ngayChup": null` và ghi ngày đăng vào `ghiChu`. Không đoán.
- Trang không ghi rõ nơi chụp thì để `"chacDungNoi": false` và nói lý do.
- `trang` là trang của ảnh, không phải đường dẫn tệp ảnh hay trang tìm kiếm.

5. Nơi nào không có ảnh đạt thì ghi vào `docs/handover/anh-moi/khong-tim-thay.md` kèm từ khóa đã thử. **Để trống tốt hơn lấy ảnh sai nơi.**
6. Cứ khoảng 10 nơi thì commit và đẩy nhánh một lần, để lỡ dừng giữa chừng vẫn giữ được phần đã làm.

Tìm bằng cả tên tiếng Việt và tiếng Anh, thử thêm chữ `aerial`, `drone`, `flycam`, `panorama`, `toàn cảnh`.

## Trước khi báo xong

- Mở lại từng ảnh và nhìn bằng mắt: đúng nơi, góc rộng, không chữ.
- Mỗi ảnh có đúng một dòng trong `nguon.json`; mỗi `id` có trong bảng dưới.
- Báo số nơi đã có ảnh, số nơi không tìm được, số ảnh `chacDungNoi: false`.

## Danh sách

Làm theo thứ tự. "Ảnh đang dùng" là năm chụp của ảnh cũ.

### Đợt 1: ảnh bìa vùng (5 nơi)

| id | Nơi | Vùng | Ảnh đang dùng | Tên tiếng Anh để tìm | Góc nên lấy |
|---|---|---|---|---|---|
| `doi-cat-bay` | Đồi cát bay Mũi Né | Mũi Né | 2008 | Red Sand Dunes | đồi cát rộng, đường gợn gió, ít người |
| `doi-che-moc-chau` | Đồi chè Mộc Châu | Mộc Châu | 2017 | Moc Chau Tea Hills | đồi chè hình trái tim hoặc các luống chè uốn, từ trên cao |
| `con-phung` | Cồn Phụng | Bến Tre | 2013 | Con Phung (Phoenix Islet) | cồn giữa sông Tiền, vườn dừa, từ trên cao |
| `vuon-quoc-gia-cat-tien` | Vườn quốc gia Cát Tiên | Đồng Nai | 2008 | Cat Tien National Park | rừng, Bàu Sấu hoặc sông Đồng Nai, từ trên cao |
| `hon-bay-canh` | Hòn Bảy Cạnh | Côn Đảo | 2014 | Bay Canh Island | đảo và bãi cát, từ trên cao |

### Đợt 2: nơi nổi tiếng (47 nơi)

| id | Nơi | Vùng | Ảnh đang dùng | Tên tiếng Anh để tìm | Góc nên lấy |
|---|---|---|---|---|---|
| `langbiang` | Núi Langbiang | Đà Lạt | 2009 | Langbiang Mountain | đỉnh núi hoặc đồi Radar nhìn xuống Suối Vàng, đồi thông |
| `caudat` | Đồi chè Cầu Đất | Đà Lạt | 2011 | Cau Dat Tea Hills | đồi chè trải rộng, mây sớm, nhìn từ trên cao |
| `ga` | Ga Đà Lạt | Đà Lạt | 2015 | Da Lat Railway Station | toàn bộ mặt tiền ba mái nhọn, khoảng sân phía trước |
| `dinh` | Dinh Bảo Đại (Dinh III) | Đà Lạt | 2012 | Bao Dai Summer Palace (Palace III) | cả tòa Dinh III và khu vườn, chụp từ xa |
| `datanla` | Thác Datanla | Đà Lạt | 2007 | Datanla Waterfall | cả dòng thác giữa rừng thông |
| `thunglungtinhyeu` | Thung lũng Tình Yêu | Đà Lạt | 2011 | Valley of Love | hồ Đa Thiện và đồi thông nhìn từ trên cao |
| `truclam` | Thiền viện Trúc Lâm | Đà Lạt | 2009 | Truc Lam Zen Monastery | thiền viện nhìn xuống hồ Tuyền Lâm |
| `linhphuoc` | Chùa Linh Phước | Đà Lạt | 2011 | Linh Phuoc Pagoda | tháp chuông và sân chùa |
| `hai-dang-vung-tau` | Hải đăng Vũng Tàu | Vũng Tàu | 2012 | Vung Tau Lighthouse | tháp trắng trên Núi Nhỏ, biển phía sau |
| `cot-co-lung-cu` | Cột cờ Lũng Cú | Hà Giang | 2013 | Lung Cu Flag Tower | cột cờ trên đỉnh Núi Rồng, ruộng và bản phía dưới |
| `mui-ne` | Biển Mũi Né | Mũi Né | 2008 | Mui Ne Beach | bờ biển cong nhìn từ trên cao |
| `bau-trang` | Bàu Trắng | Mũi Né | 2016 | White Sand Dunes (Bau Trang) | đồi cát trắng ôm hồ nước |
| `suoi-tien-mui-ne` | Suối Tiên Mũi Né | Mũi Né | 2011 | Fairy Stream | dòng suối giữa vách cát đỏ và trắng |
| `thap-po-sah-inu` | Tháp Pô Sah Inư | Phan Thiết | 2011 | Po Sah Inu Cham Towers | cụm tháp Chăm trên đồi nhìn ra biển |
| `nui-ta-cu` | Chùa Núi Tà Cú | Phan Thiết | 2011 | Ta Cu Mountain Pagoda | tượng Phật nằm lớn trên núi, cây xanh xung quanh |
| `hoang-thanh-thang-long` | Hoàng thành Thăng Long | Hà Nội | 2015 | Imperial Citadel of Thang Long | Đoan Môn hoặc Cột cờ Hà Nội, cả khuôn viên |
| `nha-tho-lon-ha-noi` | Nhà thờ Lớn Hà Nội | Hà Nội | 2011 | St. Joseph's Cathedral, Hanoi | cả hai tháp chuông và quảng trường |
| `ban-cat-cat` | Bản Cát Cát | Sa Pa | 2009 | Cat Cat Village | bản, ruộng bậc thang và suối dưới thung lũng |
| `dong-nguom-ngao` | Động Ngườm Ngao | Cao Bằng | 2016 | Nguom Ngao Cave | lòng động rộng, thạch nhũ |
| `pac-bo` | Khu di tích Pác Bó | Cao Bằng | 2016 | Pac Bo Historic Site | suối Lênin nước xanh và núi rừng |
| `thac-dai-yem` | Thác Dải Yếm | Mộc Châu | 2008 | Dai Yem Waterfall | cả thác trắng giữa rừng |
| `deo-thung-khe` | Đèo Thung Khe | Mai Châu | 2018 | Thung Khe Pass | đèo đá trắng, nhìn xuống thung lũng Mai Châu |
| `chua-thien-mu` | Chùa Thiên Mụ | Huế | 2010 | Thien Mu Pagoda | tháp Phước Duyên bên sông Hương, từ trên cao |
| `rung-dua-bay-mau` | Rừng dừa Bảy Mẫu | Hội An | 2016 | Bay Mau Coconut Forest | rừng dừa nước và thuyền thúng nhìn từ trên cao |
| `hang-son-doong` | Hang Sơn Đoòng | Phong Nha – Kẻ Bàng | 2016 | Son Doong Cave | hố sụt có ánh sáng rọi vào, lòng hang khổng lồ |
| `ky-co` | Kỳ Co | Quy Nhơn | 2015 | Ky Co Beach | bãi biển nước hai màu dưới vách núi, từ trên cao |
| `ghenh-rang-tien-sa` | Ghềnh Ráng Tiên Sa | Quy Nhơn | 2011 | Ghenh Rang Tien Sa | bãi đá, đồi và biển Quy Nhơn |
| `mui-dien` | Mũi Điện | Phú Yên | 2017 | Mui Dien Cape | hải đăng trên mũi đất nhìn ra biển |
| `hon-chong` | Hòn Chồng | Nha Trang | 2003 | Hon Chong Rocks | khối đá lớn sát biển, vịnh Nha Trang phía sau |
| `buon-don` | Buôn Đôn | Buôn Ma Thuột | 2004 | Buon Don | sông Sêrêpôk, cầu treo, nhà dài |
| `ho-lak` | Hồ Lắk | Buôn Ma Thuột | 2010 | Lak Lake | mặt hồ, thuyền độc mộc, núi phía xa |
| `cho-ben-thanh` | Chợ Bến Thành | Thành phố Hồ Chí Minh | 2013 | Ben Thanh Market | cả mặt chợ và quảng trường mới, từ trên cao |
| `ben-ninh-kieu` | Bến Ninh Kiều | Cần Thơ | 2018 | Ninh Kieu Wharf | bến sông và cầu đi bộ, từ trên cao hoặc lúc lên đèn |
| `nha-co-binh-thuy` | Nhà cổ Bình Thủy | Cần Thơ | 2008 | Binh Thuy Ancient House | cả mặt tiền ngôi nhà và sân |
| `ba-chua-xu-nui-sam` | Miếu Bà Chúa Xứ núi Sam | Châu Đốc | 2014 | Ba Chua Xu Temple | miếu mái xanh dưới chân Núi Sam |
| `dinh-cau-cho-dem` | Dinh Cậu và chợ đêm Dương Đông | Phú Quốc | 2013 | Dinh Cau Rock & Night Market | Dinh Cậu trên mỏm đá sát biển |
| `nha-tu-con-dao` | Hệ thống nhà tù Côn Đảo | Côn Đảo | 2014 | Con Dao Prisons | khu trại, tường đá nhìn rộng |
| `nghia-trang-hang-duong` | Nghĩa trang Hàng Dương | Côn Đảo | 2014 | Hang Duong Cemetery | khuôn viên cây xanh, trang nghiêm |
| `bai-dam-trau` | Bãi Đầm Trầu | Côn Đảo | 2014 | Dam Trau Beach | bãi biển trong xanh, từ trên cao |
| `toa-thanh-cao-dai` | Tòa Thánh Cao Đài Tây Ninh | Tây Ninh | 2014 | Cao Dai Holy See | cả tòa thánh hai tháp nhìn từ trước hoặc trên cao |
| `khu-du-lich-buu-long` | Khu du lịch Bửu Long | Đồng Nai | 2013 | Buu Long Park | hồ nước giữa núi đá |
| `yen-tu` | Yên Tử | Vịnh Hạ Long | 2016 | Yen Tu Mountain | chùa Đồng trên đỉnh, biển mây, hoặc khu Hoa Yên |
| `deo-khau-pha` | Đèo Khau Phạ | Mù Cang Chải | 2005 | Khau Pha Pass | đèo và thung lũng Lìm Mông, từ trên cao |
| `lang-co` | Vịnh Lăng Cô | Huế | 2015 | Lang Co Bay | vịnh, đầm Lập An và dải cát, từ trên cao |
| `bao-tang-chung-tich-chien-tranh` | Bảo tàng Chứng tích Chiến tranh | Thành phố Hồ Chí Minh | 2012 | War Remnants Museum | tòa nhà và sân trưng bày nhìn rộng |
| `nui-chua-chan` | Núi Chứa Chan | Đồng Nai | 2012 | Chua Chan Mountain | ngọn núi giữa đồng, hoặc nhìn từ đỉnh |
| `ho-tri-an` | Hồ Trị An | Đồng Nai | 2012 | Tri An Lake | mặt hồ, đảo nhỏ, hoàng hôn, từ trên cao |

### Đợt 3: các nơi còn lại (70 nơi)

| id | Nơi | Vùng | Ảnh đang dùng | Tên tiếng Anh để tìm | Góc nên lấy |
|---|---|---|---|---|---|
| `vuonhoa` | Vườn hoa thành phố Đà Lạt | Đà Lạt | 2007 | Da Lat Flower Garden | luống hoa trải rộng, không cận một bông |
| `bao-tang-lam-dong` | Bảo tàng Lâm Đồng | Đà Lạt | 2011 | Lam Dong Museum | tòa nhà bảo tàng và khuôn viên |
| `cap-treo-da-lat` | Đồi Robin và Cáp treo Đà Lạt | Đà Lạt | 2011 | Da Lat Cable Car | cabin trên ngọn thông, đồi núi phía sau |
| `thac-prenn` | Thác Prenn | Đà Lạt | 2015 | Prenn Falls | cả màn thác nhìn từ phía trước |
| `thung-lung-vang` | Thung lũng Vàng | Đà Lạt | 2013 | Golden Valley | đồi thông bên hồ Đankia – Suối Vàng |
| `ho-than-tho` | Hồ Than Thở | Đà Lạt | 2013 | Ho Than Tho Lake | mặt hồ và rừng thông |
| `chua-linh-son` | Chùa Linh Sơn | Đà Lạt | 2014 | Linh Son Pagoda | mặt trước chùa, sân và cây |
| `ca-phe-tung` | Cà phê Tùng | Đà Lạt | 2011 | Cafe Tung | mặt tiền quán hoặc cả gian trong quán |
| `bach-dinh` | Bạch Dinh | Vũng Tàu | 2013 | White Palace (Villa Blanche) | tòa nhà trắng giữa cây, nhìn ra biển |
| `dinh-than-thang-tam` | Đình thần Thắng Tam | Vũng Tàu | 2016 | Thang Tam Communal House | cổng và mái đình, ít người |
| `nha-lon-long-son` | Nhà Lớn Long Sơn (Đền Ông Trần) | Vũng Tàu | 2013 | Long Son Great House | toàn khu nhà cổ và sân |
| `ho-may-park` | Hồ Mây Park | Vũng Tàu | 2011 | Ho May Park | cáp treo và Núi Lớn nhìn ra biển |
| `thich-ca-phat-dai` | Thích Ca Phật Đài | Vũng Tàu | 2014 | Thich Ca Phat Dai | tượng Phật trắng trên sườn Núi Lớn |
| `xom-chai-long-son` | Xóm chài Long Sơn | Vũng Tàu | 2013 | Long Son fishing hamlet | nhà bè trên sông nước nhìn từ trên cao |
| `hon-ba` | Hòn Bà | Vũng Tàu | 2012 | Hon Ba islet | đảo nhỏ có miếu, đường đá lúc nước rút |
| `pho-co-dong-van` | Phố cổ Đồng Văn | Hà Giang | 2013 | Dong Van Old Quarter | mái ngói âm dương giữa núi đá, từ trên cao |
| `cho-tinh-khau-vai` | Chợ tình Khâu Vai | Hà Giang | 2011 | Khau Vai Love Market | thung lũng và khu chợ, không chụp cận mặt người |
| `cot-moc-km0-ha-giang` | Cột mốc Km0 Hà Giang | Hà Giang | 2014 | Ha Giang Km0 Milestone | cột mốc và quảng trường xung quanh |
| `ruong-bac-thang-yen-minh` | Ruộng bậc thang Yên Minh | Hà Giang | 2018 | Yen Minh Terraced Fields | ruộng bậc thang hoặc đồi thông Yên Minh |
| `cao-nguyen-sa-phin` | Cao nguyên Sà Phìn | Hà Giang | 2015 | Sa Phin Highland Valley | thung lũng Sà Phìn, dinh họ Vương giữa hàng sa mộc |
| `lang-chai-mui-ne` | Làng chài Mũi Né | Mũi Né | 2008 | Mui Ne Fishing Village | hàng trăm thuyền, thúng neo ngoài vịnh |
| `bai-bien-co-thach` | Biển Cổ Thạch | Phan Thiết | 2014 | Co Thach Seven-Color Pebble Beach | bãi đá phủ rêu xanh hoặc bãi đá cuội nhiều màu |
| `canh-dong-dien-gio-tuy-phong` | Cánh đồng điện gió Tuy Phong | Phan Thiết | 2015 | Tuy Phong Wind Farm | hàng tua-bin trên đồng hoặc ven biển |
| `dinh-van-thuy-tu` | Dinh Vạn Thủy Tú | Phan Thiết | 2016 | Van Thuy Tu Temple | mái và cổng dinh |
| `truong-duc-thanh` | Trường Dục Thanh | Phan Thiết | 2010 | Duc Thanh School Relic | ngôi trường và khu vườn bên sông Cà Ty |
| `dao-phu-quy` | Đảo Phú Quý | Phan Thiết | 2010 | Phu Quy Island | đảo nhìn từ trên cao, núi Cao Cát hoặc bãi biển |
| `bai-ca-duoc` | Bãi Cà Dược (Linh Thứu) | Phan Thiết | 2010 | Ca Duoc Beach (Linh Thuu) | bãi vắng, đá và biển xanh nhìn từ trên đồi |
| `thac-bac-sa-pa` | Thác Bạc | Sa Pa | 2011 | Silver Waterfall (Thac Bac) | cả thác nhiều tầng bên vách núi |
| `co-do-hoa-lu` | Cố đô Hoa Lư | Ninh Bình | 2017 | Hoa Lu Ancient Capital | đền vua Đinh, vua Lê giữa núi đá, từ trên cao |
| `rung-thong-ban-ang` | Rừng thông Bản Áng | Mộc Châu | 2015 | Ban Ang Pine Forest | rừng thông bên hồ |
| `ban-pom-coong` | Bản Pom Coong | Mai Châu | 2004 | Pom Coong Village | bản nhà sàn và ruộng lúa |
| `cau-ngoi-thanh-toan` | Cầu ngói Thanh Toàn | Huế | 2008 | Thanh Toan Tile-Roofed Bridge | cả chiếc cầu ngói qua kênh |
| `bao-tang-cham` | Bảo tàng Điêu khắc Chăm | Đà Nẵng | 2012 | Museum of Cham Sculpture | tòa nhà vàng và sân, hoặc cả gian trưng bày |
| `lang-rau-tra-que` | Làng rau Trà Quế | Hội An | 2018 | Tra Que Vegetable Village | ô rau xanh trải rộng, nhìn từ trên cao |
| `suoi-nuoc-mooc` | Suối Nước Moọc | Phong Nha – Kẻ Bàng | 2017 | Mooc Spring | dòng nước xanh ngọc giữa rừng |
| `bai-xep` | Bãi Xép | Phú Yên | 2018 | Bai Xep Beach | đồi cỏ, xương rồng và bãi biển (cảnh phim Hoa vàng cỏ xanh) |
| `dam-o-loan` | Đầm Ô Loan | Phú Yên | 2015 | O Loan Lagoon | mặt đầm nhìn từ đèo Quán Cau |
| `nha-tho-nui-nha-trang` | Nhà thờ Núi Nha Trang | Nha Trang | 2008 | Nha Trang Stone Cathedral | nhà thờ đá trên đồi, thành phố phía sau |
| `chua-long-son` | Chùa Long Sơn | Nha Trang | 2008 | Long Son Pagoda | tượng Phật trắng trên đồi Trại Thủy |
| `vien-hai-duong-hoc` | Viện Hải dương học Nha Trang | Nha Trang | 2018 | Institute of Oceanography | tòa nhà hoặc khu hồ cá rộng |
| `bao-tang-dak-lak` | Bảo tàng Đắk Lắk | Buôn Ma Thuột | 2007 | Dak Lak Museum | tòa bảo tàng hình nhà dài và khuôn viên |
| `doi-hong-mui-ne` | Đồi Hồng (đồi cát đỏ) | Mũi Né | 2008 | Mui Ne Red Dunes (Doi Hong) | đồi cát đỏ lúc mặt trời mọc hoặc lặn |
| `hon-rom` | Hòn Rơm | Mũi Né | 2011 | Hon Rom Beach | bãi biển và mũi đất nhìn từ trên cao |
| `rung-ngap-man-can-gio` | Rừng ngập mặn Cần Giờ | Thành phố Hồ Chí Minh | 2007 | Can Gio Mangrove Forest | kênh rạch uốn giữa rừng đước, từ trên cao |
| `vuon-co-bang-lang` | Vườn cò Bằng Lăng | Cần Thơ | 2018 | Bang Lang Stork Garden | đàn cò trắng trên ngọn cây, nhìn rộng |
| `thien-vien-truc-lam-phuong-nam` | Thiền viện Trúc Lâm Phương Nam | Cần Thơ | 2014 | Truc Lam Phuong Nam Zen Monastery | khu điện thờ mái cong nhìn từ trên cao |
| `con-tan-phong` | Cồn Tân Phong | Bến Tre | 2015 | Tan Phong Islet | cù lao giữa sông Tiền, từ trên cao |
| `lang-cham-chau-phong` | Làng Chăm Châu Phong | Châu Đốc | 2009 | Chau Phong Cham Village | thánh đường Hồi giáo hoặc nhà sàn ven sông |
| `chua-tay-an` | Chùa Tây An | Châu Đốc | 2011 | Tay An Pagoda | mặt chùa mái vòm, Núi Sam phía sau |
| `doi-tuc-dup` | Đồi Tức Dụp | Châu Đốc | 2010 | Tuc Dup Hill | đồi đá giữa đồng thốt nốt, hồ Tà Pạ gần đó phải ghi rõ |
| `lang-chai-ham-ninh` | Làng chài Hàm Ninh | Phú Quốc | 2007 | Ham Ninh Fishing Village | cầu cảng, thuyền và nhà sàn trên biển |
| `nha-tu-phu-quoc` | Nhà tù Phú Quốc | Phú Quốc | 2015 | Phu Quoc Prison | khu trại nhìn rộng, không chụp cận mô hình tra tấn |
| `vuon-quoc-gia-phu-quoc` | Vườn quốc gia Phú Quốc | Phú Quốc | 2015 | Phu Quoc National Park | rừng và núi nhìn từ trên cao |
| `vuon-quoc-gia-con-dao` | Vườn quốc gia Côn Đảo | Côn Đảo | 2014 | Con Dao National Park | núi rừng sát biển, từ trên cao |
| `mieu-ba-phi-yen` | Miếu bà Phi Yến | Côn Đảo | 2018 | Lady Phi Yen Shrine | ngôi miếu và sân cây |
| `van-mieu-tran-bien` | Văn miếu Trấn Biên | Đồng Nai | 2009 | Tran Bien Temple of Literature | các mái ngói xanh và hồ, từ trên cao |
| `chua-dai-giac-cu-lao-pho` | Cù lao Phố và chùa Đại Giác | Đồng Nai | 2016 | Pho Islet & Dai Giac Pagoda | chùa hoặc cù lao bên sông Đồng Nai |
| `nha-tu-hoa-lo` | Di tích nhà tù Hỏa Lò | Hà Nội | 2007 | Hoa Lo Prison | cổng Maison Centrale và cả mặt tiền |
| `vuon-quoc-gia-cuc-phuong` | Vườn quốc gia Cúc Phương | Ninh Bình | 2011 | Cuc Phuong National Park | rừng xanh, thung lũng, đường xuyên rừng |
| `phja-oac` | Núi Phja Oắc – Phja Đén | Cao Bằng | 2016 | Phja Oac – Phja Den Mountains | đỉnh núi, rừng rêu hoặc mây, băng giá |
| `vuon-quoc-gia-bach-ma` | Vườn quốc gia Bạch Mã | Huế | 2006 | Bach Ma National Park | Vọng Hải Đài hoặc thác Đỗ Quyên, nhìn rộng |
| `hang-en` | Hang Én | Phong Nha – Kẻ Bàng | 2015 | En Cave | cửa hang lớn, lều trại bên hồ trong hang |
| `hon-kho` | Hòn Khô | Quy Nhơn | 2017 | Hon Kho Island | đảo nhỏ và đường đá dưới nước, từ trên cao |
| `vuon-quoc-gia-yok-don` | Vườn quốc gia Yok Đôn | Buôn Ma Thuột | 2006 | Yok Don National Park | rừng khộp, sông Sêrêpôk |
| `cho-noi-phong-dien` | Chợ nổi Phong Điền | Cần Thơ | 2008 | Phong Dien Floating Market | nhiều ghe trên sông lúc sáng sớm |
| `lang-thoai-ngoc-hau` | Lăng Thoại Ngọc Hầu | Châu Đốc | 2008 | Thoai Ngoc Hau Tomb | khu lăng dưới chân Núi Sam |
| `cho-xom-luoi` | Chợ Xóm Lưới | Vũng Tàu | chưa có | Xom Luoi Market | khu chợ hải sản nhìn rộng, chưa có ảnh nào |
| `aqua-adventure` | Sun World Vũng Tàu Aqua Adventure | Vũng Tàu | chưa có | Sun World Vung Tau Aqua Adventure | công viên nước nhìn từ trên cao, chưa có ảnh nào |
| `bao-tang-the-gioi-ca-phe` | Bảo tàng Thế giới Cà phê | Buôn Ma Thuột | chưa có | World Coffee Museum | tòa nhà mái cong nhìn từ ngoài, chưa có ảnh nào |
| `san-chim-vam-ho` | Sân chim Vàm Hồ | Bến Tre | chưa có | Vam Ho Bird Sanctuary | rừng ven sông có chim, chưa có ảnh nào |
