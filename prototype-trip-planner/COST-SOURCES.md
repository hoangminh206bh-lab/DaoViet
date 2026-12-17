# Bảng nguồn chi phí — Stage 3 baseline và Stage 4

**Rà soát theo dữ liệu trong repo và trang nguồn ngày 16/12/2026.** Quy tắc ticket policy: một con số chỉ được nạp thành giá chuẩn khi có đơn vị tính, hiệu lực/đợt giá, nguồn đủ rõ và trạng thái `source_checked`. Ngoại lệ có ranh giới rõ: Stage 4 có estimator Datanla opt-in riêng, sử dụng giá đang hiển thị trên trang Dalattourist nhưng không có ngày hiệu lực; không xem như `source_checked`, không cộng tự động và cần người dùng xác nhận sản phẩm/hạng khách/no-duplicate. Ghi chú có số tiền trong văn bản địa danh không tự trở thành giá hiện hành. Khoản trống không có nghĩa là miễn phí.

## Dalattourist · giá niêm yết được đối chiếu trực tiếp (chưa rõ hiệu lực)

Hai trang chính thức được mở lại ngày **16/12/2026**: [bước chọn vé](https://dalattourist.com.vn/dat-ve/buoc1) và [Khu du lịch Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla). Giá dưới đây là mức đang hiển thị lúc kiểm tra; các trang **không công bố ngày bắt đầu/kết thúc hiệu lực**, vì vậy đây không phải xác nhận giá tại quầy hoặc cam kết giá cho ngày đi. Prototype chỉ cộng sau khi người dùng chọn sản phẩm và tự nhập số người lớn/trẻ em theo hạng giá.

| Sản phẩm trên trang | Người lớn | Trẻ em | Phân loại / cách tính | Ghi chú điều kiện |
|---|---:|---:|---|---|
| Vé tham quan Thác 1 | 80.000 ₫ | 50.000 ₫ | **Vé tham quan riêng**, không gồm xe trượt | Trang chọn vé nêu trẻ dưới 100 cm miễn phí, hạng giá trẻ em từ 1 m đến dưới 1,4 m; xác nhận lại tại bước đặt vé. |
| Xe trượt Thác 1 · một chiều | 110.000 ₫ | 80.000 ₫ | **Dịch vụ riêng**, trang ghi chưa gồm vé tham quan | Phép tính nhóm phải cộng đúng một vé tham quan Thác 1 cho mỗi khách có hạng giá; điều kiện xe trượt áp dụng riêng. |
| Xe trượt Thác 1 · khứ hồi | 130.000 ₫ | 90.000 ₫ | **Dịch vụ riêng**, trang ghi chưa gồm vé tham quan | Phép tính nhóm phải cộng đúng một vé tham quan Thác 1 cho mỗi khách có hạng giá; điều kiện xe trượt áp dụng riêng. |
| Xe trượt Thác 3 · khứ hồi | 250.000 ₫ | 150.000 ₫ | **Vé kết hợp**, trang ghi đã gồm vé tham quan | Không cộng thêm vé tham quan Thác 1 vào cùng lựa chọn. Trang nêu yêu cầu tối thiểu 90 cm; trẻ đi cùng người lớn và các giới hạn xe cần kiểm tra. |

Các mục Datanla khác hiển thị trên trang chọn vé cũng được đọc lại nhưng chưa nạp vào bộ tính: admission đã gồm/chưa gồm không được ghi rõ ở từng sản phẩm; một số mức/khuyến mại có thể có điều kiện riêng. Đây không phải tuyên bố rằng dịch vụ miễn phí.

| Sản phẩm / mức đang hiển thị | Hạng giá trong trang | Vì sao chưa tự cộng |
|---|---|---|
| Sân chơi lưới · 150.000 ₫ | Người lớn và trẻ em | Trang nói phù hợp trẻ em/người lớn dưới 65 tuổi nhưng không nêu rõ quan hệ với vé tham quan/admission. |
| Canyoning · 1.886.000 ₫ | Người lớn | Dịch vụ 5–6 giờ; điều kiện và khâu khởi hành riêng, nhưng trang không nói rõ mức này bao gồm admission nào. |
| Zipline 1.500 m · 1.000.000 ₫ | Người lớn | Nội dung mô tả có tham quan Thác 3 và xe trượt; trang chưa nêu rõ cấu phần admission trong giá. Không suy inclusion từ mô tả hành trình. |
| Hành trình trên cao · 360.000 ₫; có mức 300.000 ₫ cho học sinh/sinh viên | Người lớn; ưu đãi cần điều kiện | Chương trình khuyến mại không nêu hiệu lực/đủ điều kiện chi tiết trong trang được rà. |
| Pine Kart · 150.000 ₫ | Người lớn và trẻ em | Giá/lượt có hiển thị; quan hệ với vé tham quan chưa được xác nhận trong trang. |
| Video 360° Zipline · 250.000 ₫ theo trang đặt vé | Người lớn | Trang Datanla mô tả dịch vụ quay/in ảnh với mức khác (in 90.000 ₫/tấm); cần xác nhận sản phẩm và đơn vị trước khi tính. |
| “Combo 2 trò chơi · tiết kiệm đến 260K” | Bài ưu đãi cũ hiển thị ngày 02/06/2025 | Không có đủ điều kiện/giá cụ thể và hiệu lực cho ngày đi; không coi là offer hiện hành. |

Trang đặt vé nêu quy tắc giá trẻ em theo chiều cao; thông tin xe trượt lại có yêu cầu tuổi/chiều cao riêng. Không suy số trẻ em từ tổng số khách và không áp dụng một điều kiện trẻ em cho mọi trò chơi. Giá của các gói/khuyến mại khác không được đưa vào bộ tính này khi nội dung bao gồm vé vào cổng chưa rõ hoặc chương trình không có hiệu lực công bố. **Các giá niêm yết này không mang trạng thái xác nhận hiệu lực tại quầy**; kiểm tra lại trước khi mua.

## Giá vé được phép đưa vào dự toán có cấu trúc

| Địa danh / khoản | Mức và đơn vị | Nguồn / kiểm tra | Trạng thái | Dùng trong prototype |
|---|---|---|---|---|
| Bạch Dinh · vé tham quan chuẩn | **30.000 ₫ / người / lượt**, hiệu lực 01/10/2026 | [Nghị quyết 29/2026/NQ-HĐND, Điều 2.2, 3 và 6.1 (PDF)](https://tphcm.cdnchinhphu.vn/document/2026/10/8/292026nq-hdnd-17914300272591444856588.pdf#page=2); dữ liệu `data/vung-tau.js`, `nq_29_2026_hdnd`; đối chiếu 16/12/2026 | `source_checked`; chưa xác nhận tại quầy. Có miễn/giảm cho nhóm đủ điều kiện; phí gửi xe và dịch vụ không gồm. | Hiển thị khi Bạch Dinh có trong lịch. Chỉ được cộng sau khi người dùng bấm **Dùng giá vé chuẩn**; ghi theo đơn giá/người và vẫn sửa được. |

Đây là **mức chuẩn**, chưa cá nhân hoá miễn/giảm. Quầy có thể yêu cầu giấy tờ. Prototype không tự cộng khoản này, phí gửi xe, hoặc dịch vụ.

## Ghi chú giá/giá trang ngoài luồng ticket policy `source_checked`

| Địa danh / khoản ghi nhận | Nguồn hiện có trong catalog | Vì sao chưa dùng làm giá hiện hành | Xử lý |
|---|---|---|---|
| Langbiang · vé cổng 50.000 ₫; jeep khoảng 100.000–150.000 ₫/người | [Hoa Dalat Travel](https://hoadalattravel.vn/dia-diem-du-lich/langbiang-da-lat/) (02/2026), [HoaBinh Tourist](https://hoabinhtourist.com/cam-nang-du-lich/du-lich-langbiang) (05/2026) | Nguồn lữ hành, giá jeep/giờ giữa nguồn khác nhau; chưa được đơn vị quản lý xác nhận. | Chỉ hiện trong ghi chú nguồn có cảnh báo; không nạp vào tổng. Người dùng hỏi giá tại quầy nếu muốn dự trù. |
| Dinh Bảo Đại (Dinh III) · vé người lớn 40.000 ₫, trẻ 20.000 ₫; thuê đồ 20.000 ₫; gửi xe 5.000 ₫ | [Du lịch Việt Nam](https://dulichvietnam.com.vn/dinh-bao-dai-iii-da-lat.html), ghi ngày 13/04/2025 | Giá/giờ từ năm 2025, chưa xác nhận hiện hành. | Không nạp; vé, gửi xe và dịch vụ nhập riêng sau khi kiểm tra. |
| Thác Datanla · vé tham quan Thác 1 80.000/50.000 ₫; xe trượt Thác 1 một chiều 110.000/80.000 ₫, khứ hồi 130.000/90.000 ₫ (cả hai **chưa gồm** vé tham quan); xe trượt Thác 3 khứ hồi 250.000/150.000 ₫ (**đã gồm** vé tham quan) | [Dalattourist — chọn vé](https://dalattourist.com.vn/dat-ve/buoc1) và [Khu du lịch Datanla](https://dalattourist.com.vn/diem-den/khu-du-lich-datanla), đối chiếu trực tiếp 16/12/2026 | Trang hiện niêm yết các mức trên nhưng không nêu ngày hiệu lực/khung áp dụng; hạng trẻ em và yêu cầu hoạt động phải kiểm tra lại. Đây không phải xác nhận giá tại quầy. | Chỉ cộng sau khi người dùng chọn đúng một phương án, nhập số người lớn/trẻ em và xác nhận không tính lại trong chi phí chung. Bộ tính cộng vé Thác 1 + xe Thác 1 đúng một lần; vé xe Thác 3 là gói đã gồm vé tham quan. Không tự nạp chỉ vì Datanla có trong lịch. |
| Thung lũng Tình Yêu · vé người lớn 250.000 ₫, trẻ em 150.000 ₫ | [Hoa Dalat Travel](https://hoadalattravel.vn/dia-diem-du-lich/thung-lung-tinh-yeu-da-lat/), mức ghi nhận 03/2026 | Bài du lịch, chưa xác nhận giá hiện hành; cầu kính, buffet, trò chơi có thể tính riêng. | Không nạp; người dùng kiểm tra tại cổng. |
| Vườn hoa thành phố · vé người lớn 100.000 ₫, trẻ dưới 1,2 m 50.000 ₫ | [Công ty CP Dịch vụ Đô thị Đà Lạt](http://dothidalat.com.vn/activity/thong-bao-thay-doi-gia-ve-vao-cong-tham-quan-vuon-hoa-thanh-pho) | Biểu giá có hiệu lực 10/04/2023, chưa xác nhận giá mới. | Không nạp; hỏi tại quầy. |
| Chợ đêm Đà Lạt · gửi xe máy khoảng 10.000 ₫/lượt | [Lâm Đồng Tours](https://lamdongtours.com/dia-diem-du-lich-da-lat/du-lich-van-hoa/cho-dem-da-lat/), bài 07/2026 | Phí ở điểm gửi xe thay đổi, nguồn thứ cấp, chưa xác nhận tại điểm. | Không nạp; nhập ở **Phí đường & gửi xe** sau khi hỏi giá. |
| Bạch Dinh · gửi xe máy khoảng 10.000 ₫; ô tô 30.000–50.000 ₫ | [Donatourist](https://donatourist.com/bach-dinh-ngoi-biet-thu-trang-le-bieu-tuong-cua-lich-su), bài 02/2026 | Nguồn thứ cấp, không thuộc nghị quyết về vé và chưa xác nhận hiện hành. | Không nạp; phí gửi xe là dòng riêng do người dùng kiểm tra. |
| Hải đăng Vũng Tàu · có phí gửi xe, không nêu mức | [vungtau.travel](https://vungtau.travel/dia-diem-du-lich/hai-dang) (bài 05/2026, theo catalog) | Không có số tiền; một bài khác nêu mức nhưng phần nguồn không mở lại/đối chiếu được. | Không điền số; người dùng tự hỏi và nhập nếu có. |
| Hồ Xuân Hương, Quảng trường Lâm Viên, Ga Đà Lạt, Hồ Tuyền Lâm, Chùa Linh Phước | Ghi chú thực tế tại `data/dalat.js` và các nguồn kèm địa danh | Có ghi miễn phí/biến động dịch vụ hoặc yêu cầu hỏi quầy, nhưng không có bộ giá/điều kiện hiện hành đã đối chiếu đủ cho budget. Tàu, thuyền và dịch vụ riêng có giá/giờ khác nhau. | Không tự ghi 0 ₫. Dịch vụ tuỳ chọn để trống cho tới khi người dùng kiểm tra. |
| Các điểm Vũng Tàu còn lại | Catalog `data/vung-tau.js` | Chưa có dòng vé cấu trúc đạt ngưỡng `source_checked` trong dữ liệu hiện tại. Điều đó không khẳng định điểm miễn phí. | Không tự ghi 0 ₫. |

## Các nhóm chi phí không có giá hiện hành từ catalog

| Nhóm trong ngân sách | Dữ liệu có thể dùng | Cách prototype xử lý |
|---|---|---|
| Đi lại (không gồm nhiên liệu) | Không có báo giá phương tiện theo hành trình | Người dùng nhập tổng cả nhóm hoặc đơn giá/người. |
| Nhiên liệu | Không có route distance, mức tiêu hao hay giá nhiên liệu hiện hành của từng xe | Chỉ tính khi người dùng nhập **quãng đường đường bộ đã kiểm tra trên Google Maps**, mức tiêu hao và giá/L. Không dùng chim bay; kết quả vào dòng Nhiên liệu riêng sau khi bấm. |
| Phí đường & gửi xe | Không có bảng phí/tuyến xác nhận cho hành trình cụ thể | Người dùng nhập nếu biết; không gộp ngầm vào nhiên liệu. |
| Lưu trú | Không có listing, giá phòng, thuế/phụ phí hoặc tình trạng phòng; không gọi booking API | Người dùng nhập tổng hoặc dùng phép nhân **số phòng × số đêm × giá/phòng/đêm** tự kiểm tra. Không có đơn giá mặc định. |
| Vé tham quan / ticket policy | Bạch Dinh là giá duy nhất có `source_checked` và ngày hiệu lực trong catalog hiện tại. Datanla là ngoại lệ estimator riêng ở bảng đầu, dùng giá trang nhưng không có ngày hiệu lực. | Bạch Dinh chỉ được chép sau nút xác nhận. Datanla chỉ cộng sau chọn offer, số người theo hạng và xác nhận không-trùng; không ghi thành ticket policy. |
| Dịch vụ / hoạt động | Ngoài các lựa chọn Datanla được liệt kê trong bảng đầu, jeep, thuyền, cồng chiêng, buffet và dịch vụ riêng chưa có giá đủ điều kiện đưa vào dự toán. | Giá Datanla chỉ qua estimator có caveat; dịch vụ còn lại nhập sau khi hỏi đơn vị vận hành, không dùng giá cũ trong văn bản làm mặc định. |
| Ăn uống, dự phòng, khoản khác | Không có giá/chi tiêu cá nhân trong catalog | Người dùng nhập theo dự tính của mình. Mỗi mục để trống là **chưa biết**, không phải 0. |

Không có dự toán nào trong prototype là giá báo bán. Mọi tổng/bình quân là tổng các khoản đã nhập; khi còn mục trống, ứng dụng đánh dấu tổng là một phần và mức còn lại chỉ là tạm tính.
