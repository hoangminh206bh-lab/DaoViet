# Đà Lạt 3D – Xứ sở sương mù

Website giới thiệu Đà Lạt với **trang chủ** và **trang tour 3D bay xuyên sương mù**.
Toàn bộ chạy offline bằng VS Code / trình duyệt, không cần cài đặt gì thêm.

- **Thiết kế & thực hiện:** Hoàng Văn Minh
- **Nguồn ảnh:** https://01a21059-f2cf-7950-ba8c-0959b0008934.arena.site/images
  (18 ảnh Đà Lạt thật, mỗi địa danh 2 ảnh, đã tải sẵn về thư mục `images/`)

## Cấu trúc dự án

```
da-lat-website/
├── index.html          ← TRANG CHỦ: giới thiệu Đà Lạt + 9 địa danh
├── dalat-3d.html       ← TRANG TOUR 3D: camera bay qua từng địa danh
├── css/
│   ├── home.css        ← style trang chủ
│   └── style.css       ← style trang tour 3D
├── js/
│   ├── home.js         ← hiệu ứng hiện dần thẻ trên trang chủ
│   └── main.js         ← camera bay 3D (Three.js)
├── libs/
│   └── three.min.js    ← thư viện Three.js r128 (bản local, chạy offline)
├── images/             ← 18 ảnh Đà Lạt thật (2 ảnh / địa danh)
└── README.md
```

## Cách chạy

**Cách 1 – nhanh nhất:** mở thư mục `da-lat-website` bằng VS Code, mở file `index.html`,
chuột phải → **Open with Live Server** (cần extension Live Server).

**Cách 2 – bằng Terminal / Command Prompt:**

```bash
cd da-lat-website
python3 -m http.server 8000
```

Sau đó mở trình duyệt: <http://localhost:8000>

> Nên chạy qua server (cách 1 hoặc 2) để ảnh và texture 3D tải đúng.
> Nếu chỉ double-click `index.html`, một số trình duyệt sẽ chặn texture vì lý do bảo mật.

## Hai trang trong website

### 1. Trang chủ — `index.html`
- Hero giới thiệu Đà Lạt, nút **“✈️ Bắt đầu chuyến bay 3D”**.
- Mục tính năng: tour 3D, 9 địa danh, ảnh thật, cẩm nang du lịch.
- Lưới **9 thẻ địa danh** có ảnh thật. Bấm vào thẻ nào thì nhảy thẳng tới
  đúng khung cảnh 3D của địa danh đó (`dalat-3d.html#lm-1` … `#lm-9`).

### 2. Trang tour 3D — `dalat-3d.html`
- **Mở đầu:** giới thiệu trang web và những gì trang web làm được.
- **9 địa danh**, mỗi địa danh gồm: 2 ảnh thật + bảng số liệu + mô tả chi tiết.
- **Phần 3D:** camera bay xuyên sương mù giữa rừng thông và núi xa,
  mỗi khung cảnh là khung ảnh 3D của địa danh đang giới thiệu.
- **Cẩm nang du lịch** ở cuối trang.
- Nút **“← Trang chủ”** luôn hiện ở góc dưới bên phải để quay lại.

## Cảm giác bay (camera)

Camera hoạt động theo **từng chặng bay**, không trượt đều:

1. **Cất cánh** – khi cuộn sang khung cảnh mới, camera nhấc lên theo vòng cung.
2. **Bay xuyên sương** – 48 đám sương trôi lơ lửng nằm ngay hành lang bay, camera lao qua.
3. **Nghiêng khi rẽ** – camera bank nhẹ theo hướng rẽ sang trái/phải.
4. **Giãn góc nhìn** – FOV nới từ 55° lên ~71° lúc bay nhanh rồi thu lại, tạo cảm giác tốc độ.
5. **Đáp xuống & lơ lửng** – dừng lại thì camera lắc lư rất nhẹ và xoay chậm để ngắm cảnh.
6. **Mở trang bằng cú cất cánh** – lần đầu vào trang, camera lao từ xa xuyên sương về điểm đầu.
7. **Mỗi địa danh = một màn hình** – cuộn một nhịp là bay đúng một chặng, không bị lửng giữa chừng.

## Điều khiển

| Thao tác | Tác dụng |
| --- | --- |
| Cuộn chuột / trackpad | Bay tới khung cảnh tiếp theo hoặc trước đó |
| `↓` `↑` `PageUp` `PageDown` `Space` | Chuyển từng địa danh |
| `Home` | Bay về điểm xuất phát |
| Vuốt nhanh trên điện thoại | Chuyển địa danh |
| Chấm tròn bên phải | Nhảy tới địa danh bất kỳ |
| Nút “← Trang chủ” (góc dưới phải) | Về trang chủ |

## 9 địa danh

1. Hồ Xuân Hương
2. Quảng trường Lâm Viên
3. Núi Langbiang
4. Đồi chè Cầu Đất
5. Ga Đà Lạt
6. Dinh Bảo Đại
7. Thác Datanla
8. Crazy House
9. Thiền viện Trúc Lâm

## Ghi chú kỹ thuật

- Ba.js r128 phiên bản local (`libs/three.min.js`) → không cần internet khi chạy.
- Ảnh Đà Lạt thật nằm trong `images/`, mỗi địa danh 2 ảnh: `ten.jpg` và `ten-2.jpg`.
  Toàn bộ ảnh tải từ https://01a21059-f2cf-7950-ba8c-0959b0008934.arena.site/images
- **Tối ưu cho điện thoại:** tự nhận diện màn hình nhỏ để giảm số cây/sương/sao,
  dùng vật liệu nhẹ (Lambert), bỏ hiệu ứng blur nền của thẻ và giới hạn vẽ 3D ~30 khung/giây
  → cuộn mượt hơn nhiều trên máy yếu.
- **Đồng bộ camera – nội dung:** camera chỉ bay sang cảnh mới khi thẻ nội dung của địa danh
  hiện tại đã đi qua tâm màn hình, nên ảnh minh hoạ cuối thẻ không bị cảnh 3D "vượt mặt".
- Muốn thêm địa danh mới: thêm 2 ảnh vào `images/`, thêm một `<section class="landmark" id="lm-10">`
  trong `dalat-3d.html`, thêm dòng vào mảng `LANDMARKS` và `dotTitles` trong `js/main.js`,
  thêm một thẻ vào `index.html`.
