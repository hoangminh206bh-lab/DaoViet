# Dạo Việt: ảnh mở đầu “Từ Sương Đến Biển”

## Nguồn và ghi công

- **Đà Lạt, rừng thông trong sương.** Ảnh: **Nguyên Đoàn / Pexels**. [Trang nguồn](https://www.pexels.com/photo/misty-pine-forest-in-da-l-t-vietnam-31013295/) · [JPEG tải từ nguồn](https://images.pexels.com/photos/31013295/pexels-photo-31013295.jpeg?cs=srgb&dl=pexels-nguyndoanfoto-31013295.jpg&fm=jpg) · [Pexels License](https://www.pexels.com/license/). Nguồn xác nhận Thành phố Đà Lạt, Lâm Đồng và ngày chụp 06/09/2020 (đăng 05/03/2025). Không gán tên rừng cụ thể. Ảnh tải được: 6240 × 4160, 4,570,479 B, SHA-256 `4b488d605726f43ad78f3398bfe6e3f739d37adac4e3c3b1c7971c1af9ffff46`.
- **Vũng Tàu, hoàng hôn trên biển.** Ảnh: **Duy Quang / Pexels**. [Trang nguồn](https://www.pexels.com/photo/sunset-over-the-ocean-in-vung-tau-vietnam-35372427/) · [JPEG tải từ nguồn](https://images.pexels.com/photos/35372427/pexels-photo-35372427.png?cs=srgb&dl=pexels-duy-quang-2158431852-35372427.jpg&fm=jpg) · [Pexels License](https://www.pexels.com/license/). Nguồn xác nhận Vũng Tàu; đăng 25/12/2025, không có ngày chụp công khai. Không gán tên mỏm đá cụ thể. Ảnh tải được: 4592 × 3056, 1,886,617 B, SHA-256 `aab669db2e3731769b0dcce7436927391ee4cbce8ef7e9724ec5d64252fb698a`.

Pexels cho phép dùng trực tuyến và sửa đổi. Vẫn ghi công trên website. Ảnh dùng làm phong cảnh, không phải logo. Không tạo phong cảnh bằng AI, không ghép cảnh, không thêm sương hoặc đổi thời tiết.

## Khung và tích hợp

- `*-desktop.webp` và `*-region.webp`: giữ tỷ lệ gốc ở chiều rộng 1920 và 1280 px; CSS quyết định khung hiển thị. Dùng WebP chất lượng 80, loại metadata trong bản phục vụ web.
- `*-mobile.webp`: đã crop 9:16, 756 × 1344, lấy bề rộng từ ảnh gốc theo hành vi CSS `object-position` 55% (rừng) và 48% (biển), theo phần dư ngang. Khung gốc tương ứng: `2340×4160+2145+0` và `1719×3056+1379+0`. Không tái dùng thiết lập crop ngang trên ảnh dọc nếu làm mất chủ thể.
- `dalat-mist-foreground-*.webp`: lớp alpha từ chính pixel tương ứng của ảnh base, giới hạn ở các thân thông tiền cảnh thực. Nét mask vẽ tay, lọc bằng độ sáng và làm mềm phần đầu/cuối; có alpha biến thiên, không thêm vật thể. Bản mobile lấy cùng vùng crop và có đúng kích thước base mobile. Khi xếp CSS, giữ cùng kích thước, object-fit, object-position và chuyển động với base để tránh lộ hai đường thân cây. Lớp này đặt phía trên chữ lớn nhưng dưới menu, slogan nếu cần và CTA. Tắt lớp nếu làm mất khả năng đọc.
- Rừng desktop + foreground: 389,448 B; rừng mobile + foreground: 189,798 B. Cặp desktop rừng có mask + biển nền: 543,624 B; cặp mobile tương ứng: 286,182 B. Đây là lượng byte tệp ảnh, không phải phép đo tải trang hoặc benchmark thiết bị.

## Kết quả đo thực tế

| Tệp | Kích thước | Byte | SHA-256 |
| --- | --- | ---: | --- |
| `dalat-mist-desktop.webp` | 1920x1280 | 338900 | `0a6f5a769201426698a87ea1ebe331642826884f82207f4672362490e23f73a5` |
| `dalat-mist-foreground-desktop.webp` | 1920x1280 | 50548 | `adaf8290ce99ec527387e76ef666775fc613e06dc2b88f53eca56d4fafc284d5` |
| `dalat-mist-foreground-mobile.webp` | 756x1344 | 32276 | `290376f4ed32106fe4f2cbf9501ae3cd9387056d7154f59d7630edf51b973cf9` |
| `dalat-mist-mobile.webp` | 756x1344 | 157522 | `df165f53c015968239a6110517afdc3e308379268b9a7e2aec743ec83aa9424d` |
| `dalat-mist-region.webp` | 1280x853 | 168280 | `aaad1820ca26fc19c2ed616a04826792a0002543656e4d60e77f9fcf82eda9a3` |
| `vung-tau-sunset-desktop.webp` | 1920x1278 | 154176 | `6a27142ee4637d520783d06aa9b54d524c381edfef0c49803c45fc4b64743ece` |
| `vung-tau-sunset-mobile.webp` | 756x1344 | 96384 | `3fd54d69b3a32934099f17245e81433e5e269468305327ff520b838b7fe187cb` |
| `vung-tau-sunset-region.webp` | 1280x852 | 77102 | `bae072cf40b9afab6561bd43dfec1735ab01f4afbd5943719beb1c5bfa9eaf08` |
