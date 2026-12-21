/* Dạo Việt — không gian ảnh Panorama V6 (bản thử, noindex).
 *
 * Một ảnh nguồn duy nhất, một hệ toạ độ chuẩn hoá 0–1 tính từ góc trên trái.
 * `points` chỉ chứa neo đã đối chiếu trên chính ảnh đó; địa danh không có neo
 * vẫn mở được từ danh mục 14 điểm ngoài bản đồ, không suy đoán toạ độ.
 *
 * Hai "không gian" dưới đây là hai ẢNH cho cùng một giao diện, không phải hai
 * hệ bản đồ song song:
 *  - `v6`      : ảnh duyệt 4000×2000, CHƯA có trong repo vì chưa xác minh quyền.
 *                9 neo lấy từ bảng đối chiếu của chủ dự án ngày 21/12/2026.
 *  - `standin` : ảnh Bãi Sau đã có giấy phép Pexels, chỉ dùng cho bản thử để
 *                duyệt tương tác khi ảnh V6 chưa được phép phát hành.
 *                2 neo được đối chiếu lại trên chính ảnh này.
 */
window.DAO_VIET_PHOTO_SPACES = {
  v6: {
    id: 'v6',
    label: 'Hai bờ biển',
    src: 'assets/hai-bo-bien.webp',
    width: 4000,
    height: 2000,
    alt: 'Toàn cảnh Vũng Tàu nhìn từ trên cao: vịnh Bãi Trước bên trái, Bãi Sau bên phải và Núi Nhỏ ở tiền cảnh.',
    author: 'Xe Sài Gòn Đi Vũng Tàu (trang đăng)',
    sourceUrl: 'https://xesaigondivungtau.com/bien-vung-tau/',
    originalUrl: 'https://xesaigondivungtau.com/wp-content/uploads/2024/04/Top-10-Bai-Bien-Dep-Noi-Tieng-O-Vung-Tau-1.jpg',
    license: null,
    licenseUrl: null,
    captured: 'Ngày chụp chưa xác định; JPEG không có EXIF tác giả/ngày.',
    rightsStatus: 'unverified',
    note: 'Bản duyệt riêng. Chưa xác minh tác giả, ngày chụp và quyền sử dụng nên không phát hành.',
    points: {
      'bai-sau': { x: 0.65, y: 0.541 },
      'bai-truoc': { x: 0.273, y: 0.53 },
      'hai-dang-vung-tau': { x: 0.35, y: 0.668 },
      'mui-nghinh-phong': { x: 0.94, y: 0.572 },
      'bach-dinh': { x: 0.231, y: 0.456 },
      'tuong-chua-kito-vua': { x: 0.81825, y: 0.553 },
      'dinh-than-thang-tam': { x: 0.4505, y: 0.5555 },
      'bao-tang-ba-ria-vung-tau': { x: 0.241, y: 0.461 },
      'hon-ba': { x: 0.82125, y: 0.54 }
    }
  },
  standin: {
    id: 'standin',
    label: 'Bãi Sau',
    src: 'assets/bai-sau-standin.webp',
    width: 1920,
    height: 1080,
    alt: 'Ảnh flycam nhìn dọc bãi tắm Bãi Sau, qua dải đô thị ven đường Thùy Vân tới Núi Nhỏ, Hòn Bà ở phía xa.',
    author: 'Toàn BDS (@toanbds668)',
    sourceUrl: 'https://www.pexels.com/video/aerial-view-of-vung-tau-beachfront-cityscape-33769104/',
    originalUrl: 'https://images.pexels.com/videos/33769104/vung-tau-city-33769104.jpeg?auto=compress&w=1920',
    license: 'Giấy phép Pexels',
    licenseUrl: 'https://www.pexels.com/license/',
    captured: 'Khung hình từ video flycam đăng tháng 9/2025; ngày quay chưa công bố.',
    rightsStatus: 'licensed',
    note: 'Ảnh tạm cho bản thử tương tác, không phải panorama hai bờ của bản duyệt V6.',
    points: {
      'bai-sau': { x: 0.335, y: 0.64 },
      'hon-ba': { x: 0.079, y: 0.105 }
    }
  }
};

/* Tương thích với spatial-arrival.js / mã V6 cũ: luôn là MỘT không gian. */
window.DAO_VIET_PHOTO_SCENE = window.DAO_VIET_PHOTO_SPACES.v6;
window.DAO_VIET_PHOTO_SCENES = [window.DAO_VIET_PHOTO_SPACES.v6];
