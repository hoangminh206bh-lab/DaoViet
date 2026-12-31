# Kế hoạch Dạo Việt

Cập nhật: 31/12/2026. Viết cho Claude, Codex, Antigravity hoặc bất kỳ ai làm tiếp, để đọc xong là làm đúng những gì chủ web đã chốt.

- **[Chốt]**: chủ web đã quyết. Muốn làm khác phải hỏi trước.
- **[Đề xuất]**: gợi ý của người viết kế hoạch, chủ web chưa chốt. Tới việc đó thì hỏi một câu rồi làm.

> Trang này ai cũng đọc được. Không ghi mật khẩu, mã khoá, tên đối tác đang thương lượng, giá thoả thuận, thông tin khách. Phần đối tác nằm trong tài liệu riêng của chủ web.

Chủ web giao việc chỉ cần nhắn một câu, đổi mã việc cho đúng:

```text
Repo hoangminh206bh-lab/DaoViet. Đọc nhánh bao-cao, tệp KE-HOACH.md, rồi làm việc N4. Kiểm đạt hết thì được gộp vào main. Xong thì ghi báo cáo vào nhánh bao-cao.
```

Câu giao việc không có chữ "được gộp vào main" thì làm trên nhánh riêng rồi dừng, báo tên nhánh.

## Đọc gì trước

| Bạn sắp | Đọc |
|---|---|
| Làm bất cứ việc gì | mục 1, 2, 3 của trang này, rồi đúng mã việc được giao |
| Sửa trang lập lịch, giá, giờ | thêm [CACH-TINH.md](./CACH-TINH.md) |
| Sửa ảnh, thêm địa danh, đưa lên web | thêm [HUONG-DAN.md](https://github.com/hoangminh206bh-lab/DaoViet/blob/main/HUONG-DAN.md) |
| Tìm chỗ còn thiếu dữ liệu | [VIEC-CON-LAI.md](https://github.com/hoangminh206bh-lab/DaoViet/blob/main/VIEC-CON-LAI.md) |
| Nộp báo cáo | [CACH-GHI.md](./CACH-GHI.md) |

## Thứ tự làm **[Chốt]**

| Bước | Làm gì | Mã việc |
|---|---|---|
| 1 | Xong Đà Lạt, nhờ 5 đến 10 người thật dùng thử | N1 đến N6 |
| 2 | Gắn link tiếp thị khi được duyệt, thêm dần vùng mới | T1 đến T8 |
| 3 | Nhận yêu cầu cho **một** loại dịch vụ, chủ web tự nhắn 3 đến 5 đối tác | S1 |
| 4 | Làm tay không xuể thì mới xây đăng nhập và trang đối tác | S2, S3 |
| 5 | Thanh toán, hoa hồng trực tiếp | S4 |

Không nhảy bước. Chưa có khách và đối tác thật thì chưa xây hệ thống lớn.

| Mã | Việc | Phải đợi |
|---|---|---|
| N1 | Tên miền `daoviet.id.vn` | chủ web đăng ký, từ 01/01/2027 |
| N2 | Người thật dùng thử trang Đà Lạt | chủ web rủ người |
| N3 | Giá và giờ mở cửa dịp Tết 2027 ở Đà Lạt | không, nên xong trước 20/01/2027 |
| N4 | Vé, giờ tới từ nơi khác; vé về; giờ bay muộn | không (riêng vé về đợi chủ web xem giá) |
| N5 | Ảnh còn thiếu, ảnh cần xem lại | một phần đợi chủ web |
| N6 | Kiểm link ra ngoài | máy có mạng bình thường |
| T1 | Gỡ phần viết cứng Đà Lạt ra khỏi mã | không |
| T2 | Giờ mở cửa theo đúng thứ trong tuần | T1 |
| T3 | Trang lập lịch Vũng Tàu | T1, T2 |
| T4 | Trang lập lịch Hà Giang | T1, T2, chủ web duyệt khung cung đường |
| T5 | Một chuyến đi hai vùng | T3 |
| T6 | Dịch trang lập lịch sang 4 thứ tiếng | T1, chủ web nói bắt đầu |
| T7 | Đi theo tour của đối tác | đối tác thật gửi lịch và giá |
| T8 | Gắn link tiếp thị, chuyển chỗ chứa web | chương trình đầu tiên được duyệt |
| T9 | Giờ ở các lịch trình mẫu | **xong 31/12/2026** |
| S1 đến S4 | Nhận yêu cầu, đăng nhập, trang đối tác, thanh toán | xem mục 6 |

**Giao cho nhiều AI cùng lúc thì chia thế này, kẻo sửa đè lên nhau:**

- N3 → N4 → T1 → T2 → T3 → T4 đều sửa phần giá và phần tính: một AI làm lần lượt, xong việc trước mới mở việc sau.
- N5, N6 chỉ đụng ảnh và nguồn: AI khác làm song song được.
- N1 sửa địa chỉ ở rất nhiều tệp: làm lúc không ai đang mở nhánh khác.

---

## 1. Dạo Việt là gì, đang ở đâu

**[Chốt]** Khách không chọn tour có sẵn. Khách tự dựng chuyến của mình: đi đâu, ngày nào, mấy người, ngủ đâu, bao nhiêu tiền. Trang xếp lịch đi được thật, tính tiền, rồi gom thành một hồ sơ chuyến đi. Về sau hồ sơ đó được chuyển cho đối tác. Dạo Việt là **bên thứ ba**, có thể đặt giùm khách. Đi theo tour thì lịch và giá là của đối tác, mình không tự sửa.

Khách là bất kỳ ai: một mình, cặp đôi, nhóm bạn, gia đình, đoàn công ty.

| Đang có | Chưa có |
|---|---|
| 267 địa danh, 35 vùng, đủ 5 thứ tiếng (Việt, Anh, Trung, Hàn, Nhật) | Trang lập lịch cho 34 vùng còn lại |
| 125 lịch trình mẫu, bản đồ, trang vùng, trang từng nơi | Trang lập lịch bằng 4 thứ tiếng kia |
| Trang lập lịch và tính tiền Đà Lạt (chỉ tiếng Việt) | Đối tác, link tiếp thị |
| Trang Đi đông người: soạn phiếu hỏi giá, khách tự gửi | Đăng nhập, cơ sở dữ liệu, thanh toán |

Web là HTML, CSS, JavaScript thuần, không có bước dựng. Mã ở nhánh `main`, đẩy lên `main` là web thật đổi theo. Web: <https://hoangminh206bh-lab.github.io/DaoViet/>.

## 2. Những điều không được phá **[Chốt]**

**Sự thật**
1. Không bịa giá, giờ, nguồn, đánh giá, đối tác, tour. Không biết thì để trống và nói là chưa có.
2. Hai nguồn khác nhau thì lấy trang cập nhật gần nhất, ghi rõ trang nào, ngày nào. Số do mình ước thì ghi là ước tính.
3. Không bao giờ hiện "đặt thành công", "còn phòng" khi đối tác chưa xác nhận. "Dự kiến" và "đã xác nhận" luôn tách riêng.
4. Không dựng tour mẫu.
5. Nơi miễn phí ghi "tham quan miễn phí". Chưa rõ giá ghi "chưa có giá", không để trống trơn.

**Ảnh**

6. Chỉ dùng ảnh giấy phép mở cho dùng thương mại: CC0, phạm vi công cộng, CC BY, CC BY-SA, Pexels, Unsplash. Có chữ NC hoặc ND thì bỏ. **Đừng đề nghị chủ web đi xin phép ai.**
7. Ảnh chụp chính nơi đó, góc rộng hoặc từ trên cao, chụp từ 2015, rộng từ 1000 px. Không lấy ảnh cận một món đồ, không ghép, không vẽ bằng máy.
8. Ghi công nằm hết ở trang Ghi công cuối web, không chèn chữ lên ảnh hay cạnh ảnh.

**Chữ và giao diện**

9. Làm cho điện thoại trước, laptop vẫn phải đẹp. Mỗi lúc hỏi một câu, nút to, bấm một cái là xong.
10. Trang không được toàn chữ. Câu ngắn, cụ thể, đọc lên thấy cảnh. Không viết "phù hợp cho", "trải nghiệm tuyệt vời" hay câu sáo tương tự.
11. Giờ giấc ghi theo khoảng, luôn chừa thời gian ăn, nghỉ, kẹt xe.
12. Không thêm: tour 3D, trang nhật ký, trang quốc tế, link GitHub trên web, zip bài nộp. Hiệu ứng Noel, Tết giữ nhẹ như hiện nay.

**Kỹ thuật và an toàn**

13. Không khoá bí mật, không thông tin khách trong mã, trong link hay trong nhánh này. Ghi chú riêng của khách (`yc`) không bao giờ vào link chia sẻ.
14. Không force push. Không đẩy gì lên `claude/elegant-noether-2f4q8k` và `backup/pre-booking-merge-20261230` (hai bản lưu). Không gộp `feat/booking-ux-polish-20261230`. Khoảng 100 nhánh cũ khác thì kệ, đừng xoá khi chưa hỏi.
15. Không tắt, bỏ qua hay nới lỏng bài kiểm để cho đạt.
16. Đừng tự liên hệ đối tác, đừng gửi thư thử qua trang Liên hệ, đừng vượt chặn của trang khác.
17. Chỉ sửa đúng việc được giao. Thấy lỗi khác thì ghi vào báo cáo.

## 3. Cách nhận việc và nộp

1. Đọc bảng việc ở [README.md](./README.md), ghi tên mình vào **Đang làm**.
2. Tạo nhánh từ `main` mới nhất, đặt tên theo mã việc, ví dụ `t1-go-phan-da-lat`.
3. Làm. Sửa thuật toán thì chạy `node scripts/so-ket-qua.mjs --ghi` **trước** khi sửa dòng đầu tiên.
4. Kiểm đủ các lệnh dưới, tự mở trang ở cỡ 320, 390, 768 và 1366 px, xem Console không có dòng đỏ.
5. Gộp vào `main` khi câu giao việc cho phép, đẩy **một lần** khi đã xong hết. Sau đó mở web thật xem lại. Hỏng thì `git revert`.
6. Ghi báo cáo theo [CACH-GHI.md](./CACH-GHI.md). Nói rõ chỗ chưa làm được.

```bash
node scripts/test-booking-planner.mjs     # 38 bài về lịch và tiền
node scripts/so-ket-qua.mjs               # so 1.500 chuyến với trước khi sửa
node scripts/kiem-link.mjs                # link trong web, phải 0 hỏng
node scripts/dich.mjs                     # câu chưa dịch, phải còn 0
node scripts/bang-giay-phep.mjs           # ảnh thiếu nguồn
node scripts/check-destinations-count.cjs
node scripts/check-image-licenses.cjs

# Mở cửa sổ lệnh thứ hai, chạy máy chủ thử (máy Windows gõ python thay cho python3):
python3 -m http.server 4189 --bind 127.0.0.1
# Quay lại cửa sổ đầu, chạy 82 bài trên trình duyệt, cần Playwright, cỡ 2 phút:
node scripts/qa-current-site.cjs
```

Bài "Tuyết và cánh hoa (noel) né chữ" thỉnh thoảng hỏng vì tuyết rơi ngẫu nhiên. Hỏng đúng bài đó thì chạy lại, hỏng bài khác thì phải sửa.

---

## 4. Làm ngay: cho xong Đà Lạt

### N1. Tên miền `daoviet.id.vn`

Mục tiêu: gõ `daoviet.id.vn` ra web, và Google biết có web này. Hiện tra "Dạo Việt" chưa ra.

- **Chủ web:** đăng ký ở edu.inet.vn từ 01/01/2027, gắn vào GitHub, thêm 5 dòng DNS. Từng bước ở phần 10 của HUONG-DAN.md.
- **AI, sau khi tên miền mở được web:** làm bước 3 của phần 10 (`scripts/doi-ten-mien.mjs`, chạy `--thu` trước). Tên miền chưa mở được thì dừng, báo lỗi, chưa sửa mã.
- **Chủ web:** gửi thử một tin ở trang Liên hệ, làm bước 5 (Google Search Console).
- **[Chốt]** Web vẫn nằm ở GitHub Pages. Chỉ chuyển sang Cloudflare ở việc T8.

Xong khi: mở được bằng `https`, 0 link hỏng, địa chỉ cũ tự chuyển sang địa chỉ mới, sơ đồ trang web đã gửi cho Google.

### N2. Người thật dùng thử

Nhờ 5 đến 10 người, nên có đủ: đi một mình, cặp đôi, nhóm bạn, gia đình có bé, một người không rành điện thoại. Chỉ gửi link và nói "lập thử một chuyến Đà Lạt như bạn đi thật", **không chỉ cách bấm**. Xong hỏi:

1. Chỗ nào phải dừng lại nghĩ xem bấm gì?
2. Tổng tiền có thấy hợp lý không, khoản nào lạ?
3. Lịch có chỗ nào ngoài đời đi không nổi?
4. Có muốn gửi lịch này cho người đi cùng không? Vì sao?
5. Còn thiếu gì thì mới dám đi theo?

Cách xử lý **[Đề xuất]**: sai giá hoặc sai giờ thì sửa ngay kèm nguồn; chỗ khó hiểu mà từ hai người gặp trở lên thì sửa trước; ý muốn thêm chức năng thì ghi lại, chưa làm. Báo cáo không ghi tên hay số điện thoại người thử.

Xong khi: 5 người tự làm tới lúc lưu hoặc gửi được lịch mà không cần ai chỉ.

### N3. Tết 2027

Mùng 1 là 06/02/2027. Trang đang coi 04/02 tới 10/02 là lễ, nhưng giá phòng và vé xe vẫn tính như ngày thường, chỉ có câu nhắc.

- Tra trên trang của chính nơi đó: giá phòng Tết của LaRita, Pine Hill; vé Tết; nơi nào đóng cửa mùng 1; giờ mở cửa dịp Tết; giá thuê ô tô dịp Tết.
- Giá vé lễ điền vào `le`, giờ lễ vào `holidayOpen` ở `PLACES`.
- Phòng chưa có chỗ ghi giá lễ. Thêm `le` cho từng chỗ ngủ, rồi sửa `roomOf`: **mỗi đêm tính theo loại ngày của đêm đó**, chọn cách ghép phòng có tổng tiền cả chuyến thấp nhất và giữ nguyên phòng đó suốt chuyến, không bắt khách đổi phòng giữa chừng.
- Không tìm thấy giá Tết thì giữ nguyên và giữ câu nhắc, không nhân hệ số.
- Xem lại ngày nghỉ Tết và Quốc khánh 2027 trong `HOLIDAYS` bằng văn bản chính thức.

Xong khi: chuyến 5 tới 7/2/2027 ra đúng giá lễ ở mọi chỗ có nguồn, có bài kiểm cho chuyến vừa có đêm thường vừa có đêm lễ, `CHECKED` đổi sang ngày xem mới.

### N4. Vé và giờ tới từ nơi khác, vé về, giờ bay muộn

| Từ | Giá tham khảo một lượt | Giờ | Nguồn |
|---|---|---|---|
| Nha Trang | 180.000–230.000đ | khoảng 4 tiếng | [MerPerle, 08/12/2026](https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/xe-di-da-lat) |
| Đà Nẵng | 450.000–800.000đ | khoảng 13 tiếng, xe chạy 13:30–18:00 | cùng trang |
| Cần Thơ | từ 600.000đ | 9 giờ 15 đến 12 giờ 10 | [vietnamtourism.com, 10/12/2026](https://www.vietnamtourism.com/vi/transport/can-tho-da-lat) |

- Ghi vào `ORIGINS`, ví dụ `usual: [180000, 230000], usualSrc: "xekhach"`. Hiện dưới ô nhập vé: "Nhà xe thường bán 180.000–230.000đ". **Không tự cộng vào tổng**, vì đây là bài tổng hợp chứ không phải giá nhà xe.
- `oddMoney` dùng luôn khoảng này để nhắc giá lạ, cùng mức như TP.HCM (dưới 70% hoặc trên 160%). Cần Thơ chỉ biết mức thấp nhất: hiện "từ 600.000đ", chỉ nhắc khi thấp quá, đừng tự đặt mức trên.
- Đà Nẵng: xe chạy từ chiều nên bỏ lựa chọn "Xe sáng" ở nơi này, và ở "Xe đêm" ghi "lên xe chiều 7/3", không ghi "tối 7/3" (`travelDays`, `fromNote`). Xe 13:30 thì khoảng 2:30 sáng đã tới, chưa quán nào mở, nên khuyên chọn chuyến chạy từ 16 giờ để tới cỡ 5 đến 7 giờ như lịch đang tính. Link cũ có `x=sang&tu=dn` vẫn phải mở được, tự đổi sang xe đêm và nói rõ.
- Hà Nội và tỉnh khác chưa có số giờ đường, lịch đang ghi tạm "tới nơi cỡ 13 giờ rưỡi" như TP.HCM, kèm câu nhắc. Cách sửa **[Đề xuất]**: cho khách tự chọn giờ tới, dùng lại ô `den` của máy bay. Chưa chọn thì ghi "chưa rõ giờ tới, tạm tính đầu giờ chiều", đừng ghi như giờ chắc.
- Vé về TP.HCM: chủ web xem được giá thì điền `BUS.back`. Đã thử: điền xong, bài 21 và 28 báo hỏng vì hai bài này đang chờ câu "chưa có giá". Sửa bài kiểm cho thử **cả hai trường hợp** có giá và chưa có giá, đừng xoá.
- Giờ đáp máy bay: thêm 20:00 và 22:00 vào `ARRIVE`, chỉ cho máy bay, không hiện khi khách đang ở Đà Lạt. Tới muộn thì theo quy tắc "tới từ 20 giờ" trong CACH-TINH.md.

Xong khi: có bài kiểm cho từng nơi xuất phát, cho giờ đáp 20:00 và 22:00 ở cả ba loại ngày, và hai ví dụ trong CACH-TINH.md không đổi số.

### N5. Ảnh

- **Thiếu ảnh, 9 nơi:** Puppy Farm, Dapa Hill, vườn cẩm tú cầu, Rừng hoa, ZooDoo, Mongo Land, Dalat Wonderland, BerryLand, làng hoa Vạn Thành. Bốn nơi đầu đã có ít giá, toạ độ ở VIEC-CON-LAI.md, năm nơi sau chưa có gì, phải tra từ đầu. Có ảnh đạt mục 2 mới thêm nơi đó, làm theo phần 5 của HUONG-DAN.md.
- Đã thử và **không nên lặp lại:** lấy ảnh từ video YouTube (dính logo, viền đen, mặt trẻ em), tìm trên Wikimedia Commons.
- Cách còn lại: chủ web tự chụp khi đi Đà Lạt; tấm cẩm tú cầu trên Pexels đợi chủ web gửi link.
- **57 ảnh cần xem lại** và lý do nằm ở đầu `docs/BANG-GIAY-PHEP.md`. Làm trước khi gắn link tiếp thị (T8), vì lúc đó web bắt đầu có mục đích kiếm tiền. Thay từng ảnh khi tìm được tấm tốt hơn, không gỡ ảnh để trống.
- **8 ảnh chưa có link giấy phép:** bảng ở VIEC-CON-LAI.md, mở trang gốc xem rồi điền.

### N6. Link ra ngoài

Chạy `node scripts/kiem-link.mjs --ngoai` trên máy có mạng bình thường. Khoảng 1.000 link nguồn chưa ai kiểm. Trang chết thì tìm nguồn thay, không tìm được thì gỡ con số dựa vào nguồn đó.

---

## 5. Tiếp theo: thêm vùng mới, gắn link

### T1. Gỡ phần viết cứng Đà Lạt ra khỏi mã

Làm trước mọi vùng mới. **Chỉ dọn mã, kết quả Đà Lạt không được đổi một số nào.**

| Đang viết cứng | Ở đâu | Đổi thành |
|---|---|---|
| Mã `cap-treo-da-lat`, `truclam`, số 25 phút | `tinh-chuyen.js`: `sanitizeXep`, `paired`, `schedule`, `dropped`, `explain`; `bai-da-lat.js`: bảng đổi buổi, danh sách không kịp, nút bỏ | `cfg.pairIds`, `cfg.pairRideMin` (có sẵn trong `DALAT_CONFIG`, mã chưa dùng). Vùng không có cặp thì `paired` trả `false` |
| Chữ "Đà Lạt", "Liên Khương", "Qua đèo…", "ngồi cáp 12 phút" | `MODES.san`, `validateTrip`, `schedule`, `bai-da-lat.js`, `ho-so-booking.js` | `cfg.name`, `cfg.airportName`, và một nhóm câu `cfg.words` |
| Tên món ăn | trong `schedule` | tên trong `cfg.foods` theo `part`, đã trùng khớp sẵn |
| `st.tu === "hcm"`, `BUS` | `bill`, `oddMoney`, `schedule`, `bai-da-lat.js` | `cfg.fares[nơi][cách đi] = { go, back, usual, src }` |
| `MODES`, `ARRIVE`, `LEAVE`, `START`, phần Đà Lạt trong `DEFAULTS` | đầu `tinh-chuyen.js` | `cfg.modes`, `cfg.arrive`, `cfg.leave`, `cfg.start`, `cfg.defaults` |
| Danh sách nơi thêm cho chuyến từ 3 ngày | `suggestPlaces` | `cfg.longTripIds` |
| 1,35; 20 và 28 km/giờ; 6 km | `legMin`, `FAR` trong `xep-ngay.js` | `cfg.road` |
| `STAY_AREAS`, `CHILD_AGES`… nạp thẳng | `ho-so-booking.js` | lấy từ `cfg` |
| Bản nháp không ghi vùng | `saveDraft` | thêm `region`; bản nháp cũ thiếu ô này thì hiểu là Đà Lạt, bấm mở phải về đúng trang của vùng |
| Tên tệp | `bai-da-lat.js` | phần vẽ chung nhận `cfg`; mỗi vùng một trang HTML mỏng. **Giữ nguyên địa chỉ** `da-lat-2-ngay-1-dem.html` |

Làm từng dòng trong bảng, mỗi dòng một commit, sau mỗi dòng chạy `so-ket-qua.mjs`.

Xong khi: `so-ket-qua.mjs` ra "không khác"; 38 bài và 82 bài đạt; link chia sẻ và bản nháp cũ mở lại y như trước; lệnh này không còn dòng nào ngoài chú thích:

```bash
grep -nE '"cap-treo-da-lat"|"truclam"|"hcm"|Đà Lạt|Liên Khương' js/app/tinh-chuyen.js js/app/xep-ngay.js js/app/ho-so-booking.js
```

### T2. Giờ mở cửa theo đúng thứ trong tuần

Vì sao: Bảo tàng Bà Rịa – Vũng Tàu nghỉ thứ Hai, có nơi chỉ mở thứ Sáu tới Chủ nhật, chợ phiên Mèo Vạc chỉ họp Chủ nhật. Trang hiện dùng một loại giờ cho cả chuyến.

- Dữ liệu: thêm `week` cho nơi cần, `0` là Chủ nhật, `[]` là nghỉ. Ví dụ `week: { 1: [] }` là nghỉ thứ Hai.
- Giờ của một nơi vào một ngày, xét theo thứ tự: ngày lễ có `holidayOpen` → có `week` cho thứ đó → thứ Bảy, Chủ nhật **không phải lễ** có `weekend` → `open`. Ngày lễ không có `holidayOpen` thì dùng `open` cho chắc, như hiện nay.
- Mỗi buổi đã có `dayIdx`, nên tính được ngày thật. Trong `schedule`, tạo cho mỗi nơi một mảng giờ theo từng ngày của chuyến; trong `run` của `xep-ngay.js`, đọc giờ theo ngày của buổi đang xếp. Sửa cả gợi ý cho buổi trống, `fitIn`, `explain`.
- Khách chưa chọn ngày: giữ cách cũ, thêm câu nhắc "Thứ Hai nghỉ" ở nơi có ngày nghỉ.
- `explain` phải nói đúng lý do: "Thứ Hai nơi này nghỉ", kèm nút đổi ngày nếu đổi là kịp.

Xong khi: thử đủ 7 ngày bắt đầu khác nhau, không nơi nào bị xếp vào ngày nghỉ. Ở Đà Lạt chỉ chuyến lẫn ngày thường với cuối tuần hoặc lễ mới được ra khác (cáp treo thứ Bảy, Chủ nhật không nghỉ trưa). `so-ket-qua.mjs` in ra chuyến kiểu khác là có lỗi.

### T3. Trang lập lịch Vũng Tàu

Làm vùng này trước Hà Giang, vì cũng ngủ một chỗ như Đà Lạt. Có sẵn 16 nơi đủ giờ và phần lớn giá ở `data/places/`, lịch mẫu ở `js/app/lich-trinh.js` và `lich-trinh-them.js`.

Khác Đà Lạt ở đâu:

| | Đà Lạt | Vũng Tàu |
|---|---|---|
| Đi về trong ngày | hiếm | rất hay gặp, phải thử kỹ như chuyến 2 ngày |
| Cách tới | xe đêm, xe sáng, xe nhà, máy bay | xe ban ngày, xe nhà; tàu cao tốc nếu tra thấy còn chạy. **Không có xe đêm, không có máy bay** |
| Khách ở xa | bay thẳng | bay tới TP.HCM rồi đi xe tiếp: hai chặng, hai dòng tiền |
| Buổi đẹp | sáng sớm săn mây | tắm biển sáng sớm và chiều mát, ngắm hoàng hôn ở Bãi Trước, tránh giữa trưa |
| Điều bất thường | cáp treo nghỉ trưa | nơi nghỉ thứ Hai, công viên nước mở theo mùa, thuỷ triều |

Quy tắc riêng:
- Thêm `best` cho mỗi nơi: các khoảng giờ đẹp, ví dụ Bãi Sau `[[H(5), H(9)], [H(15, 30), H(18)]]` **[Ước tính]**. Xếp ngoài khoảng đó bị cộng điểm xấu như `early` hiện nay, không cấm. `early: true` của Đà Lạt giữ nguyên nghĩa.
- Tắm biển xong chừa 30 phút tắm tráng, thay đồ **[Ước tính]**. Về trong ngày thì không có phòng, phải nói rõ tắm tráng ở đâu.
- **Hòn Bà:** chỉ xếp "đứng trên bờ ngắm". Không xếp đi bộ ra đảo, vì phụ thuộc thuỷ triều và phải hỏi người địa phương.
- **Nhà Lớn Long Sơn và Xóm chài Long Sơn** ở xa trung tâm, cùng một hướng, nên xếp chung một buổi.
- **Aqua Adventure, Hồ Mây:** giá chưa xác minh thì ghi rõ, không cộng số cũ như giá chắc.

Phải tra, mỗi số một nguồn và một ngày, để `null` nếu không có: số tiếng xe từ TP.HCM và từ sân bay Tân Sơn Nhất ngày thường, cuối tuần, lễ; vé xe; phí gửi xe; 2 đến 4 chỗ ngủ có bảng giá trên trang của chính họ; giá thuê xe máy, ô tô; 6 đến 8 món ăn có giá; giá và giờ hai công viên. Toạ độ, giờ, vé các nơi lấy từ `data/places/`, không tra lại từ đầu.

Xong khi: `VUNGTAU_CONFIG` chạy hết bộ 38 bài kiểu Đà Lạt; có hai ví dụ cộng tay (một chuyến trong ngày của cặp đôi, một chuyến 2 ngày của gia đình có bé) ghi thêm vào CACH-TINH.md; chuyến thứ Hai không xếp bảo tàng; `COST_ARTICLES` trong `shell.js` có link tới trang mới.

### T4. Trang lập lịch Hà Giang

**Không chép cách tính của Đà Lạt.** Hà Giang là cung đường: mỗi đêm ngủ một nơi, đi một vòng rồi về. Cách tính hiện tại coi buổi nào cũng xuất phát và quay về cùng một chỗ ngủ, và đo đường theo đường chim bay, cả hai đều sai ở đây.

Khung nơi ngủ, chưa tính xe từ Hà Nội lên:

| Chuyến | Đêm 1 | Đêm 2 | Đêm 3 | Phải bỏ gì |
|---|---|---|---|---|
| 2 ngày 1 đêm | Đồng Văn | | | Lũng Cú, Nho Quế, Du Già. Rời Mèo Vạc trước 12:30 thì về tới thành phố trước 17:30, đường về 290 phút cả nghỉ |
| 3 ngày 2 đêm **[Đề xuất]** | Đồng Văn | Du Già | | Lũng Cú |
| 4 ngày 3 đêm | Đồng Văn | Đồng Văn | Du Già | không |

Đã cộng thử bằng số phút trong `lich-trinh.js` và `data/places/`, ăn trưa 60 phút, mỗi chặng cộng 5 phút lấy xe, chặng từ 150 phút cộng 15 phút nghỉ (đúng cách `legMinutes` tính) **[Ước tính]**:

| Ngày | Lên đường | Tới chỗ ngủ |
|---|---|---|
| Km0 → Dốc Bắc Sum → Núi Đôi → ăn trưa → Yên Minh → Dốc Thẩm Mã → Đồng Văn | 7:30 | 16:15 |
| Như trên, ghé thêm Dinh họ Vương | 7:30 | 17:45, trễ; Dinh đóng cửa 17:00 cũng không kịp |
| Như trên, ghé thêm Dinh họ Vương | 7:00 | 17:15, vừa kịp |
| Như trên, ghé thêm Dinh họ Vương **và** Lũng Cú | 7:30 | 20:20, chạy đèo đêm, cấm xếp |
| Đồng Văn → Dinh họ Vương → Lũng Cú → ăn trưa → Bãi đá Mặt Trăng → Đồng Văn | 7:30 | 14:55, còn chiều đi phố cổ |
| Đồng Văn → Mã Pí Lèng → thuyền Nho Quế → ăn trưa → Du Già | 7:30 | 17:05 |
| Như trên | 6:30 | 16:05, nên chọn |
| Thung lũng Du Già → ăn trưa → thành phố Hà Giang | 7:30 | 13:20 |

Cách làm:
1. Viết tệp thuật toán riêng, ví dụ `js/app/xep-cung.js`, đừng nhồi vào `xep-ngay.js`. Trong cấu hình ghi `kind: "loop"`. Nơi ngủ dọc đường và toạ độ có ở `NGU_DOC_DUONG` trong `gio-di.js`.
2. Mỗi nơi có `order`, là thứ tự trên cung đường. Nơi chỉ tới được bằng vòng nhỏ (Lũng Cú) ghi thêm `loopFrom: "dong-van"`.
3. Khách chọn số ngày và cách đi. Trang lấy khung nơi ngủ ở bảng trên, rồi xếp các nơi đã chọn **theo thứ tự đường đi**. Từ chỗ ngủ đêm nay tới chỗ ngủ đêm sau thì chỉ đi tới, không quay ngược. Ngủ hai đêm cùng một nơi thì ngày giữa là một vòng nhỏ, đi rồi về đúng chỗ đó.
4. Mỗi chặng là một dòng dữ liệu: từ đâu, tới đâu, bao nhiêu phút cho xe máy và cho ô tô, nguồn. Không tính theo đường chim bay.
5. **Phải tới chỗ ngủ trước khi trời tối, chậm nhất 17:30 [Đề xuất].** Mặc định lên đường 7:30. Trễ thì thử lên đường sớm hơn, sớm nhất 6:30. Vẫn trễ thì bỏ nơi vòng xa nhất, nơi gắn sao giữ lại, và gợi ý thêm một ngày.
6. Chợ phiên Mèo Vạc chỉ Chủ nhật, chợ tình Khâu Vai chỉ 27/3 âm lịch: không đúng ngày thì không cho xếp, nói rõ ngày nào có.
7. Đi cùng trẻ em thì mặc định ô tô. Xe máy phải nhắc bằng lái, thời tiết, không chạy đêm. Có lựa chọn "thuê người chở".
8. Tiền: chỗ ngủ cộng từng đêm ở từng nơi; xe theo số ngày; thuê người chở theo người và theo ngày; vé Lũng Cú 40.000đ và dinh họ Vương 30.000đ có nguồn sẵn trong `data/places/`; thuyền Nho Quế chưa xác minh.
9. Khách từ TP.HCM hoặc miền Trung: bay tới Hà Nội rồi đi xe, hai chặng, hai dòng tiền.

Phải tra: vé và giờ xe Hà Nội – Hà Giang, giá thuê xe máy và người chở, chỗ ngủ ở Đồng Văn, Mèo Vạc, Du Già, khách nước ngoài có cần giấy phép vào vùng biên hay không.

Gửi chủ web xem khung 3 ngày và 4 ngày trước khi viết giao diện.

Xong khi: tám dòng trong bảng giờ ở trên thành tám bài kiểm; không lịch nào đi ngược hay còn trên đường sau 17:30; tổng phút trên đường mỗi ngày hiện ra cho khách; có ví dụ cộng tay cho hai người đi xe máy 3 ngày và gia đình đi ô tô 4 ngày.

### T5. Một chuyến đi hai vùng

Chủ web đã hỏi trường hợp "vừa Đà Lạt vừa Vũng Tàu". Làm sau khi có ít nhất hai trang lập lịch.

- Thứ tự vùng và cách đi giữa các vùng: xem 20 cung nối vùng có sẵn trong `lich-trinh-them.js` (`CUNG`). Chưa có cung nào nối thẳng Đà Lạt với Vũng Tàu.
- Một chuyến là danh sách chặng: `[{ vùng, lựa chọn }]` và các lần di chuyển giữa chúng: `[{ từ, tới, cách đi, ngày, số tiếng, giá hoặc null }]`.
- **Bẫy tính tiền:** mỗi trang vùng tự cộng cả vé từ nhà lên lẫn vé về nhà. Ghép hai vùng phải bỏ vé về của vùng trước và vé đi của vùng sau, thay bằng một lần di chuyển giữa hai vùng. Không bỏ là tính dư hai lượt vé.
- **Ngày:** vùng sau bắt đầu đúng ngày rời vùng trước, hoặc hôm sau nếu đi xe đêm. Không chồng ngày, không để trống đêm nào mà không nói ngủ ở đâu.
- Thứ tự vùng: thử cả hai chiều, chọn chiều ít đi đường hơn, cho khách đổi.
- **Đối tác:** mỗi vùng là một yêu cầu riêng, có trạng thái riêng. Vùng một chưa xác nhận thì chưa chốt vùng hai, vì ngày dính nhau. **[Chốt]** Không gộp tour của hai công ty thành một giá.

### T6. Dịch trang lập lịch

Chủ web chốt làm tiếng Việt trước, nên chỉ bắt đầu khi được bảo. Làm sau T1, vì lúc đó câu chữ đã gom về một chỗ.

- Gom mọi câu của ba tệp `bai-da-lat.js`, `tinh-chuyen.js`, `ho-so-booking.js` vào một tệp, mỗi câu một khoá, chỗ có số thì dùng ô trống như `{n}`. Đừng dịch cả câu đã chèn số.
- Thứ tự: Anh, rồi Trung, Hàn, Nhật. Tiền vẫn là đồng. Link chia sẻ phải mở được ở mọi thứ tiếng.
- Bỏ dòng "chỉ hỗ trợ tiếng Việt" khi thứ tiếng đó đủ câu, không bật nửa chừng.

Xong khi: mở trang bằng từng thứ tiếng không còn chữ Việt ngoài tên riêng, không tràn ngang ở 320 px, số tiền giống hệt bản tiếng Việt.

### T7. Đi theo tour của đối tác

Chưa có đối tác thì **không làm, không hiện gì cả**. Có đối tác thật, gửi đủ các thông tin này mới bắt đầu:

- tên công ty, số giấy phép lữ hành (tra được ở quanlyluhanh.vn), số liên hệ;
- lịch từng điểm dừng, ở mỗi chỗ bao lâu; ngày khởi hành, nơi và giờ đón trả, số chỗ;
- giá người lớn, trẻ em, ngày lễ, gồm gì và không gồm gì, giá có hiệu lực tới ngày nào;
- quy định cọc, đổi ngày, huỷ; ảnh nào của họ được dùng; họ đồng ý cho đăng.

| | Tự túc | Theo tour đối tác |
|---|---|---|
| Ai xếp lịch | khách, trang tính giúp | đối tác, khách không sửa được |
| Hiện gì | như bây giờ | giờ đón, các điểm dừng, mỗi chỗ ăn, nghỉ, tham quan bao lâu |
| Giá | trang cộng từng khoản để tham khảo | giá đối tác báo, kèm gồm và không gồm |
| Muốn đổi | tự đổi | ghi yêu cầu, đối tác trả lời |

- Câu hỏi đầu trang là "Tự túc" hay "Theo tour". Chọn tour thì chỉ còn giá tour và những khoản tour ghi là không gồm; không cộng lại xe, ăn, vé mà tour đã gồm.
- Dữ liệu ở `data/tours/<mã>.json`, có ngày hết hiệu lực. Hết hạn thì ẩn giá, ghi "hỏi giá", không hiện giá cũ.
- Không có ngày khởi hành khớp với ngày khách chọn thì nói ngày gần nhất.

### T8. Gắn link tiếp thị, chuyển chỗ chứa web

Làm trong **cùng một đợt**, theo thứ tự:

1. Đọc điều khoản chương trình được duyệt. Để ý ba chỗ: có cấm nhắc tới bên khác không (có chương trình cấm cả link thẳng tới khách sạn, mà trang Đà Lạt đang link LaRita, Pine Hill, Minh Chiến làm nguồn giá phòng và quy định nhận phòng), có cấm đặt giùm rồi thu tiền khách không, có đòi tên miền riêng không.
2. Chuyển từ GitHub Pages sang Cloudflare Pages **[Chốt]**, vì GitHub không cho dùng Pages để chạy việc kinh doanh. Mốc chuyển là có đối tác đầu tiên, hoặc ngay trước link tiếp thị đầu tiên, cái nào tới trước. Đọc lại điều khoản gói miễn phí của Cloudflare trước. Phần xoá tệp nội bộ trong `.github/workflows/deploy-pages.yml` phải làm lại bên đó. Đặt **Preview branch = None**, để chỉ `main` tính lượt dựng (500 lượt một tháng). Thử trên địa chỉ tạm trước, chủ web nhắn "ok" mới đổi DNS. Hỏng thì trả lại 5 dòng DNS cũ.
3. Sửa câu chữ ở cả 5 thứ tiếng, cùng lần đẩy với link đầu tiên: mục "Có ai trả tiền cho Dạo Việt không" trong `js/app/about.js`, mục "Liên kết tiếp thị" trong `js/app/policy.js`. Câu ở chân trang đã có sẵn.
4. Gắn link. Danh sách nằm ở một tệp dữ liệu, mỗi dòng ghi loại (phòng, vé, xe, tour), vùng hoặc địa danh, địa chỉ, ngày kiểm. Không có link thì không hiện nút.

Quy tắc cho link: chữ "Link tiếp thị" ngay cạnh, `rel="sponsored noopener"`, mở thẻ mới; đặt ở chỗ khách đã chọn xong (hồ sơ chuyến đi, cuối trang địa danh), không chen lên đầu; **hoa hồng không được ảnh hưởng tới thứ tự gợi ý**; giá trên link khác giá trang tính thì ghi rõ hai nguồn; không gửi lựa chọn hay ghi chú của khách sang bên kia khi chưa hỏi.

### T9. Giờ ở các lịch trình mẫu

**Xong 31/12/2026**, mã commit `406eee5`, đã lên web. Chủ web đồng ý đổi cả 125 lịch.

Cách ghi đang dùng, ai sửa trang `chuyen-di.html` thì giữ đúng như vậy:

- Giờ chỉ nằm ở đầu mỗi buổi, tròn nửa tiếng: "Sáng khoảng 7 giờ đến 11 giờ rưỡi". Kéo sang buổi sau thì tên buổi cũng kéo theo: "Trưa tới chiều".
- Từng nơi, từng chặng chỉ ghi mất bao lâu. **Đừng ghi lại giờ cho từng dòng**: làm tròn từng dòng thì rời chỗ này lúc "8 giờ rưỡi", đi 25 phút, tới chỗ kia cũng "8 giờ rưỡi".
- Mất từ 1 giờ thì tròn 15 phút, từ 2 giờ thì tròn nửa tiếng.
- `clockOf` trong `js/app/gio-di.js` vẫn tính tới từng 5 phút như cũ. `partsOf` cùng tệp gom thành buổi, `js/app/trip.js` chỉ lo hiện chữ.

---

## 6. Về sau: nhận yêu cầu, rồi mới tới hệ thống

### S1. Nhận yêu cầu cho một loại dịch vụ

- Trước đó phải chuyển xong chỗ chứa web (T8, bước 2), vì nhận yêu cầu đặt chỗ là đã bắt đầu kinh doanh.
- Chọn **một** loại khó đặt sẵn trên mạng: villa cho nhóm, hoặc xe có tài xế **[Đề xuất]**. Phòng lẻ và vé thì khách đặt ngay ở nơi khác nhanh hơn, mình không chen vào.
- Đường đi: hồ sơ chuyến đi → nút "Nhờ Dạo Việt hỏi giúp" → tên, số liên hệ, ô đồng ý → thư tới chủ web kèm mã yêu cầu → chủ web tự nhắn 3 đến 5 đối tác → trả lời khách.
- Màn hình sau khi gửi ghi: "Đã gửi yêu cầu, **chưa đặt chỗ**", mã yêu cầu, và khi nào sẽ được trả lời. Con số giờ trả lời do chủ web đặt.
- **Chỉ gửi đối tác phần của họ.** Villa thì nhận ngày, số khách, khu vực, mức tiền phòng, yêu cầu về phòng. Không gửi lịch đi chơi, tổng ngân sách, tuổi từng bé nếu họ không cần.
- Ô đồng ý không tích sẵn, nói rõ gửi gì, cho ai. Thêm vào trang Chính sách: giữ bao lâu, xin xoá thế nào.
- Ghi lại mỗi tuần: bao nhiêu yêu cầu, đối tác trả lời sau bao lâu, bao nhiêu khách đi thật. Đó là căn cứ để quyết có làm S2 không.

### S2. Đăng nhập và cơ sở dữ liệu

Chỉ làm khi S1 quá tải. Mốc gợi ý: trên 10 yêu cầu thật mỗi tuần, bốn tuần liền **[Đề xuất]**.

- **[Chốt]** Ba loại tài khoản: khách, đối tác, quản trị. Khách xem và lập lịch thoải mái, chỉ khi lưu lên mạng hoặc gửi yêu cầu mới phải đăng nhập.
- Dữ liệu tối thiểu: `chuyến đi` (giữ nguyên chuỗi link và một bản chụp số tiền lúc gửi, để giá đổi sau này không làm đổi yêu cầu cũ) → nhiều `yêu cầu dịch vụ` (loại, đối tác, giá báo, hạn giữ giá) → `nhật ký trạng thái` (ai đổi, lúc nào).
- **[Chốt]** Mỗi dịch vụ một trạng thái riêng:

```
dự kiến → chờ xác nhận → đã báo giá → khách đồng ý → đã xác nhận
                ↘ từ chối      ↘ hết hạn        ↘ huỷ
```

- Đối tác vẫn có thể từ chối ở bất kỳ bước nào trước "đã xác nhận", kể cả khi khách đã đồng ý giá.
- Chuyến chỉ được ghi "đủ dịch vụ" khi **mọi** phần đã xác nhận. Villa nhận mà xe từ chối: giữ villa, báo rõ phần xe chưa có, đi tìm bên khác, không tự huỷ villa.
- Hết hạn giữ giá thì tự chuyển "hết hạn", không để khách tưởng còn chỗ.
- Đối tác chỉ đọc được yêu cầu giao cho mình; chặn ở máy chủ, không chỉ giấu nút. Khoá bí mật nằm ở máy chủ.
- Chọn công nghệ lúc đó, viết so sánh ngắn cho chủ web chọn. Trang tĩnh hiện tại giữ nguyên, chỉ gọi thêm máy chủ.

### S3. Trang đối tác

Nhận yêu cầu, báo giá, xác nhận hoặc từ chối, cập nhật giá kèm ngày hết hiệu lực. Quản trị viên duyệt giấy phép trước khi mở tài khoản. Ba tới năm đối tác quen dùng thử trước.

### S4. Thanh toán và hoa hồng

Làm cuối cùng. Trước lúc đó khách trả thẳng cho đối tác.

### Luật phải nhớ

Đọc từ bản đăng công khai, **chưa hỏi luật sư**; trước khi nhận tiền thì chủ web phải hỏi người rành luật.

- Cá nhân gắn link tiếp thị, giới thiệu khách: làm được, phải ghi rõ là tiếp thị (Luật Thương mại điện tử 122/2025, Điều 26).
- Bán tour của công ty khác để ăn hoa hồng là đại lý lữ hành: phải đăng ký kinh doanh trước (Luật Du lịch 2017, Điều 40).
- Tự ghép xe, phòng, vé thành một tour bán một giá: phải có công ty và giấy phép lữ hành. **Vì vậy web không được gộp giá thành "tour Dạo Việt".**
- Nhận tên, số điện thoại của khách: phải hỏi trước, nói dùng vào việc gì, cho xin xoá (Luật Bảo vệ dữ liệu cá nhân, từ 01/01/2026).

### Khi có đối tác, mã phải chịu được những điều này

- Một vùng có thể có nhiều đối tác, một đối tác có thể lo nhiều vùng. Đừng viết kiểu mỗi vùng chỉ một bên, hay cả web chỉ một bên.
- Đối tác nào cũng có thể dừng hợp tác. Bỏ một bên thì trang vùng đó vẫn chạy, chỉ mất phần của bên đó.
- Điều kiện hợp đồng, hoa hồng, độc quyền nằm trong tài liệu riêng của chủ web, không ghi ở đây.

---

## 7. Đang hướng tới

**[Chốt]** Một người mở web, dựng xong chuyến của mình trên điện thoại, biết cần khoảng bao nhiêu tiền, rồi bấm một nút để Dạo Việt lo phần đặt chỗ. Vùng nào cũng làm được, đi một vùng hay nối vài vùng, một mình hay cả công ty.

Năm phần tính toán cần có, và đang tới đâu:

| Phần | Việc | Hiện nay |
|---|---|---|
| Lịch trình | xếp theo giờ mở cửa, quãng đường, ăn nghỉ | có cho Đà Lạt |
| Ngân sách | vé, ăn, ngủ, đi lại, khoản chưa tính | có cho Đà Lạt |
| Đề xuất | nơi hợp với từng khách | mới có 5 gói sẵn, một nút chọn giùm theo ngân sách và trẻ em, gợi ý cho buổi trống |
| Lưu trú | lọc theo sức chứa, tiền, vị trí, tiện nghi | có sức chứa và khu vực, chưa có tiện nghi |
| Đặt dịch vụ | nhận yêu cầu, theo dõi trạng thái | chưa có, xem S1 tới S3 |

Thứ tự mở vùng **[Đề xuất]**: Vũng Tàu, Hà Giang, rồi chọn theo kiểu chuyến. Vùng ngủ một chỗ dùng cách tính của Vũng Tàu, vùng mỗi đêm một nơi dùng cách của Hà Giang. Vùng nào người dùng thử hỏi nhiều thì làm trước. Mỗi vùng chỉ mở khi có đủ giờ mở cửa, từ 8 nơi trở lên có toạ độ đúng, và ít nhất hai chỗ ngủ có bảng giá.

## 8. Đã bàn rồi, đừng đề nghị lại

- Đoàn quá 12 người lớn thì sang trang Đi đông người, không nhồi vào trang lập lịch.
- Vào phòng sớm chỉ là một dòng nhắc, không phải lựa chọn cộng tiền.
- Đổi lịch chỉ hỏi "Bạn muốn đi buổi nào?", mỗi buổi một nút to. Không quay lại nút Lên, Xuống hay chế độ đổi thứ tự.
- Bấm gợi ý ở buổi nào thì nơi đó vào đúng buổi đó.
- Báo cáo để ở nhánh này, không để trong `main`.
- Giấy phép ảnh: bảng tự tạo từ dữ liệu bằng `scripts/bang-giay-phep.mjs`, không sửa tay.
