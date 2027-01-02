# Hướng dẫn sửa web Dạo Việt

Dành cho người mới. Web chỉ có HTML, CSS và JavaScript, không phải cài gì để chạy ngoài một máy chủ nhỏ có sẵn trong Python.

Cần có sẵn trên máy: [Git](https://git-scm.com/), [VS Code](https://code.visualstudio.com/), [Python 3](https://www.python.org/), [Node.js](https://nodejs.org/) (dùng để chạy mấy lệnh kiểm tra).

Hai điều nhớ trước:

- Các tệp trong `data/` là JSON: chữ nằm trong ngoặc kép, các mục cách nhau bằng dấu phẩy, **mục cuối không có dấu phẩy**. Thiếu một dấu là cả trang không hiện. Mở tệp trong VS Code, bấm chuột phải chọn *Format Document* cho dễ đọc; chỗ sai sẽ gạch đỏ.
- Giá, giờ mở cửa, ảnh nào cũng phải có nguồn. Không chắc thì để trống.

## 1. Chạy thử trên máy

```bash
cd DaoViet
python3 -m http.server 8080
```

Mở <http://localhost:8080/>. Sửa xong lưu tệp rồi tải lại trang bằng `Ctrl + Shift + R`. Dừng thì bấm `Ctrl + C`. Trên Windows, nếu máy không nhận `python3` thì gõ `python`.

Đừng bấm đúp vào `index.html` để mở, web sẽ không đọc được dữ liệu.

## 2. Bắt đầu sửa cho an toàn

Không sửa thẳng trên `main`, vì đẩy lên `main` là web thật đổi theo.

```bash
git checkout main
git pull
git checkout -b sua-gia-da-lat      # đặt tên nhánh theo việc đang làm
```

## 3. Sửa giá

**Giá vé của một địa danh.** Mở `data/places/<mã>.json`, ví dụ `data/places/cap-treo-da-lat.json`. Mã là phần sau `id=` trên thanh địa chỉ. Tìm mục `ticket`:

```json
"ticket": { "amount": 150000, "text": "150.000 đồng người lớn, 120.000 đồng trẻ em; vé khứ hồi", "unverified": false }
```

- `amount`: số tiền chính, viết liền, không dấu chấm. Không biết thì ghi `null`.
- `text`: câu khách đọc được.
- `unverified`: đã xem tận nơi bán vé thì `false`, chưa chắc thì `true` (trang sẽ hiện nhãn báo chưa xác minh).

Sửa cả `text` lẫn `amount` cho khớp nhau, rồi thêm trang đã xem vào mục `sources` ở cùng tệp. Nếu câu trong `text` là câu mới thì làm tiếp phần 6.

**Giá trong trang "Đà Lạt 2 ngày 1 đêm".** Mở `js/app/gia-da-lat.js`, trang tự cộng lại nên không phải tính tay:

- `PLACES`: vé người lớn (`adult`), vé trẻ em (`kid`), giờ mở cửa. Bỏ `adult` đi thì trang ghi "Chưa rõ giá" và không cộng vào tổng.
- `STAYS`: khách sạn, giá từng loại phòng, giờ nhận và trả phòng, phụ thu vào sớm (`early`, ví dụ `.5` là nửa tiền phòng; không biết thì để `null`).
- `BUS`, `AIRPORT`, `RIDES`, `CARS`, `FOODS`: xe khách, xe buýt sân bay, xe trong phố, ô tô theo số chỗ, món ăn. Trong `CARS`, `day: [900000, 1100000]` là giá một ngày đi trong thành phố và đi ra ngoại thành, `src` là tên nguồn trong `SRC`; để `day: null` thì khách tự nhập. Xe 29 và 45 chỗ nằm ở `COACHES` trong `js/app/group.js`.
- `BUS.price` là vé TP.HCM đi Đà Lạt, `BUS.back` là vé Đà Lạt về TP.HCM. `back: 0` nghĩa là chưa có giá, trang ghi "chưa có giá" và để khách tự nhập.
- `BUS.usual`: khoảng giá vé thường gặp. Khách nhập lệch xa khoảng này thì trang nhắc xem lại, không cấm.
- `SRC`: tên và link nơi lấy giá. `CHECKED`: ngày xem giá, xem lại thì đổi ngày này.

Giờ mở cửa viết kiểu `[H(7, 30), H(17)]` nghĩa là 7:30 đến 17:00.

Thời gian đi chơi cũng sửa ở tệp này:

- `go: [60, 90]`: ở chơi từ 60 đến 90 phút.
- `wait: [5, 25, 60]`: xếp hàng nhiều nhất mấy phút vào ngày thường, cuối tuần, lễ Tết.
- `WHEN`: mức kẹt xe (`jam`) và giờ tới nơi của từng loại ngày. `jam: [.2, .8]` nghĩa là chặng 20 phút cộng thêm từ 4 đến 16 phút.
- `ORIGINS`: khách đi từ đâu lên. `roadHours` là ngồi xe một chiều mấy tiếng vào ngày thường, trang lấy số này tính giờ tới và giờ về của xe sáng, xe nhà. `overDay` là đường bộ mất hơn một ngày, `preferFly` là nhắc đổi sang máy bay. Thêm nơi mới thì tra số tiếng ở trang nhà xe hoặc trang du lịch, ghi nguồn và ngày xem vào dòng ghi chú phía trên, không biết thì để `null`.
- `le`: giá riêng ngày lễ, nơi nào có thì ghi.
- `HOLIDAYS`: các đợt nghỉ lễ, để khách chọn ngày là trang biết ngày lễ. **Mỗi năm phải thêm lịch mới**, đang có năm 2027.
- `PACES`: ba nhịp đi. `rest: 30` là mỗi buổi chừa thêm 30 phút nghỉ.

`wait` và `jam` là ước tính, đi thực tế thấy khác thì sửa số ở đây. Cách cộng tiền, sửa từng dòng/mục và chia buổi nằm ở `js/app/tinh-chuyen.js`, cách xếp nơi vào từng buổi nằm ở `js/app/xep-ngay.js`, hồ sơ chuyến đi và lưu bản nháp cục bộ nằm ở `js/app/ho-so-booking.js`. Sau khi sửa giá hay thuật toán, chạy `node scripts/test-booking-planner.mjs` để kiểm tra. Muốn biết lần sửa làm đổi những chuyến nào thì chạy `node scripts/so-ket-qua.mjs --ghi` trước khi sửa, sửa xong chạy lại không có `--ghi`.

## 4. Đổi ảnh

Chỉ dùng ảnh được phép dùng thương mại: CC0, phạm vi công cộng, CC BY, CC BY-SA, hoặc Pexels, Unsplash. Giấy phép có chữ **NC** hay **ND** thì không dùng. Ảnh lấy từ Facebook, TikTok, Google Hình ảnh cũng không dùng.

Mỗi địa danh có:

| Tệp | Dùng ở đâu | Cỡ |
|---|---|---|
| `img/h/<mã>.webp` | ảnh lớn | cạnh dài tối đa 1600 px |
| `img/t/<mã>.webp` | ảnh nhỏ trên thẻ | rộng 640 px |
| `img/g/<mã>-1.webp`, `-2`… | ảnh thêm, có thể không có | cạnh dài tối đa 1600 px |

Đổi ảnh sang WebP và thu nhỏ bằng Python (cài một lần: `pip install pillow`). Lưu đoạn này thành `doi-anh.py` ở ngoài thư mục web, sửa hai dòng đầu rồi chạy từ thư mục `DaoViet`:

```python
ANH_GOC = "anh-moi.jpg"
MA = "cap-treo-da-lat"

from PIL import Image, ImageOps
im = ImageOps.exif_transpose(Image.open(ANH_GOC)).convert("RGB")
for thu_muc, rong, cao in (("h", 1600, 1600), ("t", 640, 640)):
    a = im.copy()
    a.thumbnail((rong, cao))
    a.save(f"img/{thu_muc}/{MA}.webp", quality=82)
    print(thu_muc, a.size)
```

Xong ảnh thì sửa thông tin ở **ba chỗ**, không thì phần ghi công sẽ sai người:

1. `data/places/<mã>.json`, mục `image`: `w`, `h` (kích thước in ra ở dòng `h`), `alt` (tả ảnh), `caption`, `author`, `sourceUrl`, `license`, `licenseUrl`, `modification`.
2. `data/credits.json`: tìm dòng có `"file": "h/<mã>.webp"`, sửa giống hệt mục trên.
3. `data/index.json`: tìm địa danh đó, sửa `iw`, `ih` bằng `w`, `h`.

Trên điện thoại ảnh bị cắt hai bên. Nếu cắt mất phần chính thì thêm mã vào `PHOTO_FOCUS` trong `js/app/data.js`: `0` là mép trái, `.5` là giữa, `1` là mép phải.

Chạy lại bảng giấy phép, lệnh sẽ báo nếu ảnh nào thiếu nguồn:

```bash
node scripts/bang-giay-phep.mjs
```

## 5. Thêm một địa danh

Ví dụ thêm nơi có mã `noi-moi` vào vùng Đà Lạt. Mã viết thường, không dấu, nối bằng gạch ngang và không trùng mã nào có sẵn.

**Bước 1.** Làm ảnh như phần 4, có `img/h/noi-moi.webp` và `img/t/noi-moi.webp`.

**Bước 2.** Tạo `data/places/noi-moi.json` theo mẫu này. Ô nào chưa có thì để `null` hoặc `[]`, đừng xoá tên ô.

<!-- mẫu: places -->
```json
{
  "id": "noi-moi",
  "region": "da-lat",
  "name": "Nơi mới",
  "aka": [],
  "group": "nature",
  "groups": ["nature"],
  "interests": ["thien-nhien", "chup-anh"],
  "tags": [],
  "kicker": null,
  "subtitle": null,
  "intro": "Một hai câu nói đây là nơi nào.",
  "special": null,
  "experiences": ["Việc nên làm ở đây."],
  "facts": [],
  "sections": [],
  "notes": ["Điều cần lưu ý."],
  "durationMin": 60,
  "durationEst": true,
  "durationText": null,
  "ticket": { "amount": null, "text": "Tham quan miễn phí", "unverified": false },
  "hours": null,
  "coords": { "lat": 11.94, "lng": 108.44, "type": "attraction", "status": "source-backed" },
  "mapsQuery": "Nơi mới, Đà Lạt, Việt Nam",
  "image": {
    "file": "h/noi-moi.webp", "w": 1600, "h": 1067,
    "alt": "Tả ảnh cho người không nhìn thấy ảnh",
    "caption": "Chú thích ngắn.",
    "author": "Tên người chụp",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ten_anh.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "modification": "Đã thu nhỏ, chuyển sang WebP; không cắt.",
    "rights": "approved"
  },
  "gallery": [],
  "sources": [{ "label": "Tên trang", "publisher": "Nơi đăng", "url": "https://..." }],
  "pick": "Vài câu gợi ý của Dạo Việt.",
  "legacy": false,
  "nm": { "en": "New Place", "zh-Hans": "新地点", "ko": "새 장소", "ja": "新しい場所" },
  "sl": { "en": "One short English sentence." },
  "trMap": { "en": {} }
}
```

- `region`, `group`: phải có thật trong `data/regions.json`. Mở vùng đó, xem mục `groups`.
- `interests`: chọn trong danh sách `INTERESTS` ở đầu `js/app/data.js`.
- `coords`: bấm chuột phải lên đúng chỗ trong Google Maps để lấy hai số, số đầu là `lat`.
- `trMap.en`: bản tiếng Anh, viết dạng `"câu tiếng Việt": "English sentence"`, vế trái chép y nguyên câu ở trên.

**Bước 3.** Thêm một mục vào cuối `data/index.json`, ngay trước dấu `]` cuối cùng, nhớ dấu phẩy sau mục đứng trước nó:

<!-- mẫu: index -->
```json
{
  "id": "noi-moi", "r": "da-lat", "n": "Nơi mới",
  "nm": { "en": "New Place", "zh-Hans": "新地点", "ko": "새 장소", "ja": "新しい場所" },
  "g": "nature", "gs": ["nature"], "i": ["thien-nhien", "chup-anh"], "t": [],
  "lat": 11.94, "lng": 108.44, "img": 1, "d": 60, "de": 1, "tk": null,
  "s": "Một câu ngắn hiện trên thẻ.", "iw": 1600, "ih": 1067,
  "aka": [], "se": "One short English sentence.", "lg": 0, "cs": "attraction"
}
```

**Bước 4.** Thêm một mục vào cuối `data/credits.json` để ghi công ảnh. Nội dung lấy từ mục `image` ở bước 2:

<!-- mẫu: credits -->
```json
{
  "id": "noi-moi", "name": "Nơi mới", "region": "da-lat",
  "file": "h/noi-moi.webp", "w": 1600, "h": 1067,
  "alt": "Tả ảnh cho người không nhìn thấy ảnh", "caption": "Chú thích ngắn.",
  "author": "Tên người chụp",
  "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ten_anh.jpg",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "modification": "Đã thu nhỏ, chuyển sang WebP; không cắt.",
  "rights": "approved"
}
```

**Bước 5.** Thêm dòng vào `sitemap.xml`, cạnh các dòng `dia-danh.html` khác:

```xml
<url><loc>https://daoviet.id.vn/dia-danh.html?id=noi-moi</loc></url>
```

**Bước 6.** Số địa danh trong trang tự đếm, nhưng câu mô tả viết sẵn ở `index.html`, `kham-pha.html` và `lienhe.html` thì phải sửa tay: tìm `267 địa danh`, tăng thêm 1.

**Bước 7.** Làm phần 6, rồi mở `http://localhost:8080/dia-danh.html?id=noi-moi` xem thử. Nơi mới sẽ tự có mặt trong Khám phá, Bản đồ và trang vùng, nhưng chưa có trong lịch trình. Muốn thêm vào lịch trình thì sửa `js/app/lich-trinh.js`, cách viết ghi ở đầu tệp.

## 6. Dịch câu mới

Tiếng Anh nằm trong `trMap.en` của từng địa danh. Tiếng Trung, Hàn, Nhật thì chạy:

```bash
node scripts/dich.mjs
```

Lệnh sẽ thêm các câu còn thiếu vào `js/app/dich-zh.js`, `dich-ko.js`, `dich-ja.js` với vế phải để trống. Điền vế phải, giữ nguyên vế trái, rồi chạy lại tới khi báo đủ.

## 7. Kiểm tra trước khi đăng

```bash
node scripts/test-booking-planner.mjs # kiểm tra thuật toán lập lịch, tính giá & hồ sơ Đà Lạt
node scripts/dich.mjs                 # còn câu nào chưa dịch không
node scripts/bang-giay-phep.mjs       # ảnh nào thiếu nguồn không
node scripts/kiem-link.mjs            # link trong web có hỏng không
node scripts/kiem-link.mjs --ngoai    # link ra ngoài, lâu hơn, ghi vào ket-qua-link.txt
```

Rồi tự mở trang vừa sửa:

- Bấm `F12`, chọn thẻ *Console*: không có dòng đỏ.
- Trong `F12`, bấm `Ctrl + Shift + M` để xem cỡ điện thoại: không phải kéo ngang, chữ không đè nhau.
- Đổi thử sang tiếng Anh.

## 8. Đưa lên web

```bash
git status                           # xem đã sửa những tệp nào
git add -A
git commit -m "Sửa giá vé cáp treo Đà Lạt"
git push -u origin sua-gia-da-lat

git checkout main
git pull
git merge sua-gia-da-lat
git push origin main
```

Chờ khoảng 2–4 phút, xem tab **Actions** trên GitHub. Dòng *Deploy Dạo Việt to GitHub Pages* có dấu xanh là web đã đổi. Mở <https://daoviet.id.vn/> và tải lại bằng `Ctrl + Shift + R`. Dấu đỏ thì web vẫn giữ bản cũ, bấm vào dòng đó để đọc lỗi. Dòng *Browser i18n QA* là bộ kiểm tra, chạy riêng: đỏ thì web vẫn đổi, nhưng cần đọc xem hỏng gì.

Không dùng `git push --force`.

## 9. Quay về bản cũ

**Chưa commit, muốn bỏ phần vừa sửa ở một tệp** (phần sửa mất hẳn):

```bash
git restore data/places/cap-treo-da-lat.json
```

**Đã đẩy lên main, muốn bỏ lần sửa cuối:**

```bash
git checkout main
git pull
git log --oneline -5                 # chép mã 7 ký tự ở đầu dòng muốn bỏ
git revert <mã>
git push origin main
```

Nếu dòng đó là một lần gộp nhánh (`Merge`, `Gộp`) thì dùng `git revert -m 1 <mã>`.

**Đưa cả web về đúng bản trước khi chuẩn bị nộp đơn affiliate** (mã `111b10f`, ngày 29/12/2026):

```bash
git checkout main
git pull
git rm -rq .
git checkout 111b10f -- .
git commit -m "Quay về bản 111b10f"
git push origin main
```

Cách này tạo thêm một lần sửa mới, lịch sử vẫn còn nguyên nên đổi ý vẫn lấy lại được.

## 10. Đổi sang tên miền riêng

Làm một lần, sau khi đã có tên miền. Ví dụ dưới đây dùng `daoviet.id.vn`.

**Đăng ký.** Từ 01/01/2027 đến 31/12/2030, công dân từ đủ 18 đến đủ 23 tuổi được miễn phí một tên miền `.id.vn` đăng ký mới trong 3 năm (Thông tư 149/2026/TT-BTC). Đăng ký từ ngày 01/01/2027 trở đi; đăng ký sớm hơn thì chỉ được miễn 2 năm. Từ năm thứ tư phải trả phí duy trì.

Đăng ký ở iNET, làm trên điện thoại được:

1. Mở <https://edu.inet.vn>, gõ tên muốn lấy để xem còn trống không, bấm **Đăng ký ngay**, tạo tài khoản.
2. Chụp hai mặt căn cước và quét khuôn mặt. Tên miền đứng tên người trong căn cước, mỗi người chỉ được một tên miễn phí.
3. Tìm lại tên, kiểm tra kỹ chính tả rồi bấm đăng ký.
4. Phần quà (OneSite, hosting WordPress) thì bỏ qua, vì web đã nằm trên GitHub. Bật lên là tên miền trỏ sang chỗ khác.

Các bước này lấy từ [trang của iNET](https://developers.inet.vn/docs/oneportal/dang-ky-id-vn-mien-phi), bản 16/10/2026 còn ghi miễn phí 2 năm. Trang vẫn ghi 2 năm hoặc đòi trả tiền thì nhắn hỏi họ về Thông tư 149 trước khi bấm. Chỗ khác cũng có: [Tino](https://tino.vn/blog/dang-ky-ten-mien-id-vn-mien-phi/), [Mắt Bão](https://www.matbao.net/ten-mien/ten-mien-mien-phi).

Đổi tên miền không làm mất quyền sửa web: mã nguồn vẫn ở repo cũ, vẫn đẩy lên nhánh `main` như phần 8.

**Bước 1.** Trên GitHub, vào repo → **Settings → Pages → Custom domain**, gõ `daoviet.id.vn`, bấm **Save**. Từ lúc này địa chỉ cũ tự chuyển sang địa chỉ mới, nên làm bước 2 ngay, vì web chưa mở được cho tới khi bước 2 có hiệu lực.

**Bước 2.** Ở trang quản lý tên miền của nhà đăng ký, thêm 5 bản ghi:

| Loại | Tên | Giá trị |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `hoangminh206bh-lab.github.io` |

Nếu nhà đăng ký có nút bảo vệ (proxy) cho bản ghi, như **OneShield** của iNET, thì để cả 4 bản ghi A ở **Chỉ DNS**. Còn bật thì tên miền trả về IP của họ, GitHub không xác minh được và không cho bật HTTPS.

Xoá các bản ghi khác đang trỏ `@` hoặc `www` đi nơi khác. Chờ từ vài phút tới một ngày. Khi trang Pages báo kiểm tra xong thì tích **Enforce HTTPS**. Bốn số trên lấy từ [hướng dẫn của GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), xem lại ở đó nếu không chạy.

**Bước 3.** Đổi địa chỉ trong mã nguồn:

```bash
node scripts/doi-ten-mien.mjs daoviet.id.vn --thu   # chỉ đếm, chưa sửa
node scripts/doi-ten-mien.mjs daoviet.id.vn         # sửa thật
node scripts/kiem-link.mjs                          # phải báo 0 link hỏng
```

Rồi làm phần 8 để đưa lên web. Muốn quay lại thì chạy `node scripts/doi-ten-mien.mjs hoangminh206bh-lab.github.io/DaoViet` và xoá ô Custom domain.

**Bước 4.** Gửi thử một tin ở trang Liên hệ. Không nhận được thì vào EmailJS, xem phần giới hạn tên miền có đang chặn địa chỉ mới không.

**Bước 5.** Báo cho Google biết có web, vì Google chưa biết thì tra tên không ra:

1. Mở <https://search.google.com/search-console>, thêm tài sản loại **Miền**, gõ `daoviet.id.vn`.
2. Google đưa một dòng TXT, chép vào chỗ quản lý tên miền như bước 2, rồi bấm **Xác minh**.
3. Vào **Sơ đồ trang web**, gõ `https://daoviet.id.vn/sitemap.xml`, bấm **Gửi**.
4. Vào **Kiểm tra URL**, dán địa chỉ trang chủ, bấm **Yêu cầu lập chỉ mục**. Làm thêm một lần cho trang Đà Lạt.

Thường mất vài ngày tới vài tuần mới thấy trên Google, và không ai hứa được thứ hạng.

## Tệp nào để làm gì

| Muốn sửa | Mở tệp |
|---|---|
| Nội dung một địa danh | `data/places/<mã>.json` |
| Giới thiệu một vùng | `data/regions.json` |
| Lịch trình | `js/app/lich-trinh.js`, `js/app/lich-trinh-them.js`. Giờ do `js/app/gio-di.js` tính; trang chỉ ghi khoảng giờ theo buổi, tròn nửa tiếng (`partsOf`) |
| Chữ trên nút, menu, chân trang (5 thứ tiếng) | `js/app/dict.js` |
| Màu sắc, khoảng cách | `css/cinematic.css`, `css/tu-chon.css` |
| Bản đồ | `js/app/basemap.js` (nhìn xa), `js/app/duong-pho.js` (đường phố) |
| Trang lập lịch & dự toán Đà Lạt | `js/app/bai-da-lat.js`, `js/app/gia-da-lat.js`, `js/app/tinh-chuyen.js`, `js/app/xep-ngay.js`, `js/app/ho-so-booking.js` |
| Bộ test thuật toán booking | `scripts/test-booking-planner.mjs` |
| Liên kết đặt dịch vụ trên trang vùng và lịch trình | `js/app/dat-cho.js` |
| Trang Về Dạo Việt | `js/app/about.js`, `css/doan.css` |
| Chính sách bảo mật | `js/app/policy.js` |
| Đổi địa chỉ web khi có tên miền | `scripts/doi-ten-mien.mjs`, cách làm ở phần 10 |
| Việc còn dở, rủi ro | `VIEC-CON-LAI.md` |
| Kế hoạch, cách tính, bảng việc và báo cáo | nhánh [`bao-cao`](https://github.com/hoangminh206bh-lab/DaoViet/tree/bao-cao): đọc `KE-HOACH.md` trước khi nhận việc. Đẩy lên đó không làm web đăng lại |
| So kết quả trang Đà Lạt trước và sau khi sửa | `scripts/so-ket-qua.mjs` |
