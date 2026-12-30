# Cách tính của trang lập lịch Đà Lạt

Dành cho ai sửa trang `da-lat-2-ngay-1-dem.html` hoặc làm trang tương tự cho vùng khác. Ghi theo mã ngày 31/12/2026.

Bài này và mã nói khác nhau thì **dừng lại, báo chủ web**, đừng tự chọn một bên.

Trong bài: **[Có nguồn]** là số lấy từ trang đã ghi trong `SRC`. **[Ước tính]** là số Dạo Việt tự đặt, chưa ai đo; sửa được khi có số thật.

## 1. Tệp nào làm gì

| Tệp | Việc |
|---|---|
| `js/app/gia-da-lat.js` | Toàn bộ số liệu: giá, giờ mở cửa, nơi xuất phát, ngày lễ, phòng, xe, món ăn. Gom lại thành `DALAT_CONFIG` |
| `js/app/tinh-chuyen.js` | Đọc link, kiểm ngày, chia buổi (`schedule`), cộng tiền (`bill`), giải thích nơi không kịp (`explain`), đổi buổi (`slotChoices`) |
| `js/app/xep-ngay.js` | Xếp các nơi vào từng buổi cho đỡ đi vòng (`arrange`). Không biết gì về Đà Lạt |
| `js/app/ho-so-booking.js` | Hồ sơ chuyến đi, bản chữ để sao chép, bản nháp trên máy khách |
| `js/app/bai-da-lat.js` | Vẽ trang và nhận bấm. Không tính tiền ở đây |

Đi một chiều: khách bấm → `state` → `schedule(state)` → `bill(state, plan)` → vẽ lại. Bảng tiền đọc từ lịch, nên lịch sai là tiền sai theo.

## 2. Mười điều luôn phải đúng

1. **Lịch hiện gì thì tiền tính đúng cái đó.** Bữa nào có trong lịch mới cộng tiền bữa đó, và ngược lại. Nơi không xếp được thì không tính vé.
2. **Không có giá thì ghi "chưa có giá"**, không lấy số của nơi khác điền vào. Khoản lớn còn thiếu (phòng, vé xe, vé bay, thuê ô tô, xăng của xe nhà) phải được nói ngay cạnh tổng tiền.
3. Tổng = cộng đúng các dòng đang hiện. Mỗi người = tổng chia cho người lớn cộng trẻ em.
4. Giá là khoảng thì giữ cả hai đầu, không lấy trung bình.
5. Không nơi nào biến mất trong im lặng: hoặc nằm trong lịch, hoặc nằm ở phần "không kịp" kèm lý do và cách sửa.
6. Nơi gắn sao được giữ trước.
7. Khách tự đổi buổi một nơi thì chỉ nơi đó đổi chỗ, các nơi khác đứng yên.
8. Khách tự sửa một số thì trang dùng số đó, vẫn ghi mức tham khảo bên cạnh, và chỉ nhắc khi lệch xa chứ không cấm.
9. Trang ghi khoảng giờ ("7 giờ rưỡi đến 11 giờ rưỡi"), không ghi chính xác từng phút, vì kẹt xe và xếp hàng thì không ai biết trước.
10. Lưu lịch hay gửi link không bao giờ là "đã đặt". Mọi phần đều ghi **Dự kiến**.

## 3. Ngày đi

- Tối đa 5 ngày 4 đêm. Quá thì báo lỗi, không tự cắt. Về trong ngày thì 0 đêm, không tính phòng.
- Chưa chọn ngày: tạm tính 2 ngày 1 đêm. Muốn lưu hồ sơ phải đủ cả ngày tới lẫn ngày rời.
- Loại ngày xét cả chuyến: dính một ngày lễ thì tính là lễ; không lễ mà dính thứ Bảy hoặc Chủ nhật thì tính cuối tuần; còn lại là ngày thường. Khách đổi tay được (`gm=1`).
- Ngày lễ nằm ở `HOLIDAYS`, **mỗi năm phải thêm**. Đang có năm 2027.
- Xe đêm tới sáng 8/3 nghĩa là lên xe tối 7/3.

## 4. Giờ tới, giờ về

Chỉ hỏi giờ khi khách đi máy bay hoặc đang ở sẵn Đà Lạt. Các cách khác trang tự ước, rồi nhắc "có thể sớm hoặc trễ".

`ORIGINS.<nơi>.roadHours` là số tiếng ngồi xe ngày thường **[Có nguồn]**: TP.HCM 7, Nha Trang 4, Đà Nẵng 13, Cần Thơ 10. Hà Nội và tỉnh khác chưa có số.

```
tỉ lệ   = roadHours / 7                       (7 là chặng TP.HCM)
giờ tới = 6:00 + (giờ tới từ TP.HCM − 6:00) × tỉ lệ,  không quá 23:30
xe nhà về = 20:15 − 7 giờ rưỡi × tỉ lệ,  không sớm hơn 7:00, không muộn hơn 15:00
xe khách về = 21:00, riêng nơi gần (từ 5 tiếng trở xuống) về 18:00
```

Giờ tới từ TP.HCM khi rời nhà lúc 6 giờ: ngày thường 13:30, cuối tuần 14:30, lễ 16:00 **[Ước tính]**. Mã làm tròn 15 phút, trên trang làm tròn nửa tiếng.

| Đi xe sáng hoặc xe nhà từ | Ngày thường | Cuối tuần | Lễ | Xe nhà rời Đà Lạt |
|---|---|---|---|---|
| TP.HCM | 13:30 | 14:30 | 16:00 | 12:45 |
| Nha Trang | 10:15 | 10:45 | 11:45 | 15:00 |
| Cần Thơ | 16:45 | 18:15 | 20:15 | 9:30 |
| Đà Nẵng | 20:00 | 21:45 | 23:30 | 7:00 |
| Hà Nội, tỉnh khác | như TP.HCM, kèm câu nhắc | | | |

- Xe đêm: tới 6:00, trên trang ghi "5–7 giờ", ngày lễ "5–9 giờ".
- Máy bay: đáp 10:00, bay về 16:00 nếu khách chưa chọn. Từ lúc đáp tới lúc vào phố 90 phút, rời phố trước giờ bay 135 phút, ngày lễ cộng thêm 15 phút mỗi chiều **[Ước tính]**.
- Đang ở Đà Lạt: bắt đầu 7:30, xong 21:00.
- **Tới từ 20 giờ trở đi** (tính lúc vào tới phố): ăn tối dọc đường, sáng hôm sau mới nhận xe máy và chỉ tính tiền thuê từ hôm đó, chợ đêm dời sang tối thứ hai. Không còn tối thứ hai thì bỏ chợ đêm và nói lý do.

## 5. Chia buổi

`nhận phòng` là giờ của từng chỗ ngủ. `muộn` = 0, 15, 30 phút cho ngày thường, cuối tuần, lễ **[Ước tính]**.

| Ngày | Buổi | Từ | Tới |
|---|---|---|---|
| Đầu | Sáng, chỉ khi tới trước 11:00 | tới trước 8:30: giờ tới + 90 phút (gửi đồ, ăn sáng); trễ hơn: + 60 phút, đi máy bay + 30 phút; đang ở đó: + 30 phút | nhận phòng − 80 phút; đang ở đó thì 11:45 |
| Đầu | Chiều, tới trước 12:30 | muộn hơn trong hai mốc nhận phòng và giờ tới + 60 phút, cộng 75 phút nghỉ, cộng `muộn`; đang ở đó thì 13:30 + `muộn` | 17:45 |
| Đầu | Cuối chiều, tới từ 12:30 | muộn hơn trong hai mốc nhận phòng và giờ tới, cộng 60 phút | 17:45 |
| Giữa | Sáng | 7:30 | 12:00 |
| Giữa | Chiều | 13:30 + `muộn` | 17:30, lễ 17:00 |
| Cuối | Sáng | 7:30 | 12:15, hoặc 30 phút trước giờ rời phố |
| Cuối | Chiều | 13:15 + `muộn` | 17:15 (lễ 16:45), hoặc 60 phút trước giờ rời phố (đi máy bay 30 phút) |
| Về trong ngày | Sáng | giờ tới + 45 phút (đi máy bay 15, đang ở đó 30) | 12:00, hoặc 30 phút trước giờ rời phố |
| Về trong ngày | Chiều | 13:15 + `muộn`, hoặc trễ hơn nếu tới trễ | 17:30 (lễ 16:45), hoặc 45 phút trước giờ rời phố (đi máy bay 30 phút) |

- Buổi ngắn hơn 60 phút thì không mở, trừ buổi chiều ngày đầu.
- Ngày cuối có thể gộp thành "Đi cả ngày" (ăn trưa 75 phút dọc đường) nếu nhờ vậy mà giữ được nhiều nơi hơn.
- Về trong ngày: bắt đầu từ 13:00 thì ăn trưa trước rồi mới đi chơi.
- Lễ mà đi xe đêm thì buổi sáng đầu bắt đầu 9:00, vì xe hay trễ.

## 6. Một nơi mất bao lâu

```
thời gian ở chơi = theo nhịp đi (thư thả: mức dài nhất, cân bằng: ở giữa, khám phá nhiều: mức ngắn nhất)
                 + 15 phút nếu có bé dưới 2 tuổi, hoặc 10 phút nếu bé nhỏ nhất từ 2 đến 5 tuổi
                 + 10 phút nếu đoàn từ 6 người
                 + thời gian xếp hàng theo loại ngày
```

Nhịp thư thả còn chừa thêm 30 phút trống mỗi buổi. Trừ khoảng `go` của từng nơi, các số này là **[Ước tính]**.

Đường đi (`legMin`, `legRange`):

```
quãng đường = đường chim bay × 1,35
phút        = quãng đường ÷ 20 km/giờ nếu dưới 5 km, ÷ 28 km/giờ nếu xa hơn, cộng 5 phút lấy và gửi xe, làm tròn lên 5 phút
kẹt xe      = cộng thêm 0–30% (ngày thường), 20–80% (cuối tuần), 50–160% (lễ), chỉ tính trên 20 phút đầu
```

Lịch xếp theo đầu chậm của khoảng này. Tất cả là **[Ước tính]**, chưa đo đường thật.

Cáp treo và Thiền viện Trúc Lâm đi chung: chọn cả hai thì gộp thành một chặng, thời gian = thời gian ở thiền viện + 25 phút ngồi cáp hai chiều + xếp hàng.

## 7. Xếp nơi vào buổi

Một nơi vào được một buổi khi: tới nơi còn kịp chơi trọn rồi mới đóng cửa, chờ mở cửa không quá 30 phút, và cả buổi không lố quá 10 phút kể cả đường về chỗ ngủ.

Máy thử 90 thứ tự khác nhau, chọn cách có điểm thấp nhất:

| Cộng điểm (xấu) | Trừ điểm (tốt) |
|---|---|
| mỗi phút đi đường, mỗi phút chờ mở cửa: 1 | hai nơi cùng hướng: −24 |
| nhảy sang hướng khác: 14, xa trên 6 km: 38 | hai nơi cách nhau dưới 1,6 km, chuyến từ 3 ngày: −36 |
| tới nơi trước 8:30, còn mệt mà đi xa trên 6 km: 100 | |
| nơi nên đi sớm (`early`) mà xếp buổi chiều: 22 | |
| cùng một hướng xa mà tách ra hai buổi: 68; hai nơi sát nhau mà tách ra, chuyến từ 3 ngày: 60 | |
| buổi càng kín càng nhiều, kín hẳn: 40; bỏ trống một buổi, chuyến ngắn: 35 | |
| bỏ một nơi: 1.000, bỏ nơi gắn sao: 50.000 | |

Giờ mở cửa: chuyến toàn thứ Bảy, Chủ nhật thì dùng giờ cuối tuần, toàn ngày lễ thì dùng giờ lễ nếu có, lẫn lộn thì dùng giờ ngày thường cho chắc (cáp treo ngày thường nghỉ trưa 11:45–13:00).

## 8. Cộng tiền

| Mục | Công thức |
|---|---|
| Xe khách | giá một lượt × số ghế. Số ghế = tổng người, trừ bé dưới 2 tuổi. Chiều đi và chiều về là hai dòng riêng |
| Giá có sẵn | chỉ TP.HCM đi Đà Lạt: 320.000đ **[Có nguồn]**. Chiều về và mọi nơi khác: khách tự nhập |
| Máy bay | giá khách nhập × tổng người, cộng xe buýt sân bay 50.000đ × người × 2 **[Có nguồn]** |
| Phòng có bảng giá | cách ghép phòng rẻ nhất mà đủ chỗ × số đêm |
| Phòng khách tự nhập | tiền **một đêm của cả đoàn** × số đêm. Đổi số phòng thì trang nhắc xem lại giá, không tự nhân |
| Thuê xe máy | số xe = nhỏ hơn trong hai số: làm tròn lên (tổng người ÷ 2) và số người lớn. Nhân giá ngày, nhân số ngày thuê. Lễ nhân 1,3 đến 1,5 |
| Ô tô có tài xế | số xe = làm tròn lên (tổng người ÷ số khách mỗi xe) × giá ngày × số ngày. Xe 4 chỗ chở 4, xe 7 chỗ chở 6, xe 16 chỗ chở 15 |
| Vé | theo quy định riêng của từng nơi, xét cả chiều cao lẫn tuổi. Không rõ giá trẻ em thì tính như người lớn và ghi rõ |
| Ăn | mỗi món × số người; lẩu gà 2 người một nồi, làm tròn lên |
| Gửi xe ở chợ đêm | 10.000–20.000đ × số xe máy, chỉ khi lịch có chợ đêm |

**Không cộng sẵn, để ô cho khách tự điền:** xăng, phí đường bộ, ăn dọc đường, gửi xe ban ngày, cà phê, quà, dự phòng, taxi.

Trẻ em trên trang là dưới 12 tuổi. Mỗi xe máy chở thêm tối đa 2 bé, nên số bé nhiều hơn 2 lần số người lớn thì trang nhắc đổi sang ô tô.

Khách sửa được ở ba mức, mức sau thắng mức trước: từng dòng (`dong`) → cả mục (`sua`). Khoản chưa có giá thì điền ở `them`.

**Khi nào nhắc giá lạ:**

| Ô | Nhắc khi |
|---|---|
| Mọi ô | dưới 1.000đ, chắc là gõ thiếu số 0 |
| Vé xe TP.HCM – Đà Lạt | dưới 140.000đ hoặc trên 880.000đ (khoảng thường gặp 200.000–550.000đ) |
| Vé từ nơi khác, vé bay | dưới 50.000đ |
| Tiền phòng một đêm | dưới 50.000đ một người, hoặc trên 20 triệu |
| Dòng đã có mức tham khảo | dưới 30% mức thấp, hoặc trên 3 lần mức cao |

## 9. Hai ví dụ cộng tay

Sửa xong mà hai chuyến này ra số khác trong khi không cố ý đổi giá, là đã làm hỏng.

**A. Hai người lớn, xe đêm từ TP.HCM, thứ Hai 8/3 tới thứ Ba 9/3/2027.** Link: `?g=thuong&ngay=2027-03-08&ngayve=2027-03-09`

| Khoản | Tính | Tiền |
|---|---|---|
| Xe khách chiều đi (tối 7/3) | 320.000 × 2 | 640.000 |
| Xe khách chiều về | chưa có giá | |
| LaRita, phòng áp mái | 600.000 × 1 đêm | 600.000 |
| Xe máy | 120.000–150.000 × 1 xe × 2 ngày | 240.000–300.000 |
| Cáp treo | 150.000 × 2 | 300.000 |
| Langbiang | 50.000 × 2 | 100.000 |
| Xe lên đỉnh Radar | 120.000 × 2 | 240.000 |
| Ăn 6 bữa, ăn vặt và gửi xe ở chợ đêm | | 560.000–720.000 |
| **Tổng** | | **2.680.000–2.900.000** |

Mỗi người 1.340.000–1.450.000đ. Cạnh tổng phải ghi "chưa gồm vé xe khách chiều về".

**B. Hai người lớn, hai bé 6–11 tuổi cao 1m–1m2, xe nhà từ Nha Trang, 12 tới 14/3/2027.** Link: `?g=cuoi&ngay=2027-03-12&ngayve=2027-03-14&k=2&be=h100_120%3Aa6_11.h100_120%3Aa6_11&x=rieng&tu=nt`

| Khoản | Tính | Tiền |
|---|---|---|
| LaRita, phòng gia đình | 1.150.000 × 2 đêm | 2.300.000 |
| Cáp treo | 150.000 × 2 + 120.000 × 2 | 540.000 |
| Langbiang | 50.000 × 2 + 25.000 × 2 | 150.000 |
| Xe lên đỉnh Radar | 120.000 × 4 | 480.000 |
| Ăn 7 bữa và ăn vặt ở chợ đêm | | 1.240.000–1.580.000 |
| **Tổng** | | **4.710.000–5.050.000** |

Mỗi người 1.177.500–1.262.500đ. Cạnh tổng phải ghi "chưa gồm xăng, phí đường bộ". Tới cỡ 11 giờ thứ Sáu, về cỡ 15 giờ Chủ nhật.

## 10. Cách kiểm sau khi sửa

```bash
node scripts/so-ket-qua.mjs --ghi        # TRƯỚC khi sửa: cất kết quả 1.500 chuyến mẫu
node scripts/so-ket-qua.mjs              # SAU khi sửa: chuyến nào khác thì in ra
node scripts/test-booking-planner.mjs    # 38 bài, gồm 2.160 tổ hợp và 1.200 chuyến ngẫu nhiên
```

- Chỉ dọn mã: lệnh thứ hai phải ra "không khác".
- Đổi giá hoặc đổi cách tính: đọc các chỗ khác, chỗ nào cũng phải giải thích được.
- Đổi cách tính thì thêm một bài kiểm mới và tự cộng tay một chuyến, ghi vào báo cáo.

## 11. Chỗ đã biết là còn thô

- **Thứ trong tuần:** trang chưa biết nơi nào nghỉ thứ Hai. Đà Lạt chưa vướng, Vũng Tàu thì vướng (xem việc T2 trong `KE-HOACH.md`).
- **Xe từ Đà Nẵng** chạy khoảng 13:30 đến 18:00 theo [bài của MerPerle](https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/xe-di-da-lat), nên "xe sáng từ Đà Nẵng" ngoài đời không có. Hiện trang chỉ nhắc nên bay, chưa bỏ lựa chọn đó (việc N4).
- **Hà Nội, tỉnh khác** đang dùng giờ của TP.HCM kèm câu nhắc, nên giờ tới trong lịch không đúng thật (việc N4).
- **Giờ đáp máy bay** chọn muộn nhất là 18:00 (việc N4).
- Có một ngày lễ trong chuyến là tính giá lễ cho mọi ngày, nên tổng có thể dư, không thiếu.
- Giá riêng ngày lễ mới có ở xe máy, Thác Prenn và Thung lũng Tình Yêu.
- Đường đi tính theo đường chim bay. Dùng được cho Đà Lạt, **không dùng cho Hà Giang**.
