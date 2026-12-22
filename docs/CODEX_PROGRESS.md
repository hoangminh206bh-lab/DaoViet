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

---

## Nâng cấp nhánh `aistudio/platform` (mốc nền `ce11ce32e271907969bf83af1f364448a7bce335`)

### Phạm vi hoàn thành
- Bảo toàn nguyên vẹn toàn bộ Đà Lạt (23 địa danh, 15 điểm 3D) và Vũng Tàu (16 địa danh, 7 ghim bản đồ ảnh qua 3 cảnh). Không sửa `main` (`65c595b08240dc8894720e6751d3cefcc73a6a98`), `codex/platform` (`ce11ce32e271907969bf83af1f364448a7bce335`) hay bất kỳ nhánh sao lưu `backup/*` nào.
- Xây dựng hoàn chỉnh hai vùng mới với giao diện vùng riêng (`css/region-themes.css`), trang tổng quan, mẫu chi tiết tái sử dụng `js/vung-tau-detail.js`, thẻ chương trên trang chủ, tích hợp planner, gợi ý cá nhân hóa, yêu thích, hướng dẫn quốc tế và đủ 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`):
  - **Hà Giang — Qua miền đá** (`ha-giang`, 4 nhóm, 6 địa danh): Đèo Mã Pí Lèng, Sông Nho Quế & Hẻm Tu Sản, Cột cờ Lũng Cú, Phố cổ Đồng Văn, Dinh thự họ Vương (Dinh Vua Mèo), Ruộng bậc thang Hoàng Su Phì (Bản Luốc).
  - **Phan Thiết — Miền nắng gió** (`phan-thiet`, 4 nhóm, 6 địa danh): Biển Mũi Né, Bàu Trắng, Đồi cát bay Mũi Né, Suối Tiên Mũi Né, Làng chài Mũi Né, Tháp Chăm Pô Sah Inư.
- Cập nhật địa giới hành chính năm 2025 một cách trung thực trong ghi chú vùng/thông tin thực tế (khu vực Hà Giang thuộc tỉnh Tuyên Quang sau sắp xếp; khu vực Phan Thiết/Mũi Né/Bàu Trắng thuộc tỉnh Lâm Đồng sau sắp xếp), vẫn giữ tên vùng du lịch quen thuộc.
- Tổng quy mô xuất bản: **51 địa danh trên 4 vùng đất**, **60 URL trong `sitemap.xml`** (9 trang chính + 51 trang chi tiết tĩnh).
- Khái quát hóa `js/vung-tau-overview.js`, `js/vung-tau-detail.js`, `js/home-catalog.js`, `js/personalization-core.js`, `js/place-content.js`, `js/international-guide.js`, `prototype-trip-planner/planner.js`, `scripts/build-destinations.cjs` và `scripts/stage-pages.py` để hỗ trợ cả 4 vùng không trùng lặp logic.
- Giữ nguyên bản dịch sửa `(\d+) người` từ Codex tại `js/i18n.js` và bổ sung 22 khóa UI/nhóm/CTA ở `data/i18n-pages.js` cùng toàn bộ bản dịch 5 ngôn ngữ cho 12 địa danh mới trong `data/international-guide.js`.
- **Panorama V6**: Đã rà soát Wikimedia Commons và không tìm thấy ảnh panorama equirectangular tỉ lệ 2:1 hợp lệ cho cả hai bờ Vũng Tàu (`File:Vung Tau mount Nho panorama.jpg` chỉ là ảnh chụp một hướng 5381×1720 từ tượng Chúa trên Núi Nhỏ). Giữ Panorama V6 độc lập theo quy định dự án.

### Nguồn ảnh đã xác minh (14 tệp WebP · 2.788.016 byte)
Toàn bộ ảnh tải từ Wikimedia Commons, kiểm tra thị giác qua bảng xem trước (đã loại 4 ứng viên có dấu đóng/cận cảnh hẹp/lệch chủ đề trước khi chốt), chuyển đổi WebP và lưu SHA-256. Tọa độ của 12 địa danh lấy từ Wikipedia / OpenStreetMap (`source-backed`, không giả lập `accessPoint`).

| Tệp | Kích thước | Byte | Tác giả · Giấy phép | Nguồn Commons | SHA-256 |
| --- | --- | ---: | --- | --- | --- |
| `images/ha-giang/hero.webp` | 1600×1067 | 136.774 | NKSTTSSHNVN · CC BY-SA 4.0 | `File:Mapileng mountains.jpg` | `abd56b9370270633534fee6ff5b526bcd65e539bd92190bce6d42d5a5740a978` |
| `images/ha-giang/deo-ma-pi-leng.webp` | 1400×933 | 61.604 | NKSTTSSHNVN · CC BY-SA 4.0 | `File:Đèo Mã Pí Lèng 2022.jpg` | `623435955bd79e990d1e453d9930b6cced67922f487b88c45fbb8a0858dcc07c` |
| `images/ha-giang/song-nho-que.webp` | 1400×788 | 67.770 | NKSTTSSHNVN · CC BY-SA 4.0 | `File:Hẻm Tu Sản 2-2022.jpg` | `736e94b8b1caa4a1556a06f9b80347c89b68022f3ef6b31fcbbe91d198b74005` |
| `images/ha-giang/cot-co-lung-cu.webp` | 1400×788 | 265.006 | Khoitran1957 · CC BY-SA 4.0 | `File:Toàn cảnh.jpg` | `1b140ab6b52e0d8e043d7e685cf88c948efb31e2faebacf4f284570f6b074399` |
| `images/ha-giang/pho-co-dong-van.webp` | 1400×788 | 362.014 | Khoitran1957 · CC BY-SA 4.0 | `File:Phỗ Cổ.jpg` | `5453f159cfbb1c5dc3ee66fbaf16a6045fc87c4e5f988e4d1fbd73ca6444f3ef` |
| `images/ha-giang/dinh-vua-meo.webp` | 1400×933 | 223.970 | NKSTTSSHNVN · CC BY-SA 4.0 | `File:Dinh vua Mèo, Hà Giang - NKS.jpg` | `bb556e06af7a96fcc9c62935b9a6d21cfff7d19877a5dbb5bd84058a1ac56d9d` |
| `images/ha-giang/hoang-su-phi.webp` | 1400×933 | 209.374 | NKSTTSSHNVN · CC BY-SA 4.0 | `File:Bản Luốc - NKS.jpg` | `458e62ae33c0ee98f815192b612d6ee46ab3ea939c43f49cabd269a3a144e805` |
| `images/phan-thiet/hero.webp` | 1600×1060 | 113.836 | Chris Blackhead · CC BY-SA 3.0 | `File:Mui Ne - White sanddunes.JPG` | `bc9ca45bf4c238f82f729beeceba4898853ec03d648e764612b82a40a3b88dcb` |
| `images/phan-thiet/mui-ne.webp` | 1400×933 | 137.458 | Vyacheslav Argenberg · CC BY 4.0 | `File:Vietnam, Mui Ne, Kiteboarding kite on the beach.jpg` | `05287a405ea9a2d1df89d07d08221e79867b0be696bbe8f059ff6da3791a9f04` |
| `images/phan-thiet/bau-trang.webp` | 1400×788 | 55.444 | Hưng Hồ Bá · CC BY 2.0 | `File:Bàu Trắng (28680306740).jpg` | `4b2f16ff36ba013e4cdbdb85c864bd4d2f3a19835b6d9885cc881b459bbefc78` |
| `images/phan-thiet/doi-cat-bay.webp` | 1400×933 | 96.802 | Vyacheslav Argenberg · CC BY 4.0 | `File:Vietnam, Mui Ne sand dunes.jpg` | `f2d9ead18394e02b2713853831e24d74114ba2365b32d89d2aad703d121f2f11` |
| `images/phan-thiet/suoi-tien-mui-ne.webp` | 1400×933 | 353.590 | Jean-Marie Hullot · CC BY 3.0 | `File:SuốiTiên(Mũi Né)JMHullot.jpg` | `8d97079d6a5e341bea72c822726610e47e2114166b5dc34078d394c7ca9371e8` |
| `images/phan-thiet/lang-chai-mui-ne.webp` | 1400×933 | 397.322 | Vyacheslav Argenberg · CC BY 4.0 | `File:Vietnam, Fishing boats in Mui Ne harbor.jpg` | `3a33f5f40a5c7eb828c2dd74886e1e725eb2b8246c512b1df539f9085fc831de` |
| `images/phan-thiet/thap-po-sah-inu.webp` | 1400×933 | 307.052 | Jean-Marie Hullot · CC BY 3.0 | `File:Po Sha Inu, Vietnam.jpg` | `689fb7e62aaa2036b97b31c2cdce9d131f62731eddc16808ad88eb17bbde02f4` |

### Danh mục mới bổ sung

#### Hà Giang · 6
[Đèo Mã Pí Lèng](../dia-danh/ha-giang/deo-ma-pi-leng.html), [Sông Nho Quế & Hẻm Tu Sản](../dia-danh/ha-giang/song-nho-que.html), [Cột cờ Lũng Cú](../dia-danh/ha-giang/cot-co-lung-cu.html), [Phố cổ Đồng Văn](../dia-danh/ha-giang/pho-co-dong-van.html), [Dinh thự họ Vương](../dia-danh/ha-giang/dinh-vua-meo.html), [Ruộng bậc thang Hoàng Su Phì](../dia-danh/ha-giang/hoang-su-phi.html).

#### Phan Thiết · 6
[Biển Mũi Né](../dia-danh/phan-thiet/mui-ne.html), [Bàu Trắng](../dia-danh/phan-thiet/bau-trang.html), [Đồi cát bay Mũi Né](../dia-danh/phan-thiet/doi-cat-bay.html), [Suối Tiên Mũi Né](../dia-danh/phan-thiet/suoi-tien-mui-ne.html), [Làng chài Mũi Né](../dia-danh/phan-thiet/lang-chai-mui-ne.html), [Tháp Chăm Pô Sah Inư](../dia-danh/phan-thiet/thap-po-sah-inu.html).

### Kiểm thử & giới hạn trung thực
- `node --check` đạt trên toàn bộ 11 tệp JS đã tạo/sửa.
- 22/22 script `check-*` và `test-*` không dùng trình duyệt đều PASS (gồm `test-personalization.cjs` với 315 tổ hợp oracle và `test-release-hotfix.cjs` với 204 lượt kết xuất chi tiết đa ngôn ngữ).
- 22/22 yêu cầu HTTP tới máy chủ tĩnh cục bộ (`http://127.0.0.1:3000/`) trả `200` cho trang chủ, hai vùng mới, mẫu chi tiết, toàn bộ 12 trang chi tiết mới, ảnh hero WebP, planner, trang quốc tế và `sitemap.xml`.
- `python3 scripts/stage-pages.py` PASS: **234 tệp phát hành**, **23.970.129 byte**, **60 URL sitemap**, **2.257 tham chiếu nội bộ**. Path/content SHA-256: `624c1b4f2b2ec8efe956ecda570e7fe45595e06a66c13dd4a9dabdf9472b4b3d`.
- Giới hạn môi trường: Container không có Playwright/Chromium nên chưa thực hiện kiểm thử chụp ảnh trình duyệt, axe-core và đo hiệu năng GPU/WebGL thật trên nhánh này. Các tệp runtime của AI Studio (`package.json`, `server.js`, `metadata.json`, `node_modules/`, `bun.lock`) được giữ untracked, không commit vào nhánh `aistudio/platform`.


---

## Cập nhật — Mở rộng 77 địa danh, sân khấu trang chủ 4 vùng & thế giới 3D sống (2026-12-21 · nhánh `aistudio/platform`)

### Tóm tắt nâng cấp
1. **Trang chủ (`index.html`, `css/region-themes.css`)**: Đặt **Hà Giang** và **Phan Thiết** trực tiếp bên dưới Đà Lạt & Vũng Tàu với cùng hiệu ứng sân khấu chia đôi toàn màn hình (`journey-stage--extended`: màn che, sương/hào quang, đường nối mờ, hiệu ứng mở rộng hover 55:45, nút đôi CTA). Xóa thẻ mini trùng lặp. Tổng số trên hero nâng lên **77 địa danh · 4 vùng đất**.
2. **Mở rộng 26 địa danh mới có ảnh & tọa độ đối chiếu**:
   - **Hà Giang**: 6 → **19 địa danh** · **5 nhóm trải nghiệm** (thêm nhóm *Bản làng và cao nguyên*).
   - **Phan Thiết**: 6 → **19 địa danh** · **5 nhóm trải nghiệm** (thêm nhóm *Núi, đảo và kiến trúc*, mở rộng nhóm *Di sản Chăm* → *Di sản và tâm linh*).
   - Tổng toàn hệ thống: **77 địa danh** (23 Đà Lạt + 16 Vũng Tàu + 19 Hà Giang + 19 Phan Thiết).
   - 3 địa danh chưa có ghim OSM/Wikipedia chính xác (`giang-chu-phin`, `cau-treo-ban-nhung`, `canh-dong-dien-gio-tuy-phong`) được ghi nhận trung thực là tọa độ tham chiếu cấp xã/huyện (`area_reference`).
3. **Thế giới cổng không gian 3D sống mới (`ha-giang-3d.html`, `phan-thiet-3d.html`, `css/living-world.css`, `js/living-world-3d.js`)**:
   - Xây dựng trên `libs/three.min.js` (Three.js r128 UMD) sẵn có trong repo — không thêm CDN ngoài.
   - **Hà Giang**: hẻm vực đá vôi Tu Sản, shader sông Nho Quế xanh ngọc, ruộng bậc thang vàng, 3 lớp biển mây trôi, rừng sa mộc `InstancedMesh`.
   - **Phan Thiết**: đồi cát trắng/vàng & hõm Bàu Trắng, shader sóng Biển Đông, hải đăng Kê Gà với tia đèn xoay, tháp Chăm Pô Sah Inư, turbine gió Tuy Phong xoay, thuyền thúng/tàu cá nhấp nhô, cánh diều lướt ván, hàng dừa nghiêng.
   - Cả hai đều có 19 cổng đá ảnh thật Wikimedia Commons, điều hướng `WASD`/mũi tên/kéo xoay 360°, lọc theo 5 nhóm, 3 chế độ ánh sáng chuyển mượt, âm thanh gió/sóng tùy chọn (Web Audio), bảng điều khiển thu gọn (`H`), chế độ dự phòng không WebGL, đồng bộ yêu thích `regionId:placeId` với `js/favorites.js`.
4. **Đa ngôn ngữ, yêu thích & sitemap**:
   - Mở rộng `js/favorites.js` hỗ trợ đủ 4 vùng (`dalat`, `vung-tau`, `ha-giang`, `phan-thiet`) và sửa API đồng bộ trong `js/living-world-3d.js`.
   - Bổ sung bản dịch 5 ngôn ngữ (`vi`, `en`, `zh-Hans`, `ko`, `ja`) cho đủ 26 địa danh mới trong `data/international-guide.js` và chuỗi giao diện/nhóm/3D mới trong `data/i18n-pages.js`.
   - Sinh lại toàn bộ **77 trang chi tiết tĩnh**, `lap-ke-hoach.html`, `sitemap.xml` (**88 URL**: 11 trang điều hướng + 77 trang chi tiết), `robots.txt`.

### Nguồn ảnh mới đã xác minh (26 tệp WebP · 7.113.252 byte)
| Tệp | Kích thước | Byte | Tác giả · Giấy phép | SHA-256 |
| --- | --- | ---: | --- | --- |
| `images/ha-giang/doc-tham-ma.webp` | 1400×933 | 307922 | NKSTTSSHNVN · CC BY-SA 4.0 | `d2d3ea28f07c257f…` |
| `images/ha-giang/doc-bac-sum.webp` | 1400×933 | 307558 | Sketyl none · CC BY 2.0 | `f694c8e4d895c9ad…` |
| `images/ha-giang/nui-doi-quan-ba.webp` | 1400×933 | 274706 | Sketyl none · CC BY 2.0 | `84de88f5707eadf7…` |
| `images/ha-giang/bai-da-mat-trang.webp` | 1400×933 | 354520 | NKSTTSSHNVN · CC BY-SA 4.0 | `f1d6e03257b85243…` |
| `images/ha-giang/thung-lung-du-gia.webp` | 1400×933 | 291032 | NKSTTSSHNVN · CC BY-SA 4.0 | `da6d44efaa8f8c7f…` |
| `images/ha-giang/giang-chu-phin.webp` | 1400×933 | 265820 | Benjamin Smith · CC BY-SA 4.0 | `938c784fa525368a…` |
| `images/ha-giang/cho-phien-meo-vac.webp` | 1400×933 | 246460 | Benjamin Smith · CC BY-SA 4.0 | `d9b0804afa23835f…` |
| `images/ha-giang/cho-tinh-khau-vai.webp` | 1400×933 | 360174 | Hoangvantoanajc · CC BY-SA 3.0 | `b532993d50dcf44d…` |
| `images/ha-giang/cot-moc-km0-ha-giang.webp` | 1400×933 | 300320 | Vuong Tri Binh · CC BY-SA 4.0 | `04508162d46bbc1c…` |
| `images/ha-giang/cau-treo-ban-nhung.webp` | 1400×933 | 439652 | NKSTTSSHNVN · CC BY-SA 4.0 | `960d3199e4666c2c…` |
| `images/ha-giang/ruong-bac-thang-yen-minh.webp` | 1400×933 | 305154 | BacLuong at Vietnamese Wikipedia · Public domain | `51443982c63b06b5…` |
| `images/ha-giang/thung-lung-pa-vi.webp` | 1400×933 | 317588 | BacLuong · CC BY-SA 4.0 | `fb0b422f148d71c5…` |
| `images/ha-giang/cao-nguyen-sa-phin.webp` | 1400×933 | 390950 | BacLuong at Vietnamese Wikipedia · Public domain | `f83d8125f2b92148…` |
| `images/phan-thiet/bai-da-ong-dia.webp` | 1400×933 | 201486 | Bánhmỳchảo · CC0 | `5d76fe9cf706cc40…` |
| `images/phan-thiet/bai-bien-co-thach.webp` | 1400×933 | 97164 | son do · CC BY 2.0 | `173d65840f881cff…` |
| `images/phan-thiet/thac-ta-pua.webp` | 1400×933 | 464922 | Kinkyoii · CC BY-SA 4.0 | `56ba15ecb533a54b…` |
| `images/phan-thiet/toan-canh-phan-thiet.webp` | 1400×933 | 177482 | Đông Sơn (thảo luận) · CC BY-SA 3.0 | `3b148ff7902c8384…` |
| `images/phan-thiet/canh-dong-dien-gio-tuy-phong.webp` | 1400×933 | 148908 | Linhcandng (thảo luận) · CC BY-SA 3.0 | `34759df035d5949e…` |
| `images/phan-thiet/hai-dang-ke-ga.webp` | 1400×933 | 139238 | Vietnam Photo Tours \| An Bui · CC BY 2.0 | `9db6f9dc6029c2b5…` |
| `images/phan-thiet/dinh-van-thuy-tu.webp` | 1400×933 | 222836 | Photographer: Mosbatho · CC BY 4.0 | `3ebe3ff0af3267fa…` |
| `images/phan-thiet/truong-duc-thanh.webp` | 1400×933 | 233796 | Tazadeperla (thảo luận) · CC BY-SA 3.0 | `447be3345c41857d…` |
| `images/phan-thiet/nui-ta-cu.webp` | 1400×933 | 367090 | ChieuTimViet · CC BY 3.0 | `1877f70fd54dcdaa…` |
| `images/phan-thiet/ga-phan-thiet.webp` | 1400×933 | 219568 | MinhVN123 · CC BY 4.0 | `26de34cc25150e2d…` |
| `images/phan-thiet/nha-tho-phan-thiet.webp` | 1400×933 | 122812 | Maynardnguyen · CC BY-SA 4.0 | `8ac69de89b821437…` |
| `images/phan-thiet/dao-phu-quy.webp` | 1400×933 | 108974 | Thái Nhi at vi.wikipedia · Public domain | `1ffcc0e2d3c02fe2…` |
| `images/phan-thiet/bai-ca-duoc.webp` | 1400×933 | 447120 | Liftold (thảo luận) · CC BY 3.0 | `9730cf07090d4603…` |

### Kiểm thử & giới hạn trung thực
- `node --check` đạt trên `js/favorites.js`, `js/living-world-3d.js`, `data/ha-giang.js`, `data/phan-thiet.js`, `data/international-guide.js`, `data/i18n-pages.js`.
- Toàn bộ script `check-*` và `test-*` không dùng Playwright đều PASS (gồm `check-international-guide.cjs` với 77 địa danh × 4 ngôn ngữ, `test-personalization.cjs` với 315 tổ hợp oracle, `test-release-hotfix.cjs` với 308 lượt kết xuất chi tiết đa ngôn ngữ, `test-favorites-integration.cjs`, `test-home-region-fallback.cjs`).
- Giới hạn môi trường: Các tệp runtime của AI Studio (`package.json`, `server.js`, `metadata.json`, `node_modules/`, `bun.lock`, `.aistudio/`) được giữ untracked, không commit vào `aistudio/platform`.

---

## Cập nhật — Sửa Hà Giang 3D, bố cục đầu trang Hà Giang & Phan Thiết, tuyển chọn 6 điểm truyền tai (2026-12-21 · nhánh `aistudio/platform`)

### Tóm tắt sửa lỗi & nâng cấp
1. **Sửa lỗi Hà Giang 3D không vào được (`js/living-world-3d.js`, `ha-giang-3d.html`, `phan-thiet-3d.html`)**:
   - Sửa lỗi `TypeError: trunks.computeBoundingSphere is not a function` trên `THREE.InstancedMesh` (Three.js r128) khiến cảnh rừng sa mộc của Hà Giang bị dừng khi khởi tạo; thay bằng `frustumCulled = false` và cập nhật `instanceMatrix.needsUpdate` / `instanceColor.needsUpdate`.
   - Tái sử dụng vector hướng nắng (`_sunDir`) trong vòng lặp `tick()`.
2. **Sửa lỗi cắt chữ, mất nút CTA và tràn thanh trên trang `ha-giang.html` & `phan-thiet.html` (`css/region-themes.css`)**:
   - Đồng bộ bố cục hero 2 cột với khoảng đệm đầu trang chuẩn `calc(56px + ...)` để thanh `.vt-crumb-bar` cố định không đè cắt tiêu đề `<h1>Hà Giang</h1>` / `<h1>Phan Thiết</h1>`.
   - Khôi phục đầy đủ kiểu nút `.vt-cta` / `.vt-cta-alt`, căn chỉnh bộ đếm màu vàng đồng, khung ảnh hero bo góc tỉ lệ `1.5`, và giữ nút chọn ngôn ngữ nằm gọn bên phải thanh điều hướng trên mọi độ rộng.
3. **Tuyển chọn 6 nơi truyền tai nhiều nhất & 3 gợi ý theo nhịp đi (`ha-giang.html`, `phan-thiet.html`, `data/i18n-pages.js`)**:
   - Đặt mục **6 nơi ai đến Hà Giang / Phan Thiết cũng ghé** cùng thẻ **Gợi ý theo nhịp đi** ngay dưới hero và phía trên danh sách 19 địa danh lọc theo nhóm.
   - Bổ sung đầy đủ bản dịch 5 ngôn ngữ (`vi`, `en`, `ja`, `ko`, `zh-Hans`) trong `data/i18n-pages.js`.

### Kiểm thử đã xác minh
- `playwright-cli` (Chromium headless): `0` lỗi console/cảnh báo, `overflowX = false` trên desktop (`1440×900`) và mobile (`390×844`), mở và dựng khung hình WebGL thật cho cả `ha-giang-3d.html` và `phan-thiet-3d.html`, kiểm tra chuyển ngữ `?lang=en`.
- Toàn bộ script kiểm tra Node (`check-international-guide.cjs`, `test-favorites-integration.cjs`, `test-home-region-fallback.cjs`, `test-personalization.cjs`, `test-release-hotfix.cjs`) và `python3 scripts/stage-pages.py` PASS (**290 tệp**, **88 URL sitemap**).

---

## Cập nhật — Đợt hoàn thiện tổng thể (2026-12-22 · nhánh `aistudio/platform`)

### Tóm tắt nâng cấp
1. **Không gian 3D gọn nhẹ & dự phòng không WebGL (`css/living-world.css`, `js/living-world-3d.js`, `ha-giang-3d.html`, `phan-thiet-3d.html`)**:
   - Thu gọn bảng thông tin khi bước vào địa danh thành dải đáy gọn nhẹ (`max-width: 760px`), rút ngắn mô tả 2 dòng, thu gọn mặc định mục `Xem thêm thông tin` (`<details id="lw-portal-more">`) và loại bỏ viền trái ở phần điểm khác biệt.
   - Hỗ trợ đầy đủ `?webgl=0` với lưới ảnh dự phòng, nút chọn chuyến đi và ẩn thanh điều hướng WebGL khi không dùng 3D.
2. **Danh sách chọn chuyến đi nhiều điểm dùng chung (`css/trip-queue.css`, `js/trip-queue.js`)**:
   - Lưu riêng dưới khóa `dao-viet.trip-queue.v1` (tách biệt hoàn toàn khỏi `dao-viet.personalization.v1` và `dao-viet.trip-planner.v1`), kèm bộ đếm trên đầu trang, ngăn kéo xem/xoá và thông báo nhanh không che bảng 3D.
   - Tích hợp đồng bộ trên Trang chủ, 4 trang vùng, 77 trang chi tiết, 3D Đà Lạt (giữ đủ 15/23 mốc có tọa độ), 3D Hà Giang/Phan Thiết và Bản đồ ảnh Vũng Tàu.
3. **Lập kế hoạch đa vùng cho đủ 77 địa danh (`prototype-trip-planner/*`, `data/ha-giang.js`, `data/phan-thiet.js`, `lap-ke-hoach.html`)**:
   - Bổ sung tọa độ xác minh và hướng dẫn tham quan cho đủ 77/77 địa danh thuộc cả 4 vùng; khái quát hóa `readRegionalGuidance(regionId, place, sources)` trong `planner.js`.
   - Thêm biểu ngữ nhập điểm từ Danh sách chuyến đi (`queue-import-banner`) hỗ trợ gộp hoặc tạo hành trình mới tách ngày theo từng vùng.
4. **Bố cục, trang liên hệ & 5 ngôn ngữ (`css/region-themes.css`, `css/vung-tau-detail.css`, `ha-giang.html`, `phan-thiet.html`, `js/lienhe.js`, `data/i18n-pages.js`)**:
   - Tinh gọn vùng nổi bật ở Hà Giang & Phan Thiết thành 3 **Điểm đến tiêu biểu**; sửa tràn/cắt chữ ở thanh đầu trang trên di động; cân đối lưới 4 cột ở trang chủ; ẩn triệt để cột phụ rỗng ở trang chi tiết; điền sẵn ngữ cảnh từ URL `?from=&place=&type=` tại `lienhe.html`; cập nhật đủ 5 ngôn ngữ (`vi`, `en`, `ja`, `ko`, `zh-Hans`).

### Kiểm thử đã xác minh sau chỉnh sửa cuối
- `node --test scripts/test-trip-queue-and-planner.cjs`: **3/3 PASS**.
- `check-trip-planner-stage4.cjs`, `test-favorites-integration.cjs`, `test-dalat-tour-credits.cjs`, `test-home-region-fallback.cjs`, `check-page-meta.cjs`, `check-personalization-data.cjs`, `check-image-licenses.cjs`: **PASS**.
- `playwright-cli` (Chromium headless): `0` lỗi console/cảnh báo, `overflowX = false` trên desktop (`1440×900`) và mobile (`390×844`, `320×640`), kiểm tra luồng chọn chuyến đi → nhập vào planner → tạo lịch Hà Giang/Phan Thiết, bảng 3D & toast không chồng lấn, `?webgl=0`, điền sẵn `lienhe.html` và chuyển đủ 5 ngôn ngữ.
