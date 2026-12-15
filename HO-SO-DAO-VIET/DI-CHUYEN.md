# Nhật ký di chuyển hồ sơ

Ngày tổ chức hồ sơ ban đầu: 12/12/2026 UTC. Ngày rà soát/đính chính hiện tại: 12/12/2026 UTC theo ngày phiên làm việc được cung cấp. Đây là ngày tổ chức, không thay đổi ngày gốc ghi trong báo cáo lịch sử. Product Direction v1.0 mang ngày nguồn 15/12/2026; metadata nguồn được giữ nguyên và đánh dấu lệch thời gian cần chủ dự án xác nhận, không coi đó là ngày di chuyển. Các báo cáo lịch sử giữ nguyên nội dung ngoài các đính chính dẫn chiếu của khảo sát Vũng Tàu. Link tương đối đã được kiểm tra.

| Đường dẫn cũ | Đường dẫn mới | Ghi chú |
|---|---|---|
| `docs/handover/BaoCao-B3-VIEC3-Dot*.md`, `BaoCao-ThayThe-LM8.md`, `BaoCao-TiepNhan-Du-An-DaoViet.md`, `BaoCao-TongKet-B3-VIEC3.md`, `BaoCao-TongRaSoat-DaoViet.md` | `HO-SO-DAO-VIET/02-DA-LAT/01-TONG-QUAN-VA-KIEN-TRUC/` | 7 báo cáo, tên và nội dung giữ nguyên. |
| `docs/handover/Bang-Nguon-Giay-Phep-Anh.md`, `BaoCao-*Anh*.md`, `BaoCao-Thung-Lung-Tinh-Yeu-3-Anh.md`, `Inventory-Anh-Website-DaoViet.md`, `HUONG-DAN-TAI-ANH-GOC.md`, `anh-de-duyet/` và `ContactSheet-34-Anh-HienHuu.png` | `HO-SO-DAO-VIET/02-DA-LAT/02-ANH-VA-BAN-QUYEN/` | Báo cáo, nguồn, ảnh preview, candidates và originals được giữ; không xác nhận quyền ảnh chỉ từ việc di chuyển. |
| `docs/handover/BaoCao-BoSung-Trang-Chi-Tiet.md`, `docs/handover/reports/` | `HO-SO-DAO-VIET/02-DA-LAT/03-TRANG-CHI-TIET/` | Markdown, HTML, PDF, ảnh và screenshots cùng báo cáo được chuyển, giữ cấu trúc tương đối. |
| `docs/handover/KhaoSat-KienTruc-VungTau.md` | `HO-SO-DAO-VIET/03-VUNG-TAU/khao-sat-kien-truc.md` | Báo cáo khảo sát; không phải báo cáo triển khai. |
| Chưa có nguồn độc lập | `01-DINH-HUONG-CHUNG/product-direction.md`; README `04-KE-HOACH-TUONG-LAI/` | Tổng hợp định hướng đã được chủ dự án cung cấp trong phiên làm việc; không giả lập báo cáo khảo sát/triển khai. |
| `docs/handover/kiem-tra-anh-goc.py` | Bản sao tại `HO-SO-DAO-VIET/02-DA-LAT/02-ANH-VA-BAN-QUYEN/tools/kiem-tra-anh-goc.py`; bản gốc vẫn ở đường dẫn cũ | Tại commit `8fe39e6`, script chưa được track và không tồn tại trên GitHub. Trong working tree hiện tại, script còn tồn tại dưới dạng untracked; đã sao chép an toàn để bản sao được theo dõi trên GitHub, không xóa/ghi đè bản gốc. |

`docs/handover/hy` vẫn được giữ nguyên, chưa phân loại và không đưa vào hồ sơ. README mục lục chính: `HO-SO-DAO-VIET/README.md`. Hồ sơ được giữ ở dạng thư mục đọc trực tiếp, không tạo ZIP.

## Mốc Git dùng để truy nguyên

- Branch: `arena/6025a152-daoviet`.
- Commit hồ sơ được rà soát: `8fe39e66410d0cbdcb627438f92e3d368b5bc9dd`.
- Parent của commit trên: `426c684cd5ae6b64d0d8af4c1a7e55353541389f`.
- `origin/main` tại lần fetch rà soát: `426c684cd5ae6b64d0d8af4c1a7e55353541389f`. Đây là SHA hiện tại tại thời điểm fetch; `0526b321...` chỉ là mốc lịch sử trong báo cáo tiếp nhận ngày 12/12/2026, không phải SHA main được fetch lần này.
