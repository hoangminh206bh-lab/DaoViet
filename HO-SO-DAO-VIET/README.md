# HỒ SƠ DỰ ÁN DẠO VIỆT

**Vai trò:** mục lục chính và bản tóm tắt trạng thái dự án.  
**Ngày cập nhật hồ sơ:** 12/12/2026 (UTC, theo ngày phiên làm việc được cung cấp).

**Ngày gốc của Product Direction:** phiên bản 1.0 ghi ngày 15/12/2026; ngày này được giữ nguyên như metadata nguồn, không phải ngày di chuyển hồ sơ. Lưu ý: metadata 15/12 nằm sau ngày cập nhật theo mốc phiên làm việc và cần chủ dự án xác nhận nếu cần hiệu chỉnh lịch sử.

**Trạng thái:** tài liệu tổng hợp; không phải xác nhận triển khai hay nghiệm thu kỹ thuật.

> Hồ sơ này được tổ chức lại từ các báo cáo đã có. Báo cáo chuyên đề được giữ nguyên nội dung/trạng thái; chỉ các đường dẫn nội bộ cần thiết được cập nhật. Báo cáo chưa tồn tại được đánh dấu rõ, không tạo tài liệu giả để lấp cấu trúc.

## Hồ sơ và nhật ký tổ chức

- [Nhật ký di chuyển/tên cũ–mới và các ngoại lệ](DI-CHUYEN.md).
- Số lượng thu gom: **16 báo cáo Đà Lạt** (không tính README/index và bản Markdown xuất bản trùng trong `reports/`); **1 báo cáo Vũng Tàu** (khảo sát kiến trúc). Tài liệu tham chiếu hỗ trợ khác được giữ cùng hồ sơ Đà Lạt.
- Mốc Git khi đối chiếu hồ sơ: branch `arena/6025a152-daoviet`; commit hồ sơ trước đợt đính chính `8fe39e66410d0cbdcb627438f92e3d368b5bc9dd`; parent và `origin/main` tại lần fetch ngày rà soát: `426c684cd5ae6b64d0d8af4c1a7e55353541389f`. Đây là trạng thái fetch thực tế, không phải khẳng định main sẽ không đổi sau đó.

## Dạo Việt là gì

Dạo Việt là dự án khám phá các vùng đất Việt Nam qua địa danh, câu chuyện, hình ảnh và trải nghiệm tương tác. Mục tiêu là giúp người dùng hiểu đặc trưng của nơi mình đến, tìm thông tin hữu ích trước khi tham quan và tiếp tục khám phá các điểm liên quan. Tinh thần cốt lõi: **Đi chậm, nhìn kỹ.**

Cấu trúc sản phẩm được quyết định theo nhu cầu người dùng và tính chất từng vùng đất; Đà Lạt là bản tham chiếu, không phải khuôn mẫu. Chỉ hiển thị dữ liệu có căn cứ; trường chưa xác minh có thể được ẩn.

## Trạng thái theo địa phương

| Trạng thái | Địa phương | Nội dung |
|---|---|---|
| **Đã có — Stable** | Đà Lạt | Bản tham chiếu đầu tiên: homepage, 15 địa danh, 4 nhóm, trang chi tiết, tour 3D và điều hướng. Hiện theo hướng bảo trì, sửa lỗi và tiếp nhận phản hồi; tránh redesign/tính năng mới nếu chưa có nhu cầu xác thực. |
| **Giai đoạn 3 — đã triển khai (lịch sử)** | Vũng Tàu | Giai đoạn 1 đã được chấp nhận; phạm vi là 8 ưu tiên (Bãi Sau, Bãi Trước, Tháp/Quảng trường Tam Thắng, Hải đăng, Nghinh Phong, Tượng Chúa, Bạch Dinh, Đình Thắng Tam) và 2 dự phòng (Thích Ca Phật Đài, Hồ Mây Park). Có mô hình đề xuất, module thử nghiệm 3 POI và validator Node.js; dữ liệu chưa được website nạp. Chờ ChatGPT review, chưa làm UI. |
| **Giai đoạn 4 — đã cập nhật nội dung và xác minh, chờ duyệt** | Vũng Tàu | Rà soát tọa độ (2 điểm đủ điều kiện Maps), giờ/giá có trạng thái đối chiếu, tách thông tin thực tế với gợi ý Dạo Việt. Không đổi ảnh, phân nhóm hay Đà Lạt/homepage. Xem [Giai đoạn 4](03-VUNG-TAU/giai-doan-4-noi-dung-va-xac-minh.md). |
| **Đã thống nhất trong lộ trình, chưa triển khai** | Hà Giang | Địa phương tiếp theo sau khi Vũng Tàu được triển khai/đánh giá. Chưa có khảo sát hoặc báo cáo Hà Giang trong hồ sơ hiện có. |

## Trạng thái quyết định và tính năng

### Đã có theo trạng thái sản phẩm

- Bản Đà Lạt với 15 địa danh và 4 nhóm trải nghiệm.
- Trang chi tiết dùng chung cho địa danh Đà Lạt.
- Hành trình 3D Đà Lạt và điều hướng giữa các phần.
- Quy trình/báo cáo rà soát ảnh, nguồn và giấy phép qua nhiều đợt; một số binary/ảnh vẫn được báo cáo là chưa xác minh. Không hiểu điều này là “mọi ảnh đã được xác minh”.

### Đã thống nhất nhưng chưa triển khai tại các địa phương mới

- Ưu tiên mở Google Maps từ trang chi tiết, thông tin tham quan có cấu trúc và liên kết địa danh liên quan.
- Thử các trường địa chỉ, tọa độ số lat/lng, giờ, giá, thời lượng gợi ý và nguồn xác minh khi dữ liệu phù hợp.
- Chỉ tạo link Maps từ tọa độ đã xác minh; trường thiếu căn cứ có thể không tồn tại/không hiển thị.
- Giai đoạn 2, đợt 1 đã tạo mô hình đề xuất và dữ liệu thử nghiệm 3 POI; chờ ChatGPT kiểm tra trước khi tích hợp hoặc phát triển giao diện.

Các điểm trên là ưu tiên/định hướng, **không phải tính năng đã hoàn thành**.

### Chưa có quyết định

- Phê duyệt mô hình dữ liệu/taxonomy Vũng Tàu đề xuất; file thử nghiệm chưa phải schema dùng chung hoặc dữ liệu phát hành.
- Vũng Tàu có cần tour 3D hay không.
- Dùng link ngoài Google Maps hay bản đồ nhúng/API; khảo sát hiện khuyến nghị bắt đầu tối giản, nhưng lựa chọn triển khai vẫn chờ duyệt.
- Danh sách điểm, nhóm và cách trải nghiệm Hà Giang.
- Thời điểm triển khai bản đồ tổng hợp, lịch trình theo quỹ thời gian và đề xuất điểm kết hợp.

### Chưa triển khai theo định hướng

Tài khoản/đăng nhập, bình luận/đánh giá sao, mạng xã hội nội bộ và chatbot AI du lịch.

## Kiến trúc và công nghệ hiện tại

- Website tĩnh nhiều trang HTML/CSS/JavaScript; README repository hướng dẫn chạy qua static server.
- Theo snapshot mã sạch `426c684`, data Đà Lạt nằm trong `data/dalat.js`, xuất globals `window.DA_LAT_DETAILS` và `window.GROUPS`; nội dung biên tập bổ sung tại `data/dalat-editorial.js`.
- Trang chi tiết dùng `diadanh.html?id=...` và renderer `js/diadanh.js`.
- Tour 3D có 9 section markup ban đầu, bổ sung/cập nhật từ data bằng inline script (`dalat-3d.html:377–420`) và kết hợp Three.js local (`libs/three.min.js`) cùng `js/main.js`; texture mapping phụ thuộc thứ tự stop Đà Lạt.
- Ở commit nguồn sạch `426c684`, chưa có `data/image-attributions.js`. Tên file này từng xuất hiện dưới dạng tệp untracked trong working tree, không phải thành phần đã commit; phần mapping texture của tour vẫn gắn với asset Đà Lạt.
- Có CSS riêng cho homepage, trang danh sách, detail và 3D; font hiện tải từ Google Fonts.
- Chưa thấy Google Maps SDK/link builder hoặc trường tọa độ trong data Đà Lạt được rà soát.

Các chi tiết và căn cứ nằm trong [báo cáo tổng rà soát cũ](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-TongRaSoat-DaoViet.md) và [khảo sát kiến trúc Vũng Tàu](03-VUNG-TAU/khao-sat-kien-truc.md). Báo cáo tổng rà soát cũ ghi rõ trạng thái **giữa chừng/một phần**, không được dùng như audit hoàn tất.

## Cấu trúc hồ sơ

```text
HO-SO-DAO-VIET/
├── README.md
├── 01-DINH-HUONG-CHUNG/
│   └── product-direction.md
├── 02-DA-LAT/
│   ├── README.md
│   ├── 01-TONG-QUAN-VA-KIEN-TRUC/
│   ├── 02-ANH-VA-BAN-QUYEN/
│   └── 03-TRANG-CHI-TIET/
├── 03-VUNG-TAU/
│   ├── README.md
│   └── khao-sat-kien-truc.md
└── 04-KE-HOACH-TUONG-LAI/
    └── README.md
```

## Mục lục các báo cáo

### Định hướng sản phẩm

- [Product Direction v1.0](01-DINH-HUONG-CHUNG/product-direction.md) — bản ghi lại định hướng do chủ dự án cung cấp; trạng thái/lộ trình/ưu tiên, không phải đặc tả schema đã code.

### Đà Lạt — Stable và lịch sử báo cáo

- [README Đà Lạt Stable](02-DA-LAT/README.md) — trạng thái, danh mục và các báo cáo chưa có.
- Tổng quan/kiến trúc:
  - [Báo cáo tiếp nhận dự án](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-TiepNhan-Du-An-DaoViet.md)
  - [Báo cáo tổng rà soát — trạng thái giữa chừng](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-TongRaSoat-DaoViet.md)
  - [Báo cáo tổng kết B3–Việc 3](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-TongKet-B3-VIEC3.md)
  - [Đợt 1/3](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-B3-VIEC3-Dot1.md), [đợt 2/3](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-B3-VIEC3-Dot2.md), [đợt 3/3](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-B3-VIEC3-Dot3.md)
  - [Thay Crazy House bằng Thung lũng Tình Yêu tại LM8](02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/BaoCao-ThayThe-LM8.md)
- Ảnh/bản quyền:
  - [README ảnh và bằng chứng](02-DA-LAT/02-ANH-VA-BAN-QUYEN/README.md)
  - [Bảng nguồn và giấy phép](02-DA-LAT/02-ANH-VA-BAN-QUYEN/Bang-Nguon-Giay-Phep-Anh.md)
  - [Inventory ảnh website](02-DA-LAT/02-ANH-VA-BAN-QUYEN/Inventory-Anh-Website-DaoViet.md)
  - [Hướng dẫn tải ảnh gốc](02-DA-LAT/02-ANH-VA-BAN-QUYEN/HUONG-DAN-TAI-ANH-GOC.md)
  - [Kiểm tra ảnh gốc Đợt B](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Kiem-Tra-Anh-DotB.md) và [xử lý tải ảnh gốc Đợt B](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Tai-Anh-Goc-DotB.md)
  - Các đợt ảnh: [Đợt 3](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Anh-Dot3.md), [Đợt 4](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Anh-Dot4.md), [Đợt 5](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Anh-Dot5.md), [8 ảnh phụ](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Anh-Phu-8-Dia-Danh.md), [tiếp tục ảnh phụ](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Tiep-Tuc-Anh-Phu-8-Dia-Danh.md), [3 ảnh Thung lũng Tình Yêu](02-DA-LAT/02-ANH-VA-BAN-QUYEN/BaoCao-Thung-Lung-Tinh-Yeu-3-Anh.md)
- Chi tiết:
  - [Bổ sung bố cục trang chi tiết](02-DA-LAT/03-TRANG-CHI-TIET/BaoCao-BoSung-Trang-Chi-Tiet.md) — kèm bản Markdown/HTML/PDF và screenshot liên quan trong thư mục `reports/`.

**Chưa có báo cáo độc lập:** `tong-ket-da-lat.md` tổng hợp nghiệm thu toàn bộ trạng thái Stable; `kien-truc-da-lat.md` chuyên biệt về kiến trúc; `cac-van-de-ton-dong.md` dạng issue log hiện hành. Không tạo các tài liệu đó thay cho báo cáo lịch sử hiện có.

### Vũng Tàu

- [README Vũng Tàu](03-VUNG-TAU/README.md)
- [Khảo sát kiến trúc Vũng Tàu](03-VUNG-TAU/khao-sat-kien-truc.md) — có ghi chú đối chiếu snapshot mã nguồn và giới hạn kết luận theo commit.
- [Giai đoạn 1 — nghiên cứu và lựa chọn địa danh](03-VUNG-TAU/01-nghien-cuu-va-lua-chon-dia-danh.md) — phạm vi 8 ưu tiên + 2 dự phòng đã xác nhận, nội dung trải nghiệm, ảnh, phân nhóm và dữ liệu cần xác minh.
- [Giai đoạn 3 — trang tổng quan và chi tiết](03-VUNG-TAU/giai-doan-3-trang-vung-tau.md) — trạng thái tọa độ/Maps đã được thay ở Giai đoạn 4
- [Giai đoạn 4 — nội dung, tọa độ và thông tin thực tế](03-VUNG-TAU/giai-doan-4-noi-dung-va-xac-minh.md)
- [Giai đoạn 2 — mô hình dữ liệu (đợt 1–2)](03-VUNG-TAU/giai-doan-2-dot-1-mo-hinh-du-lieu.md) — schema, nguồn, validator, cách nạp plain script đề xuất và dữ liệu cần xác minh.
- [Module dữ liệu thử nghiệm](../data/vung-tau.js) và [script kiểm tra](../scripts/check-vung-tau-data.js) — đúng 8 POI ưu tiên, chưa được website nạp.

**Chưa có tài liệu độc lập:** `de-xuat-mo-hinh-du-lieu.md` và `ke-hoach-trien-khai.md`; đề xuất hiện nằm trong các mục tương ứng của khảo sát để tránh tạo bản sao.

### Kế hoạch tương lai

- [README kế hoạch tương lai](04-KE-HOACH-TUONG-LAI/README.md)
- Hà Giang và nhóm tính năng mở rộng hiện mới được nêu trong Product Direction; chưa có báo cáo riêng `ha-giang.md` hoặc `tinh-nang-mo-rong.md`.

## Quyết định đã được chủ dự án chốt trong Product Direction

- Đà Lạt là stable/reference; thay đổi phải có lý do, ưu tiên bảo trì và không redesign lớn khi chưa có bằng chứng.
- Vũng Tàu là địa phương thứ hai để kiểm chứng mở rộng; phải khảo sát trước khi code và không bắt buộc sao chép số điểm/nhóm/bố cục.
- Không có dữ liệu thì không hiển thị; dữ kiện chưa chắc không trình bày như thật; nguồn và quyền ảnh phải rõ.
- Người dùng/chủ dự án là người quyết định cuối cùng; đề xuất reviewer không tự động thành task.
- Hà Giang theo sau bước triển khai/đánh giá Vũng Tàu.

Đây là các quyết định định hướng trong tài liệu v1.0. Bất kỳ schema, danh sách điểm, taxonomy hoặc kỹ thuật Maps cụ thể nào vẫn phải được duyệt riêng.

## Phạm vi gói tài liệu

Hồ sơ được giữ dưới dạng tài liệu đọc trực tiếp trong GitHub; không tạo ZIP dung lượng lớn.
