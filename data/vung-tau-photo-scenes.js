/* Dạo Việt — ảnh thật cho bản đồ Vũng Tàu.
 *
 * Mỗi cảnh là một ảnh thật, có tác giả và giấy phép rõ ràng. Toạ độ điểm tính
 * theo tỉ lệ 0–1 của chính khung ảnh (x từ mép trái, y từ mép trên) và chỉ khai
 * báo khi đã đối chiếu trên ảnh gốc. Điểm không xác định được thì không có toạ
 * độ: giao diện hiển thị trong danh sách và ghi rõ "chưa định vị trên ảnh".
 */
window.DAO_VIET_PHOTO_SCENES = [
  {
    id: 'bai-sau',
    label: 'Bãi Sau',
    title: 'Bãi Sau nhìn về Núi Nhỏ',
    src: 'images/photo-map/bai-sau-flycam.webp',
    width: 1920,
    height: 1080,
    mobileCenterX: 0.3,
    alt: 'Ảnh flycam nhìn dọc bãi tắm Bãi Sau, qua dải đô thị ven đường Thùy Vân tới Núi Nhỏ và mũi đất Nghinh Phong ở phía xa.',
    author: 'Toàn BDS (@toanbds668)',
    license: 'Giấy phép Pexels',
    licenseUrl: 'https://www.pexels.com/license/',
    sourceUrl: 'https://www.pexels.com/video/aerial-view-of-vung-tau-beachfront-cityscape-33769104/',
    originalUrl: 'https://images.pexels.com/videos/33769104/vung-tau-city-33769104.jpeg?auto=compress&w=1920',
    captured: 'Khung hình từ video flycam đăng tháng 9/2025; ngày quay chưa được công bố.',
    note: 'Đây là một góc nhìn thật, không phải bản đồ chỉ đường và không xác nhận hiện trạng hôm nay.',
    points: {
      'bai-sau': { x: 0.348, y: 0.565 },
      'mui-nghinh-phong': { x: 0.305, y: 0.049 },
      // Neo do Dot đối chiếu trên chính khung 1920×1080: thân đảo đá, không phải lối đá ra đảo.
      'hon-ba': { x: 0.0984375, y: 0.1185185 }
    }
  },
  {
    id: 'bai-truoc',
    label: 'Bãi Trước',
    title: 'Bãi Trước nhìn từ Bạch Dinh',
    src: 'images/photo-map/bai-truoc-tu-bach-dinh.webp',
    width: 1920,
    height: 1278,
    mobileCenterX: 0.34,
    alt: 'Bãi Trước nhìn từ trên cao: bờ vịnh cong theo đường Quang Trung, thuyền neo trong vịnh, Hải đăng trên đỉnh Núi Nhỏ phía sau.',
    author: 'Hoangvantoanajc',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:B%E1%BB%9D_bi%E1%BB%83n_V%C5%A9ng_T%C3%A0u.JPG',
    originalUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/83/B%E1%BB%9D_bi%E1%BB%83n_V%C5%A9ng_T%C3%A0u.JPG',
    captured: 'Ảnh tư liệu ngày 05/06/2010, thu nhỏ và chuyển WebP; cân sáng nhẹ khi hiển thị.',
    note: 'Cảnh trước chỉnh trang công viên ven bờ, dùng để định vị tương đối chứ không khẳng định hiện trạng.',
    points: {
      'bai-truoc': { x: 0.171, y: 0.472 },
      'hai-dang-vung-tau': { x: 0.545, y: 0.253 }
    }
  },
  {
    id: 'bach-dinh',
    label: 'Bạch Dinh',
    title: 'Bạch Dinh trên Núi Lớn',
    src: 'images/photo-map/bach-dinh-flycam.webp',
    width: 1137,
    height: 640,
    alt: 'Ảnh flycam Bạch Dinh: mặt tiền trắng có vòm, sân bậc thang phía trước và sườn cây của Núi Lớn.',
    author: 'Khanhngujen',
    license: 'Phạm vi công cộng',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:White_Palace_Vung_Tau_from_Flycam.jpg#Licensing',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:White_Palace_Vung_Tau_from_Flycam.jpg',
    originalUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/White_Palace_Vung_Tau_from_Flycam.jpg',
    captured: 'Ảnh tư liệu ngày 31/07/2018, chuyển WebP.',
    note: 'Ghim Bạch Dinh nằm ở cửa vòm giữa mặt tiền; ghim bảo tàng nằm ở khối trắng mái cong bên phải khung.',
    points: {
      'bach-dinh': { x: 0.496, y: 0.494 },
      // Neo do Dot đối chiếu trên chính khung 1137×640: khối trắng mái cong + dải cửa sổ nhỏ, cạnh biệt thự mái ngói.
      'bao-tang-ba-ria-vung-tau': { x: 0.9085312, y: 0.3171875 }
    }
  }
];

/* Bảy địa danh còn lại không nhận diện được trên ba ảnh này. Không suy đoán toạ độ:
 * ba điểm dưới có ghi chú riêng, bốn điểm còn lại dùng câu giải thích mặc định của giao diện. */
window.DAO_VIET_PHOTO_UNPLACED = {
  'thap-quang-truong-tam-thang': 'Quảng trường Tam Thắng nằm khuất sau dải đô thị trong cả ba góc ảnh.',
  'tuong-chua-kito-vua': 'Tượng Chúa Kitô Vua ở sườn phía nam Núi Nhỏ, bị che bởi sườn núi trong các góc ảnh hiện có.',
  'dinh-than-thang-tam': 'Đình thần Thắng Tam nằm trong khu phố, không nhìn thấy công trình trên ảnh flycam.'
};
