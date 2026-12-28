# Tìm ảnh 4 vùng miền Tây mới, 28/12/2026

**Hạn: 20:00 hôm nay (giờ Việt Nam).** Xong nơi nào đẩy lên nơi đó, không đợi đủ. Claude chỉ đưa lên web nơi có ảnh thật, nên một ảnh đúng cho mỗi nơi quan trọng hơn ba ảnh cho một nơi.

## Codex: Sa Đéc – Đồng Tháp và Cà Mau

| id | Nơi | Cảnh cần | Gợi ý tìm |
|---|---|---|---|
| `lang-hoa-sa-dec` | Làng hoa Sa Đéc (Tân Quy Đông) | giàn hoa, luống cúc nhìn rộng hoặc từ trên cao | Sa Dec flower village, Tân Quy Đông, Tet flowers Sa Dec |
| `nha-co-huynh-thuy-le` | Nhà cổ Huỳnh Thủy Lê, Sa Đéc | trọn mặt tiền hoặc gian chính | Huynh Thuy Le ancient house, Commons category |
| `tram-chim` | Vườn quốc gia Tràm Chim, Tam Nông | đồng sen, súng, tràm, đàn chim | Tram Chim National Park |
| `mui-ca-mau` | Mũi Cà Mau, Đất Mũi | biểu tượng con tàu, cột cờ, mốc tọa độ, bờ biển | Mui Ca Mau, Cape Ca Mau, Dat Mui |
| `rung-u-minh-ha` | Vườn quốc gia U Minh Hạ | kênh giữa rừng tràm, từ trên cao | U Minh Ha National Park |
| `dam-thi-tuong` | Đầm Thị Tường | mặt đầm, chòi canh, hoàng hôn | Thi Tuong lagoon |

Dự phòng nếu bí: Gáo Giồng, chùa Kiến An Cung (Sa Đéc); Hòn Đá Bạc, chợ nổi Cà Mau. Đặt id kiểu `gao-giong`, `kien-an-cung`, `hon-da-bac`, `cho-noi-ca-mau`.

## Antigravity: Hà Tiên và Sóc Trăng – Bạc Liêu

| id | Nơi | Cảnh cần | Gợi ý tìm |
|---|---|---|---|
| `thach-dong` | Thạch Động, Hà Tiên | khối núi đá nhìn từ xa, hoặc miệng động | Thach Dong cave Ha Tien |
| `mui-nai` | Biển Mũi Nai, Hà Tiên | bãi biển nhìn rộng hoặc từ trên cao | Mui Nai beach Ha Tien |
| `quan-dao-ba-lua` | Quần đảo Bà Lụa, Kiên Lương | đảo và biển từ trên cao | Ba Lua archipelago, Hòn Đầm |
| `chua-doi` | Chùa Dơi (Mahatup), Sóc Trăng | trọn chánh điện | Bat Pagoda Soc Trang, Mahatup |
| `nha-cong-tu-bac-lieu` | Nhà Công tử Bạc Liêu | trọn mặt tiền | Cong Tu Bac Lieu house |
| `dien-gio-bac-lieu` | Cánh đồng điện gió Bạc Liêu | hàng trụ gió trên biển | Bac Lieu wind farm |

Dự phòng nếu bí: hòn Phụ Tử, lăng Mạc Cửu, đầm Đông Hồ; chùa Som Rong, chùa Chén Kiểu, vườn chim Bạc Liêu. Đặt id kiểu `hon-phu-tu`, `lang-mac-cuu`, `dam-dong-ho`, `chua-som-rong`, `chua-chen-kieu`, `vuon-chim-bac-lieu`.

## Tiêu chuẩn, giống các đợt trước

- Giấy phép mở: CC0, CC BY, CC BY-SA, phạm vi công cộng, Pexels, Unsplash, hoặc ảnh tĩnh `maxres` của video YouTube ghi Creative Commons và mô tả không hạn chế dùng lại. Không phải xin phép ai.
- Đúng địa danh, có căn cứ trên trang nguồn. Ưu tiên toàn cảnh hoặc từ trên cao, từ 1200 px, chụp từ 2015. Ảnh đẹp mà cũ hơn hoặc nhỏ hơn thì vẫn nộp, ghi rõ.
- Không cận mặt người, không cận cảnh đồ vật, không chữ hay logo giữa ảnh.
- Nếu còn thời gian, tìm thêm một ảnh thứ hai cho mỗi nơi để đặt trong bài.
- Trang nào chặn hoặc bắt xác minh thì dừng, dùng nguồn khác.

## Nộp

- Codex: nhánh mới `anh-mien-tay-codex`, thư mục `docs/handover/anh-mien-tay-codex/`.
- Antigravity: nhánh mới `anh-mien-tay-antigravity`, thư mục `docs/handover/anh-mien-tay-antigravity/`.
- Ảnh đặt tên `<id>-1.jpg`, `<id>-2.jpg`. Kèm `nguon.json` là một mảng, mỗi ảnh một mục: `id`, `file`, `trang`, `tenAnh`, `tacGia`, `giayPhep`, `urlGiayPhep`, `ngayDang`, `ngayChup`, `ghiChu` (ảnh thấy gì, căn cứ nào cho biết đúng nơi).
- Nơi không có thì ghi một dòng vào `khong-tim-thay.md`.
- Chỉ thêm tệp trong thư mục nộp. **Không sửa web, không đẩy lên `main`.**
