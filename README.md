# Dạo Việt — Đi chậm, nhìn kỹ từng vùng đất

Website giới thiệu các vùng đất Việt Nam theo dạng **hành trình 3D**.
Hiện chỉ **Đà Lạt** đang mở; Vũng Tàu và Hà Giang hiển thị "Sắp ra mắt".

- **Thiết kế & thực hiện:** Hoàng Văn Minh
- **Cấu trúc:** 3 trang HTML tĩnh + CSS/JS thuần, không cần build.
- **Ảnh:** ảnh thật, mỗi ảnh đều ghi công nguồn ở chân trang (Wikimedia Commons, Pexels).

## Cấu trúc dự án

```
da-lat-website/
├── index.html          ← TRANG CHỦ Dạo Việt: hero + giới thiệu + thẻ điểm đến
├── dalat.html          ← TRANG ĐÀ LẠT: hero, "Trang web này có gì?", 9 địa danh
├── dalat-3d.html       ← TOUR 3D: camera bay qua từng khung ảnh địa danh
├── css/
│   ├── brand.css       ← style trang chủ Dạo Việt
│   ├── home.css        ← style trang Đà Lạt
│   └── style.css       ← style tour 3D
├── js/
│   ├── dao-viet.js     ← MỘT mảng DESTINATIONS + vẽ thẻ điểm đến ở trang chủ
│   ├── home.js         ← hiệu ứng hiện dần thẻ trên trang Đà Lạt
│   └── main.js         ← camera bay 3D (Three.js)
├── libs/three.min.js   ← Three.js r128, bản local, chạy offline
├── images/             ← ảnh WebP đã tối ưu (mỗi địa danh 2 ảnh + ảnh nền)
└── README.md
```

## Cách chạy

Mở terminal tại thư mục `da-lat-website`:

```bash
python3 -m http.server 8000
```

Sau đó mở trình duyệt: <http://localhost:8000>

> Cần chạy qua server vì phần tour 3D tải texture bằng JavaScript;
> mở trực tiếp bằng `file://` sẽ bị trình duyệt chặn ảnh.

## Ba trang trong website

### 1. Trang chủ — `index.html`
- Hero thương hiệu Dạo Việt, giới thiệu ngắn và khu vực thẻ điểm đến.
- Toàn bộ thẻ do **một mảng JavaScript** trong `js/dao-viet.js` vẽ ra:
  thêm vùng đất mới chỉ cần thêm một phần tử vào mảng `DESTINATIONS`.
- Đà Lạt bấm được → `dalat.html`. Vũng Tàu, Hà Giang ở trạng thái "Sắp ra mắt"
  (`aria-disabled`, không có liên kết nên không bấm được).

### 2. Trang Đà Lạt — `dalat.html`
- Hero với ảnh bình minh Đà Lạt, breadcrumb **Dạo Việt › Đà Lạt**.
- Mục "Trang web này có gì?" gồm 4 điểm, dùng chung từ **"hành trình"**.
- Lưới 9 thẻ địa danh; mỗi thẻ có nút mang **tên riêng địa danh**
  (ví dụ "Ga Đà Lạt →") dẫn thẳng tới `dalat-3d.html#lm-5`.

### 3. Tour 3D — `dalat-3d.html`
- Nền là **ảnh phong cảnh Đà Lạt thật** (bình minh, sương mỏng) phủ toàn màn hình,
  có lớp phủ tối để khung ảnh địa danh luôn nổi bật.
- 9 địa danh, mỗi địa danh: 2 ảnh thật + bảng số liệu + mô tả.
- Camera bay xuyên sương, mỗi khung ảnh 3D ứng với một địa danh.
- Điều hướng: breadcrumb **Dạo Việt** (→ `index.html`) và nút **← Trang chủ** (→ `dalat.html`).

## Cảm giác bay (camera)

Camera hoạt động theo **từng chặng bay**, không trượt đều:

1. **Cất cánh** – khi cuộn sang khung cảnh mới, camera nhấc lên theo vòng cung.
2. **Bay xuyên sương** – sương trôi lơ lửng ngay hành lang bay, camera lao qua.
3. **Nghiêng khi rẽ** – camera bank nhẹ theo hướng rẽ sang trái/phải.
4. **Giãn góc nhìn** – FOV nới ra lúc bay nhanh rồi thu lại, tạo cảm giác tốc độ.
5. **Đáp xuống & lơ lửng** – dừng lại thì camera lắc lư rất nhẹ và xoay chậm để ngắm cảnh.
6. **Mở trang bằng cú cất cánh** – lần đầu vào trang, camera lao từ xa xuyên sương về điểm đầu.
7. **Mỗi địa danh = một màn hình** – cuộn một nhịp là bay đúng một chặng.

## Điều khiển

| Thao tác | Tác dụng |
| --- | --- |
| Cuộn chuột / trackpad | Bay tới khung cảnh tiếp theo hoặc trước đó |
| `↓` `↑` `PageUp` `PageDown` `Space` | Chuyển từng địa danh |
| `Home` | Bay về điểm xuất phát |
| Vuốt nhanh trên điện thoại | Chuyển địa danh |
| Chấm tròn bên phải | Nhảy tới địa danh bất kỳ |
| Nút "← Trang chủ" (thanh trên) | Về trang Đà Lạt |

## 9 địa danh

1. Hồ Xuân Hương
2. Quảng trường Lâm Viên
3. Núi Langbiang
4. Đồi chè Cầu Đất
5. Ga Đà Lạt
6. Dinh Bảo Đại
7. Thác Datanla
8. Thung lũng Tình Yêu
9. Thiền viện Trúc Lâm

## Ghi chú kỹ thuật

- Three.js r128 bản local (`libs/three.min.js`) → không cần internet khi chạy.
- Ảnh trong `images/` là WebP đã tối ưu, mỗi địa danh 2 ảnh: `ten.webp` và `ten-2.webp`.
- **Nền cảnh 3D:** `images/dalat-dawn-3d.webp` (1920×1080) và bản nhẹ
  `images/dalat-dawn-3d-sm.webp` (960×540) cho điện thoại; canvas Three.js vẽ trong suốt
  (`alpha: true`) để ảnh nền CSS hiện ra phía sau.
- **Màn hình thấp:** có media query riêng cho desktop ≤ 830 px chiều cao
  (1366×768, 1280×800) để thẻ nội dung vừa trọn một màn hình ở zoom 100%.
- **Ảnh 3D hiện theo địa danh:** chỉ khung ảnh của địa danh đang xem là hiện rõ,
  các khung khác mờ hẳn nên nền thật không bị chồng chéo.
- **Tối ưu cho điện thoại:** tự nhận diện màn hình nhỏ để giảm sương/sao,
  dùng vật liệu nhẹ (Lambert), bỏ blur nền của thẻ, giới hạn vẽ 3D ~30 khung/giây.
- **Đồng bộ camera – nội dung:** camera chỉ bay sang cảnh mới khi thẻ nội dung của địa danh
  hiện tại đã đi qua tâm màn hình.
- Muốn thêm địa danh mới: thêm 2 ảnh vào `images/`, thêm một `<section class="landmark" id="lm-10">`
  trong `dalat-3d.html`, thêm dòng vào mảng `LANDMARKS` và `dotTitles` trong `js/main.js`,
  thêm một thẻ vào `dalat.html`.
- Muốn thêm vùng đất mới: thêm một phần tử vào mảng `DESTINATIONS` trong `js/dao-viet.js`.
