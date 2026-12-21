# Dạo Việt · Bàn giao codex/platform

## Mốc và vòng kiểm tra 1 (trước sửa)
- Nền ổn định gần nhất là `65c595b08240dc8894720e6751d3cefcc73a6a98`, trùng origin/main, backup/pre-codex-20261221 và Pages build (GitHub API, PR #48 đã gộp). Không có PR mở lúc bắt đầu. Issue #39 mở, V6 thử riêng. Proxy từ chối kết nối trực tiếp github.io và baotang.longdinhtea.com (403 CONNECT), chưa kết luận về HTTP 503 tại nguồn.
- Đã chạy toàn bộ scripts/check-*, test-*, qa-* bằng Node 24, Chromium + Playwright, axe-core và stage-pages.py. Kiểm tra dữ liệu, 39 địa danh, 15 điểm 3D, bộ lọc, tour có/không WebGL, 49 ca ghim/khung nhìn, lịch sử, yêu thích, 189 tổ hợp, planner, 46 URL × 5 ngôn ngữ chạy được. 28 phát hiện chuỗi thuộc tiêu đề tài liệu nguồn. Xem lại ảnh đầu trang desktop. Chưa chứng minh vị trí địa lý thực bằng thử nghiệm DOM.

### Lỗi xác minh cần sửa
1. stage-pages.py dừng vì danh sách phát hành cũ. Thiếu 404, manifest và biểu tượng, đếm 15+8 thay vì 23+16. _config.yml chưa loại dữ liệu đầu vào, tệp tạm và ảnh thử.
2. axe báo label-content-name-mismatch ở 390 và 1440 px. Số ghim Vũng Tàu, số chương ven biển và nhãn planner không có trong tên trợ năng. Bộ sinh planner còn sinh dấu nháy thừa ở liên kết về trang chủ.
3. 404 chỉ tiếng Việt, tài nguyên tương đối trỏ sai khi truy cập URL sâu. Planner còn thuật ngữ nội bộ trong chuỗi bản đồ. Kiểm tra thêm các trạng thái sau tương tác.
4. Bộ kiểm tra planner còn báo cáo 35 địa danh dù dữ liệu đã tăng. Cần đối chiếu phạm vi thật.

### Nguồn ảnh
Kiểm tra cấu trúc ghi công và kích thước 39 + 21 ảnh địa danh qua check-image-licenses.cjs, đối chiếu PHOTO-SOURCES.md và Nguon-Anh-Ban-Do-Vung-Tau.md. Không thấy nhãn nguồn “Chưa xác định” trong bộ ảnh địa danh đã kiểm. Chưa xác minh độc lập mọi giấy phép. Ba nơi Chợ Xóm Lưới, Aqua Adventure, Bảo tàng Trà Long Đỉnh chỉ dẫn nguồn. Tám tệp thử có sẵn thiếu hồ sơ quyền, không dùng trên site và không tự xác nhận quyền. Danh sách sau thuộc lịch sử kho, loại khỏi Pages trong bước sửa.

- image-search/ch-x-m-l-i-v-ng-t-u-h-i-s-n-1.webp
- image-search/ch-x-m-l-i-v-ng-t-u-h-i-s-n-2.jpg
- image-search/ch-x-m-l-i-v-ng-t-u-h-i-s-n-3.jpg
- image-search/ch-x-m-l-i-v-ng-t-u-h-i-s-n-4.jpg
- image-search/ch-x-m-l-i-v-ng-t-u-h-i-s-n-5.jpg
- image-search/sun-world-vung-tau-aqua-adventure-water--1.webp
- image-search/sun-world-vung-tau-aqua-adventure-water--2.jpg
- image-search/sun-world-vung-tau-aqua-adventure-water--3.jpg

Đang làm giai đoạn 1. Tiếp theo kiểm tra lại bản đóng gói, đa ngôn ngữ, planner, tour và bản đồ, bố cục, hiệu năng, cổng dữ liệu hai vùng và V6, nghiệm thu toàn site. Không đổi ID, ghim hay nhánh sao lưu.

## Sửa nền
- Khớp danh sách đóng gói với đúng 39 trang, 7 mục điều hướng và tài nguyên nhận diện, loại thư mục thử khỏi bản phát hành. stage-pages.py kiểm 201 tệp và 1.643 tham chiếu. Sửa cảnh báo ảnh để đọc cả manifest và báo chính xác hai lớp sương chưa dùng.
- Sửa liên kết planner mất #vung-dat, kiểm đủ 39 đích thêm điểm, sửa tra cứu nhãn xuống dòng dùng biến ngoài phạm vi. Đã chạy lại kiểm tra tạo lịch, tích hợp, stage3, ảnh và bản đồ di động.
- Đổi nhãn ghim lấy số và tên từ nội dung, giữ tên khi CSS ẩn trên di động. Sửa tên liên kết chương và nút planner. axe kiểm riêng 3 trang ở desktop và ghim ở 390 px hết lỗi tên đã nêu sau khi thêm khoảng trắng giữa số và tên. Sẽ chạy lại toàn bộ axe ở vòng nghiệm thu.
- Tiếp theo xử lý 404 và phần dịch còn thiếu khi mở các mục thu gọn trong planner. Mốc kiểm toán b90cf6d.

## Giai đoạn 6 · điều hướng và bản dịch
- Mốc trước bước này 6894271. Tái hiện và sửa mất history.state khi đổi tiếng, mô tả trang không khôi phục, placeholder liên hệ và bộ tải trước của Chromium gọi sai 4 tài nguyên ở URL 404 sâu. Trang lỗi dùng base của dự án Pages và bộ chọn chung. Không sửa đường gửi thư.
- Dịch thêm nhãn, chú thích 3D, gợi ý trang chủ, điểm tiếp theo ven biển, biểu mẫu và hướng dẫn planner. Đổi câu kỹ thuật thành hướng dẫn kiểm tra lối vào, tuyến đường và giá. Giữ nguyên phép tính.
- qa-language-navigation.cjs kiểm 404 mô phỏng, không mất state/nội dung liên hệ, tính hợp lệ biểu mẫu và đổi tiếng sau tạo lịch, kể cả trở về vi. QA planner-state, coastal, featured, stage-pages, check-page-meta và các kiểm tra planner đạt. Chưa xác nhận toàn bộ nội dung dài trong mục mở rộng (đặc biệt giá Datanla, mẹo và ghi chú nguồn).
- Tiếp theo giai đoạn 4, bảo vệ bản nháp, chuyển ngày, giờ ghé và chia sẻ.

## Giai đoạn 4a · gợi ý
- Mốc trước bước này fe600fd. Khi không nơi nào khớp toàn bộ, trước đây danh sách phẳng có thể hiện cả 39 địa danh. Nay chỉ hiện 6 gợi ý khớp một phần trước, có nút xem thêm, khôi phục thẻ đã mở và thêm thẳng vào lịch từ gợi ý hoặc yêu thích. Bỏ mô tả mã nội bộ. Bảo toàn thứ tự xếp hạng và lý do từng nơi.
- qa-trip-workflow.cjs đã chọn cả 7 sở thích, mở rộng danh sách rồi thêm điểm ở 360 và 1366 px. 189 tổ hợp, kiểm tra lịch sử, thẻ và hồi quy trình duyệt 5 ngôn ngữ đạt.

## Giai đoạn 4b · lịch trình
- Mốc trước bước này 473fa66. Thêm giờ dự kiến theo điểm, chuyển ngày có xác nhận bằng nút, giữ giờ và ghi chú khi tạo lại, lưu, in và xuất. Không đổi khóa lưu v1. Kiểm ngày không tồn tại, chặn mất bản cũ khi đầy, ghi bản nháp còn chờ khi rời trang. Tóm tắt mặc định không kèm ghi chú, mở lại luôn tắt; tệp JSON vẫn có dữ liệu riêng.
- qa-trip-workflow.cjs ở 360/1366 px đã kiểm chuyển ngày, đổi thứ tự, qua tháng, tải lại ngay khi gõ, lưu/mở/xoá, tạo lại, JSON thật, xem trước và mô phỏng navigator.share, dữ liệu v1 và JSON hỏng. Không kiểm bảng chia sẻ thiết bị thật. Các kiểm tra planner hiện có đạt, hai kiểm tra phiên bản cache cập nhật chính xác theo bản JS mới.

## Giai đoạn 3 và hiệu năng 3D
- Mốc trước bước này d4dd2b2. Phát hiện và sửa lọc Vũng Tàu chỉ nhận nhom, ghim sai cảnh trong lúc chờ ảnh hoặc ảnh lỗi, nhóm cũ lấn át URL chỉ định địa danh. Hỗ trợ cả group và nhom. Đà Lạt ẩn lối vào tour khi không có điểm phù hợp, mở tại mốc tìm thấy. Không di chuyển ghim theo phỏng đoán.
- qa-region-filters.cjs đạt ở 320, 768 và 1366 px với lọc rỗng, 2 tham số, lỗi ảnh chủ động, 7 ghim và đối chiếu ảnh panel với dữ liệu. test-photo-map-mobile đạt. qa-dalat-3d-browser đạt 15 điểm, 4 nhóm, 6 kích thước, camera, bàn phím, cảm ứng mô phỏng, giảm chuyển động, có và không WebGL, tắt JS.
- Tour chỉ nạp khung ảnh gần vị trí cuộn, bỏ vẽ khung vô hình và hàm dựng nền cũ. Giới hạn chờ bằng bộ hẹn giờ 600 ms thay vì 12 giây, không chặn thao tác. Chưa đo trên GPU thật.
- Qua xem ảnh chụp phát hiện trang quốc tế ghi 38 trong cả 4 bản dịch. Đã dùng độ dài danh mục, kiểm lại check-international-guide và test-release-hotfix. 404 tránh tải trước sai thư mục khi chạy tại gốc, qa-language-navigation đạt.

## Giai đoạn 7 và 2 · hiển thị
- Mốc trước bước này 5df548c. Xem ảnh chụp 390 và 1366 px trên trang chủ, thẻ gợi ý, hai vùng, bản đồ, 3D, hành trình, planner, liên hệ, 404 và chi tiết. Đã giới hạn độ dời tiêu đề cho desktop, tăng tương phản nền chữ, vùng chạm, thu gọn phần đầu planner di động, làm rõ khung dẫn nguồn ở ba nơi chưa có quyền đăng ảnh.
- Kiểm tra thẻ, ảnh hero, tích hợp planner, featured-i18n và trip-workflow đạt. Mở rộng qa-site-browser thêm 768 và 1280 px, kiểm ID trùng và alt, chụp khi đặt DV_SHOTS. Sắp kiểm tra bản dựng tĩnh sau khi xét nguồn cho hai vùng mới.

## Giai đoạn 5 và Panorama V6 · điều kiện phát hành
- Mốc trước bước này 747203f. Giữ Hà Giang và Phan Thiết ở trạng thái sắp ra mắt, thể hiện dưới gợi ý tuyến trên trang chủ. Chưa có bộ ảnh kèm quyền và thông tin thực địa đủ để xuất bản. Truy cập trực tiếp Vietnam Travel, Commons và Pexels từ môi trường này bị từ chối. Không thêm trang rỗng vào sitemap. Đã đổi cả 5 ngôn ngữ ở 320 px và chạy test-home-region-fallback.cjs.
- Giữ V6 độc lập theo hồ sơ prototype-vung-tau-photo-map/assets/README.md và Issue #39. Ảnh Pexels Bãi Sau 1920 × 1080 chỉ có một bờ và hai neo. Hồ sơ hai tệp hai bờ 4000 × 2000 (hai-bo-bien.webp, panorama-original-4000x2000.jpg) và toan-canh-vt-so-dl.jpg chưa có quyền đăng lại. Không công bố chúng. Kiểm tra tương tác trên ảnh thử không chứng minh vị trí neo trên ảnh đích.
- Đang nghiệm thu toàn site tại /DaoViet/ trên máy chủ tĩnh.

## Vòng 2 · bản dựng eacfff3
- 46 URL × 9 chiều rộng đạt. Đã xem bảng ảnh 390 và 1366 px trên mọi URL cùng các trạng thái riêng. axe-core 4.14.1 không thấy lỗi critical/serious trên 48 trang × 2 kích thước và trạng thái đã chọn điểm 3D. V6 được kiểm riêng ngoài bản phát hành.
- Trong lúc chạy song song, kiểm tra i18n dừng ở 225/230 do tải trang 3D quá 30 giây. Kiểm tra giảm chuyển động so sánh ảnh khi khung nạp sau vẫn có thể đang tải. Đã chặn vẽ lại khi cảnh đứng yên, đánh dấu khung thực sự vẽ xong và yêu cầu đúng mốc 11 trước khi so sánh từng điểm ảnh như cũ. Chạy lại qa-dalat-3d-browser đạt. Tách lượt i18n ở vòng 3.
- Kiểm tra riêng dữ liệu đầu vào bằng validate-place-package.cjs với gói mẫu đạt. Khi thử xuất ngược toàn danh mục cũ, chuẩn nhập mới báo 18 lỗi. Thiếu hai dòng thông tin nhanh ở langbiang, ga, thunglungtinhyeu, vuonhoa, domainemarie, chodem, bai-sau, thap-quang-truong-tam-thang, hai-dang-vung-tau, mui-nghinh-phong, tuong-chua-kito-vua. Có đoạn dưới 120 ký tự ở xuanhuong, vuonhoa, chodem. Ba nơi dẫn nguồn không có ảnh đóng gói, Long Đỉnh còn thiếu tọa độ. Hai cảnh báo tọa độ ở cap-treo-da-lat và xom-chai-long-son. Giữ tiêu chí nhập mới, không thêm thông tin vô căn cứ để đạt chuẩn này. Không dùng gói xuất ngược để ghi đè danh mục.
- Cần bổ sung bản dịch mẹo xem điểm khi mở lịch và giá vé, sau đó kiểm tra toàn bộ lần cuối.

## Kiểm tra bổ sung giai đoạn 6
- Mốc trước bước này 8716e8b. Đã tái sử dụng bản dịch trong data/place-content.js cho hướng dẫn khi mở lịch bằng ngôn ngữ khác, tách nội dung nguồn khỏi nhãn, dịch 38 gợi ý thời điểm của 39 nơi cùng nhãn giá Datanla, giữ riêng chữ do người dùng gõ khi in. Ngày lịch dùng ngôn ngữ đang chọn.
- Đã khôi phục phiên, kiểm tra lại main, diff và nhật ký. Sửa bộ kiểm thử dùng đúng id itinerary-date-label. qa-language-navigation, qa-trip-workflow, qa-planner-state-i18n và check-trip-planner-integration đạt. Đã kiểm tra quay về tiếng Việt, giữ giờ, ghi chú trùng từ trong từ điển, ngày và nội dung in. Chưa xác nhận thủ công mọi biến thể thông báo động, chi phí và tài liệu nguồn.

## Đóng gói nghiệm thu
- Mốc trước bước này 2d68220. Đổi tham số bộ nhớ đệm cho CSS, JS và từ điển đã thay đổi, sinh lại từ mẫu bằng build-destinations.cjs. Bộ chụp chờ lớp mở đầu 3D thật sự ẩn. Đã kiểm tra lại metadata, tích hợp, dữ liệu dự phòng, hotfix và hero. stage-pages.py đóng gói 201 tệp, 46 URL và 1.641 tham chiếu. Tiếp theo vòng 3 tại /DaoViet/.

## Sửa có mục tiêu sau khi kiểm tra không có JavaScript
- Mốc trước bước này dc01a1c. Đã tái hiện danh sách trống và nhãn tải vô hạn trên trang vùng. Bộ sinh tạo sẵn 23 và 16 liên kết đúng thứ tự. Chỉ hiển thị bộ lọc khi thay được danh sách tĩnh, giữ nội dung chi tiết có sẵn nếu tệp dữ liệu lỗi. Dùng URLSearchParams để URL có ký tự mã hóa lỗi không làm dừng trang. Không thay đổi ID hay nguồn dữ liệu.
- Trên bản đóng gói có sửa, qa-region-filters kiểm lại luồng bình thường, tắt JS và chặn riêng từng tệp dữ liệu. Đã kiểm thêm 9 chiều rộng và 5 ngôn ngữ trên cả hai trang vùng, Hồ Xuân Hương, Bãi Sau, thử mã hóa URL sai. Đã chạy lại qa-detail-i18n-browser, qa-dot12-new-places-browser và các kiểm tra dữ liệu, sinh lại lần hai không đổi kết quả. Sửa thông báo kiểm tra dữ liệu từng in cứng 14 dù đã kiểm đủ 16.
- qa-language-navigation mô phỏng EmailJS trả 503 rồi 200. Giữ nội dung sau lỗi và khi đổi ngôn ngữ, xóa sau khi thành công. Không gửi thư ra ngoài. Bản dựng có 201 tệp và 1.680 tham chiếu nội bộ. Đang kết thúc vòng 3 và kiểm tra lại từng lỗi riêng.

## Nghiệm thu và bàn giao

Commit ứng dụng ổn định gần nhất là `eb89ffdada66e075dd2408de9c52c351ab8bd727` trên `codex/platform`. Mốc để so sánh hoặc quay lại là `65c595b08240dc8894720e6751d3cefcc73a6a98` trên `main`, cũng là đầu nhánh `backup/pre-codex-20261221`. Không thay đổi cấu hình Pages. Khi tiếp tục hãy xem `git status -sb`, `git log --oneline` và kiểm tra lại `origin/main`.

### Cách chạy

Từ thư mục gốc của checkout, dùng một thư mục đích mới bên ngoài dự án.

```sh
python3 scripts/stage-pages.py ../preview/DaoViet
python3 -m http.server 4191 --bind 127.0.0.1 --directory ../preview
```

Mở `http://127.0.0.1:4191/DaoViet/`. Bản thử bàn giao chứa 201 tệp, 20.922.616 byte trước nén, 46 URL sitemap và 1.680 tham chiếu nội bộ. SHA-256 theo đường dẫn và nội dung từ stage-pages.py là `d279283f9d6fdd366f037aa153e6967067b3aca492f4053726f23a072d3e37aa`.

### Phạm vi vòng 3

- Node 24.22.3, Playwright 1.62.1, Chromium 156 trên Linux. Kiểm cú pháp tệp JS/CJS trong git bằng node --check. Các script check-*, test-* và qa-* chạy với CHROME_BIN và DV_BASE_URL. Riêng qa-panorama-v6-browser chạy trên bản nguồn vì thư mục thử không thuộc bản dựng. Giữ chặn dịch vụ ngoài trong thử nghiệm. Không gửi yêu cầu tới nhà cung cấp để đặt dịch vụ.
- Trên dc01a1c, qa-i18n-sitemap kiểm 46 × 5 lượt, không lỗi tải. 28 lần phát hiện ứng với 7 nhãn trích tiêu đề nguồn ở Langbiang, Vườn hoa thành phố, Bảo tàng Trà Long Đỉnh và Aqua Adventure. Giữ tiêu đề gốc để tra cứu. axe kiểm 48 trang ở 390 và 1440 px cùng một trạng thái trong tour, không thấy vi phạm mức critical hoặc serious trong tập quy tắc đã chạy.
- Bộ kiểm tra trang vùng mở rộng tái hiện lỗi khi tắt JavaScript trên bản dựng cũ. Đã kiểm lại riêng trên eb89ffd như ghi ở trên. Từ trang chủ, mở lần lượt Đà Lạt ở 390 và Vũng Tàu ở 1366 px, vào chi tiết, lưu yêu thích, tải lại, quay về, thêm từ yêu thích vào lịch, bỏ yêu thích và kiểm lại trang chi tiết đều đạt.
- qa-site-browser đã duyệt 46 URL ở 320, 360, 390, 430, 768, 1280, 1366, 1440 và 1920 px. Không phát hiện tràn ngang, ảnh thiếu thuộc tính alt, ID DOM trùng, lỗi JS hoặc HTTP nội bộ trong lượt kiểm này. Xem lại ảnh chụp 390 và 1366 px, gồm cả các màn hình riêng của bản sửa sau đó. Ảnh chỉ dùng để nghiệm thu, không nằm trong tài nguyên xuất bản.
- Ba vòng toàn site gồm mốc ban đầu, bản eacfff3 và bản dc01a1c. Bản sửa eb89ffd dùng kiểm tra có mục tiêu. Lượt đa ngôn ngữ chạy riêng thành công. Hai mục cần đối chiếu lại trong vòng 3 là danh sách tĩnh trên bản cũ đã nêu và điều hướng tour 3D ở 1920 px khi chạy đồng thời nhiều trình duyệt.

- Ca 3D chọn điểm thứ 5 ở 1920 px vượt 8 giây khi chạy song song. Chạy lại riêng trên eb89ffd với cùng giới hạn đạt cả 6 kích thước, WebGL qua SwiftShader, thiếu WebGL, tắt JS, phím điều hướng, vuốt mô phỏng và 4 nhóm. Chưa xác định hiệu năng trên GPU thật.
- Đã chạy đủ 40 script check, test và qa. Hai trường hợp trên đạt khi kiểm riêng bản đã sửa. Đã kiểm lại cú pháp 89 tệp JS/CJS, đối chiếu bản ZIP với 201 tệp phát hành và git diff --check. Trong phạm vi các lượt kiểm tra lại này chưa phát hiện thêm lỗi làm gián đoạn các luồng đã thử.

### Tải đầu tour Đà Lạt

So sánh bản nền với eb89ffd ở hai cửa sổ Chromium mới, giảm chuyển động, WebGL phần mềm, chặn mạng ngoài, trước khi cuộn. Lấy tổng encodedBodySize của các tài nguyên phụ nội bộ sau 1,5 giây kể từ khi lớp tải báo xong. Mỗi cấu hình đo một lượt trên máy chủ tĩnh. Đây là dung lượng, không phải thời gian tải hay điểm Lighthouse.

| Khung nhìn | Byte trước | Byte sau | Ảnh WebP trước và sau |
| --- | ---: | ---: | ---: |
| 1366 × 768 | 8.793.285 | 3.534.922 | 32 → 6 |
| 390 × 844 | 5.922.223 | 2.823.616 | 18 → 4 |

### Phần còn lại và hoàn tác

- Không có quyền xuất bản đã xác minh đối với ảnh hai bờ trong hồ sơ V6. Không tích hợp thay bản đồ ba cảnh. Cần tiếp tục xác minh tài liệu và ảnh để phát hành Hà Giang, Phan Thiết. Cần bổ sung các trường thiếu của hồ sơ cũ nêu trên khi có nguồn. Chưa kiểm từng giấy phép với bên nắm quyền hay trực tiếp đo tọa độ tại chỗ.
- Chưa thử trên điện thoại thật, GPU phần cứng, Safari hoặc Firefox, bảng chia sẻ của thiết bị, email thật hay bản đồ đường đi trực tuyến. Proxy từ chối kết nối trực tiếp GitHub Pages và nguồn Long Đỉnh. Không có kết luận về mã 503 từ trang gốc. Mô phỏng 503 ở biểu mẫu liên hệ là một ca thử riêng.
- Chưa gộp vào main. Có thể đóng PR mà không ảnh hưởng website đang chạy. Muốn bỏ riêng một thay đổi, dùng git revert trên nhánh phát triển hoặc nhánh sửa tiếp, theo thứ tự mới đến cũ nếu các thay đổi phụ thuộc nhau. Sau đó kiểm tra lại và đề nghị nghiệm thu. Không đặt lại lịch sử hay ghi lên nhánh sao lưu.

## Danh mục xuất bản

### Đà Lạt · 23

[Hồ Xuân Hương](../dia-danh/dalat/xuanhuong.html), [Quảng trường Lâm Viên](../dia-danh/dalat/lamvien.html), [Núi Langbiang](../dia-danh/dalat/langbiang.html), [Đồi chè Cầu Đất](../dia-danh/dalat/caudat.html), [Ga Đà Lạt](../dia-danh/dalat/ga.html), [Dinh Bảo Đại (Dinh III)](../dia-danh/dalat/dinh.html), [Thác Datanla](../dia-danh/dalat/datanla.html), [Thung lũng Tình Yêu](../dia-danh/dalat/thunglungtinhyeu.html), [Thiền viện Trúc Lâm](../dia-danh/dalat/truclam.html), [Hồ Tuyền Lâm](../dia-danh/dalat/tuyenlam.html), [Vườn hoa thành phố Đà Lạt](../dia-danh/dalat/vuonhoa.html), [Nhà thờ Chính tòa Đà Lạt](../dia-danh/dalat/nhathotho.html), [Chùa Linh Phước](../dia-danh/dalat/linhphuoc.html), [Nhà thờ Domaine de Marie](../dia-danh/dalat/domainemarie.html), [Chợ đêm Đà Lạt](../dia-danh/dalat/chodem.html), [Bảo tàng Lâm Đồng](../dia-danh/dalat/bao-tang-lam-dong.html), [Đồi Robin và Cáp treo Đà Lạt](../dia-danh/dalat/cap-treo-da-lat.html), [Thác Prenn](../dia-danh/dalat/thac-prenn.html), [Thung lũng Vàng](../dia-danh/dalat/thung-lung-vang.html), [Hồ Than Thở](../dia-danh/dalat/ho-than-tho.html), [Chùa Linh Sơn](../dia-danh/dalat/chua-linh-son.html), [Cà phê Tùng](../dia-danh/dalat/ca-phe-tung.html), [Bảo tàng Trà Long Đỉnh](../dia-danh/dalat/bao-tang-tra-long-dinh.html).

### Vũng Tàu · 16

[Bãi Sau](../dia-danh/vung-tau/bai-sau.html), [Tháp và Quảng trường Tam Thắng](../dia-danh/vung-tau/thap-quang-truong-tam-thang.html), [Bạch Dinh](../dia-danh/vung-tau/bach-dinh.html), [Bãi Trước](../dia-danh/vung-tau/bai-truoc.html), [Hải đăng Vũng Tàu](../dia-danh/vung-tau/hai-dang-vung-tau.html), [Mũi Nghinh Phong](../dia-danh/vung-tau/mui-nghinh-phong.html), [Tượng Chúa Kitô Vua](../dia-danh/vung-tau/tuong-chua-kito-vua.html), [Đình thần Thắng Tam](../dia-danh/vung-tau/dinh-than-thang-tam.html), [Nhà Lớn Long Sơn (Đền Ông Trần)](../dia-danh/vung-tau/nha-lon-long-son.html), [Hồ Mây Park](../dia-danh/vung-tau/ho-may-park.html), [Thích Ca Phật Đài](../dia-danh/vung-tau/thich-ca-phat-dai.html), [Bảo tàng Bà Rịa – Vũng Tàu](../dia-danh/vung-tau/bao-tang-ba-ria-vung-tau.html), [Xóm chài Long Sơn](../dia-danh/vung-tau/xom-chai-long-son.html), [Hòn Bà](../dia-danh/vung-tau/hon-ba.html), [Chợ Xóm Lưới](../dia-danh/vung-tau/cho-xom-luoi.html), [Sun World Vũng Tàu Aqua Adventure](../dia-danh/vung-tau/aqua-adventure.html).
