/* Dạo Việt — bộ dịch giao diện chạy trên mọi trang.
 *
 * Cách hoạt động: từ điển trong `data/i18n-strings.js` khoá theo **câu tiếng Việt
 * gốc**. Khi đổi ngôn ngữ, mọi nút, nhãn, tiêu đề, aria-label, placeholder và
 * thẻ <title> có trong từ điển được thay tại chỗ; câu chưa có bản dịch giữ nguyên
 * tiếng Việt (không dịch máy, không bịa).
 *
 * - Nội dung do JavaScript sinh ra cũng được dịch: theo dõi DOM bằng
 *   MutationObserver và dịch các nhánh mới thêm.
 * - Giữ nguyên tên riêng tiếng Việt (địa danh, tác giả, mã giấy phép, URL).
 * - Không đụng vào dữ liệu người dùng nhập: input, textarea, select, [contenteditable].
 * - Ngôn ngữ được ghi nhớ và mang theo khi chuyển trang (?lang=… hoặc localStorage).
 */
(() => {
  'use strict';

  const KEY = 'dao-viet.language';
  const DATA = window.DV_I18N_STRINGS || {};
  const STRINGS = DATA.strings || {};
  const LANGS = DATA.languages || [
    ['vi', 'Tiếng Việt'], ['en', 'English'], ['zh-Hans', '简体中文'],
    ['ko', '한국어'], ['ja', '日本語']
  ];
  const LANGS_UI = {
    vi: 'Ngôn ngữ / Language', en: 'Language', 'zh-Hans': '语言', ko: '언어', ja: '言語'
  };
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'KBD', 'SAMP', 'SVG']);
  const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];

  /* Bộ chữ CJK: chỉ tải khi người đọc chọn tiếng Nhật/Hàn/Trung, và chỉ bộ chữ đó.
     Google Fonts chia file theo unicode-range nên trình duyệt chỉ tải phần glyph cần dùng;
     thiết bị đã có font hệ thống (macOS/Windows/Android) vẫn dùng font sẵn có trước. */
  const FONT_URLS = {
    ja: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap',
    ko: 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap',
    'zh-Hans': 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap'
  };
  let fontLink = null;
  function loadFont(next) {
    const href = FONT_URLS[next];
    if (!href) {
      if (fontLink) { fontLink.remove(); fontLink = null; }
      return;
    }
    if (fontLink && fontLink.getAttribute('href') === href) return;
    if (fontLink) fontLink.remove();
    fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = href;
    fontLink.setAttribute('data-dv-cjk-font', next);
    document.head.appendChild(fontLink);
  }

  let lang = 'vi';
  let applying = false;
  const textOrigin = new WeakMap();   // textNode -> câu gốc
  const attrOrigin = new WeakMap();   // element -> {attr: value gốc}
  const htmlOrigin = new Map();       // element -> innerHTML gốc (cho data-dv-key)
  const titleOrigin = { value: null };

  function readStored() {
    try { return localStorage.getItem(KEY); } catch (error) { return null; }
  }
  function store(value) {
    try {
      if (value === 'vi') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, value);
    } catch (error) { /* chế độ riêng tư */ }
  }
  function isLang(value) { return LANGS.some(([code]) => code === value); }

  function dict() { return STRINGS[lang] || {}; }

  /* Câu có số thay đổi (Ngày 3, 12 điểm) không thể khoá theo nguyên câu. */
  const PATTERNS = {
    en: [
      [/^(\d+) điểm dừng · (\d+) ngày$/, "$1 stops · $2 days"],
      [/^Giữ (.+) khi làm mới gợi ý$/, "Keep $1 when regenerating suggestions"],
      [/^Bỏ giữ (.+) khi làm mới gợi ý$/, "Unpin $1 when regenerating suggestions"],
      [/^Thêm (.+) vào Ngày (\d+)$/, "Add $1 to day $2"],
      [/^Thêm (.+) vào yêu thích dùng chung$/, "Add $1 to shared favourites"],
      [/^Tác giả: (.+) · Tác phẩm:(.*)$/, "Author: $1 · Work:$2"],
      [/^Ngày (\d+)$/, 'Day $1'], [/^NGÀY (\d+)$/, 'DAY $1'],
      [/^(\d+) điểm$/, '$1 stops'], [/^(\d+) đêm$/, '$1 nights'], [/^(\d+) ngày$/, '$1 days'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, 'No stops yet · $1 days'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2 days · $3 people'],
      [/^(\d+) người$/, '$1 people'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, 'Preparing the journey… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, 'PLACE $1 / $2'],
      [/^Địa danh (\d+) \/ (\d+)$/, 'Place $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, 'Stop $1/$2'],
      [/^Khám phá 3D — (\d+) địa danh$/, 'Explore in 3D — $1 places'],
      [/^Đang xem tất cả (\d+) địa danh\.$/, 'Showing all $1 places.'],
      [/^Lưu yêu thích: (.+)$/, 'Save to favourites: $1'],
      [/^Xem chi tiết (.+) · (.+)$/, 'View details: $1 · $2'],
      [/^Mở không gian (.+)$/, 'Open the 3D space for $1'],
      [/^Ghi chú cho (.+)$/, 'Note for $1'],
      [/^Đưa (.+) lên trước$/, 'Move $1 earlier'],
      [/^Đưa (.+) xuống sau$/, 'Move $1 later'],
      [/^Bỏ (.+) khỏi Ngày (\d+)$/, 'Remove $1 from day $2'],
      [/^Thay (.+) bằng một địa danh khác trong cùng vùng$/, 'Replace $1 with another place in the same area'],
      [/^Kéo để sắp xếp (.+); dùng phím mũi tên lên hoặc xuống$/, 'Drag to reorder $1; or use the up and down arrow keys'],
      [/^Xem nguồn (\d+): (.+)$/, 'View source $1: $2'],
      [/^Khám phá (.+) — (\d+) địa danh$/, 'Explore $1 — $2 places'],
      [/^Mở hành trình 3D (.+)$/, 'Open the $1 3D journey'],
      [/^(.+) · (\d+) điểm dừng\. Cuộn để khám phá ảnh, câu chuyện và thông tin tham quan\.$/, '$1 · $2 stops. Scroll to explore photos, stories and visiting details.'],
      [/^ĐIỂM DỪNG (\d+)$/, 'STOP $1'],
      [/^Ảnh: (.+)$/, 'Photo: $1'],
      [/^Khớp đủ sở thích đã chọn \((\d+)\)$/, 'Matches all selected interests ($1)'],
      [/^Khớp một phần sở thích đã chọn \((\d+)\)$/, 'Matches some selected interests ($1)'],
      [/^Xem thêm (\d+) điểm khớp một phần$/, 'Show $1 more partial matches'],
      [/^Thu gọn danh sách$/, 'Show less'],
      [/^Ảnh năm (\d{4})$/, 'Photo, $1'],
      [/^(.+) · Ảnh tư liệu (\d{4})$/, '$1 · Archive photo, $2'],
      [/^Dạo Việt · (\d+) điểm dừng$/, 'Dạo Việt · $1 stops'],
      [/^Tổng các khoản đã có số liệu: chưa có số liệu · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, 'Total of items with figures: no figures yet · $1 items still need figures or are being checked'],
      [/^Tổng các khoản đã có số liệu: (.+) · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, 'Total of items with figures: $1 · $2 items still need figures or are being checked'],
    ],
    'zh-Hans': [
      [/^(\d+) điểm dừng · (\d+) ngày$/, "$1 个停留点 · $2 天"],
      [/^Giữ (.+) khi làm mới gợi ý$/, "重新生成推荐时保留 $1"],
      [/^Bỏ giữ (.+) khi làm mới gợi ý$/, "重新生成推荐时取消固定 $1"],
      [/^Thêm (.+) vào Ngày (\d+)$/, "将 $1 添加到第 $2 天"],
      [/^Thêm (.+) vào yêu thích dùng chung$/, "将 $1 添加到共享收藏"],
      [/^Tác giả: (.+) · Tác phẩm:(.*)$/, "作者：$1 · 作品：$2"],
      [/^Ngày (\d+)$/, '第 $1 天'], [/^NGÀY (\d+)$/, '第 $1 天'],
      [/^(\d+) điểm$/, '$1 个点'], [/^(\d+) đêm$/, '$1 晚'], [/^(\d+) ngày$/, '$1 天'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '尚无停留点 · $1 天'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2 天 · $3 人'],
      [/^(\d+) 人$/, '$1 人'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '正在准备旅程… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, '地点 $1 / $2'],
      [/^Địa danh (\d+) \/ (\d+)$/, '地点 $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '第 $1/$2 站'],
      [/^Khám phá 3D — (\d+) địa danh$/, '3D 探索 — $1 个地点'],
      [/^Đang xem tất cả (\d+) địa danh\.$/, '正在显示全部 $1 个地点。'],
      [/^Lưu yêu thích: (.+)$/, '收藏：$1'],
      [/^Xem chi tiết (.+) · (.+)$/, '查看详情：$1 · $2'],
      [/^Mở không gian (.+)$/, '打开 $1 的 3D 空间'],
      [/^Ghi chú cho (.+)$/, '$1 的备注'],
      [/^Đưa (.+) lên trước$/, '将 $1 上移'],
      [/^Đưa (.+) xuống sau$/, '将 $1 下移'],
      [/^Bỏ (.+) khỏi Ngày (\d+)$/, '从第 $2 天移除 $1'],
      [/^Thay (.+) bằng một địa danh khác trong cùng vùng$/, '将 $1 换成同一区域的其他地点'],
      [/^Kéo để sắp xếp (.+); dùng phím mũi tên lên hoặc xuống$/, '拖动以排序 $1；也可使用上下方向键'],
      [/^Xem nguồn (\d+): (.+)$/, '查看来源 $1：$2'],
      [/^Khám phá (.+) — (\d+) địa danh$/, '探索 $1 — $2 个地点'],
      [/^Mở hành trình 3D (.+)$/, '打开 $1 的 3D 之旅'],
      [/^(.+) · (\d+) điểm dừng\. Cuộn để khám phá ảnh, câu chuyện và thông tin tham quan\.$/, '$1 · $2 个停留点。向下滚动查看照片、故事与参观信息。'],
      [/^ĐIỂM DỪNG (\d+)$/, '第 $1 站'],
      [/^Ảnh: (.+)$/, '图片：$1'],
      [/^Khớp đủ sở thích đã chọn \((\d+)\)$/, '符合全部所选兴趣（$1）'],
      [/^Khớp một phần sở thích đã chọn \((\d+)\)$/, '符合部分所选兴趣（$1）'],
      [/^Xem thêm (\d+) điểm khớp một phần$/, '再显示 $1 个部分匹配'],
      [/^Thu gọn danh sách$/, '收起列表'],
      [/^Ảnh năm (\d{4})$/, '$1 年照片'],
      [/^(.+) · Ảnh tư liệu (\d{4})$/, '$1 · 资料照片 $2'],
      [/^Dạo Việt · (\d+) điểm dừng$/, 'Dạo Việt · $1 个停留点'],
      [/^Tổng các khoản đã có số liệu: chưa có số liệu · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '已有数字的项目合计：暂无数字 · 还有 $1 项缺少数字或正在核对'],
      [/^Tổng các khoản đã có số liệu: (.+) · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '已有数字的项目合计：$1 · 还有 $2 项缺少数字或正在核对'],
    ],
    ko: [
      [/^(\d+) điểm dừng · (\d+) ngày$/, "$1곳 · $2일"],
      [/^Giữ (.+) khi làm mới gợi ý$/, "추천을 새로 만들 때 $1 유지"],
      [/^Bỏ giữ (.+) khi làm mới gợi ý$/, "추천을 새로 만들 때 $1 고정 해제"],
      [/^Thêm (.+) vào Ngày (\d+)$/, "$1을(를) $2일차에 추가"],
      [/^Thêm (.+) vào yêu thích dùng chung$/, "$1을(를) 공용 즐겨찾기에 추가"],
      [/^Tác giả: (.+) · Tác phẩm:(.*)$/, "작가: $1 · 작품:$2"],
      [/^Ngày (\d+)$/, '$1일차'], [/^NGÀY (\d+)$/, '$1일차'],
      [/^(\d+) điểm$/, '$1곳'], [/^(\d+) đêm$/, '$1박'], [/^(\d+) ngày$/, '$1일'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '장소 없음 · $1일'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2일 · $3명'],
      [/^(\d+)명$/, '$1명'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '여정 준비 중… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, '장소 $1 / $2'],
      [/^Địa danh (\d+) \/ (\d+)$/, '장소 $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '$1/$2 지점'],
      [/^Khám phá 3D — (\d+) địa danh$/, '3D로 둘러보기 — $1곳'],
      [/^Đang xem tất cả (\d+) địa danh\.$/, '$1곳을 모두 보고 있습니다.'],
      [/^Lưu yêu thích: (.+)$/, '즐겨찾기 저장: $1'],
      [/^Xem chi tiết (.+) · (.+)$/, '$1 · $2 자세히 보기'],
      [/^Mở không gian (.+)$/, '$1 3D 공간 열기'],
      [/^Ghi chú cho (.+)$/, '$1 메모'],
      [/^Đưa (.+) lên trước$/, '$1 위로 이동'],
      [/^Đưa (.+) xuống sau$/, '$1 아래로 이동'],
      [/^Bỏ (.+) khỏi Ngày (\d+)$/, '$2일차에서 $1 삭제'],
      [/^Thay (.+) bằng một địa danh khác trong cùng vùng$/, '같은 지역의 다른 장소로 $1 교체'],
      [/^Kéo để sắp xếp (.+); dùng phím mũi tên lên hoặc xuống$/, '$1 순서 바꾸기: 끌어서 옮기거나 위아래 화살표 키를 사용하세요'],
      [/^Xem nguồn (\d+): (.+)$/, '출처 $1 보기: $2'],
      [/^Khám phá (.+) — (\d+) địa danh$/, '$1 둘러보기 — $2곳'],
      [/^Mở hành trình 3D (.+)$/, '$1 3D 여정 열기'],
      [/^(.+) · (\d+) điểm dừng\. Cuộn để khám phá ảnh, câu chuyện và thông tin tham quan\.$/, '$1 · $2곳. 스크롤해서 사진, 이야기, 방문 정보를 살펴보세요.'],
      [/^ĐIỂM DỪNG (\d+)$/, '$1번 지점'],
      [/^Ảnh: (.+)$/, '사진: $1'],
      [/^Khớp đủ sở thích đã chọn \((\d+)\)$/, '선택한 관심사 모두 일치 ($1)'],
      [/^Khớp một phần sở thích đã chọn \((\d+)\)$/, '선택한 관심사 일부 일치 ($1)'],
      [/^Xem thêm (\d+) điểm khớp một phần$/, '부분 일치 $1곳 더 보기'],
      [/^Thu gọn danh sách$/, '목록 접기'],
      [/^Ảnh năm (\d{4})$/, '$1년 사진'],
      [/^(.+) · Ảnh tư liệu (\d{4})$/, '$1 · 자료 사진 $2'],
      [/^Dạo Việt · (\d+) điểm dừng$/, 'Dạo Việt · $1개 지점'],
      [/^Tổng các khoản đã có số liệu: chưa có số liệu · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '숫자가 있는 항목 합계: 아직 숫자 없음 · $1개 항목은 아직 숫자가 없거나 확인 중'],
      [/^Tổng các khoản đã có số liệu: (.+) · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '숫자가 있는 항목 합계: $1 · $2개 항목은 아직 숫자가 없거나 확인 중'],
    ],
    ja: [
      [/^(\d+) điểm dừng · (\d+) ngày$/, "$1か所 · $2日"],
      [/^Giữ (.+) khi làm mới gợi ý$/, "提案を更新する際に $1 を保持"],
      [/^Bỏ giữ (.+) khi làm mới gợi ý$/, "提案を更新する際に $1 の固定を解除"],
      [/^Thêm (.+) vào Ngày (\d+)$/, "$1 を $2 日目に追加"],
      [/^Thêm (.+) vào yêu thích dùng chung$/, "$1 を共通のお気に入りに追加"],
      [/^Tác giả: (.+) · Tác phẩm:(.*)$/, "作者: $1 · 作品:$2"],
      [/^Ngày (\d+)$/, '$1日目'], [/^NGÀY (\d+)$/, '$1日目'],
      [/^(\d+) điểm$/, '$1か所'], [/^(\d+) đêm$/, '$1泊'], [/^(\d+) ngày$/, '$1日'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '立ち寄り先なし · $1日'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2日 · $3人'],
      [/^(\d+)人$/, '$1人'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '旅を準備中… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, 'スポット $1 / $2'],
      [/^Địa danh (\d+) \/ (\d+)$/, 'スポット $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '$1/$2 地点'],
      [/^Khám phá 3D — (\d+) địa danh$/, '3D で見る — $1 か所'],
      [/^Đang xem tất cả (\d+) địa danh\.$/, '全 $1 か所を表示中。'],
      [/^Lưu yêu thích: (.+)$/, 'お気に入りに保存: $1'],
      [/^Xem chi tiết (.+) · (.+)$/, '$1 · $2 の詳細を見る'],
      [/^Mở không gian (.+)$/, '$1 の 3D 空間を開く'],
      [/^Ghi chú cho (.+)$/, '$1 のメモ'],
      [/^Đưa (.+) lên trước$/, '$1 を上へ移動'],
      [/^Đưa (.+) xuống sau$/, '$1 を下へ移動'],
      [/^Bỏ (.+) khỏi Ngày (\d+)$/, '$2 日目から $1 を外す'],
      [/^Thay (.+) bằng một địa danh khác trong cùng vùng$/, '$1 を同じエリアの別の場所に替える'],
      [/^Kéo để sắp xếp (.+); dùng phím mũi tên lên hoặc xuống$/, '$1 をドラッグして並べ替え。上下の矢印キーも使えます'],
      [/^Xem nguồn (\d+): (.+)$/, '出典 $1 を見る：$2'],
      [/^Khám phá (.+) — (\d+) địa danh$/, '$1 を巡る — $2 か所'],
      [/^Mở hành trình 3D (.+)$/, '$1 の 3D の旅を開く'],
      [/^(.+) · (\d+) điểm dừng\. Cuộn để khám phá ảnh, câu chuyện và thông tin tham quan\.$/, '$1 · $2 か所。スクロールして写真、物語、見学情報をご覧ください。'],
      [/^ĐIỂM DỪNG (\d+)$/, '立ち寄り $1'],
      [/^Ảnh: (.+)$/, '写真: $1'],
      [/^Khớp đủ sở thích đã chọn \((\d+)\)$/, '選んだ興味すべてに一致（$1）'],
      [/^Khớp một phần sở thích đã chọn \((\d+)\)$/, '選んだ興味の一部に一致（$1）'],
      [/^Xem thêm (\d+) điểm khớp một phần$/, '部分一致をさらに $1 件表示'],
      [/^Thu gọn danh sách$/, 'リストを閉じる'],
      [/^Ảnh năm (\d{4})$/, '$1 年の写真'],
      [/^(.+) · Ảnh tư liệu (\d{4})$/, '$1 · 記録写真 $2'],
      [/^Dạo Việt · (\d+) điểm dừng$/, 'Dạo Việt · $1スポット'],
      [/^Tổng các khoản đã có số liệu: chưa có số liệu · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '数値のある項目の合計：数値なし · 残り $1 件は数値未入力または確認中'],
      [/^Tổng các khoản đã có số liệu: (.+) · còn (\d+) mục chưa đủ số liệu\/đang rà soát$/, '数値のある項目の合計：$1 · 残り $2 件は数値未入力または確認中'],
    ]
  };

  /* Chuỗi sinh động của khối gợi ý sở thích (kết quả tìm, số đếm, thẻ gợi ý). */
  const MORE_PATTERNS = {
    en: [
      [/^Sở thích khớp \((\d+)\)$/, 'Matching interests ($1)'],
      [/^Mở bản đồ ảnh (.+)$/, 'Open the $1 photo map'],
      [/^(\d+) địa danh có ít nhất một sở thích được chọn\. Sắp xếp theo số sở thích khớp giảm dần; khi hòa, theo tên tiếng Việt rồi mã vùng và mã địa danh\.$/,
        '$1 places share at least one selected interest. Sorted by the number of matching interests, then by Vietnamese name, region code and place code.'],
      [/^Chưa có địa danh nào trong (.+) được gắn với (.+)\. Thử đổi vùng đất hoặc chỉnh sở thích\.$/,
        'No place in $1 is linked to $2. Try another destination or adjust your interests.']
    ],
    'zh-Hans': [
      [/^Sở thích khớp \((\d+)\)$/, '符合的兴趣（$1）'],
      [/^Mở bản đồ ảnh (.+)$/, '打开$1图片地图'],
      [/^(\d+) địa danh có ít nhất một sở thích được chọn\. Sắp xếp theo số sở thích khớp giảm dần; khi hòa, theo tên tiếng Việt rồi mã vùng và mã địa danh\.$/,
        '$1 个地点至少符合一个所选兴趣。按符合兴趣数量从多到少排序，数量相同时按越南语名称、地区代码和地点代码排序。'],
      [/^Chưa có địa danh nào trong (.+) được gắn với (.+)\. Thử đổi vùng đất hoặc chỉnh sở thích\.$/,
        '$1 中没有与 $2 相关的地点。请更换目的地或调整兴趣。']
    ],
    ko: [
      [/^Sở thích khớp \((\d+)\)$/, '일치하는 관심사 ($1)'],
      [/^Mở bản đồ ảnh (.+)$/, '$1 사진 지도 열기'],
      [/^(\d+) địa danh có ít nhất một sở thích được chọn\. Sắp xếp theo số sở thích khớp giảm dần; khi hòa, theo tên tiếng Việt rồi mã vùng và mã địa danh\.$/,
        '선택한 관심사가 하나 이상 일치하는 장소가 $1곳입니다. 일치하는 관심사 수가 많은 순으로, 같으면 베트남어 이름과 지역 코드, 장소 코드 순으로 정렬합니다.'],
      [/^Chưa có địa danh nào trong (.+) được gắn với (.+)\. Thử đổi vùng đất hoặc chỉnh sở thích\.$/,
        '$1에서 $2와 연결된 장소가 없습니다. 다른 목적지를 고르거나 관심사를 조정해 보세요.']
    ],
    ja: [
      [/^Sở thích khớp \((\d+)\)$/, '一致する興味（$1）'],
      [/^Mở bản đồ ảnh (.+)$/, '$1の写真マップを開く'],
      [/^(\d+) địa danh có ít nhất một sở thích được chọn\. Sắp xếp theo số sở thích khớp giảm dần; khi hòa, theo tên tiếng Việt rồi mã vùng và mã địa danh\.$/,
        '選んだ興味に1つ以上当てはまる場所が$1か所あります。一致する興味の数が多い順、同じ場合はベトナム語名・地域コード・場所コードの順に並べています。'],
      [/^Chưa có địa danh nào trong (.+) được gắn với (.+)\. Thử đổi vùng đất hoặc chỉnh sở thích\.$/,
        '$1には$2に関連する場所がありません。目的地を変えるか、興味を調整してください。']
    ]
  };

  /* Bản dịch nội dung địa danh (data/place-content.js) tra theo nguyên câu, dựng
     một lần cho mỗi ngôn ngữ để chuỗi do JavaScript sinh ra cũng dịch được. */
  let placeCache = { lang: null, map: null };
  function placeDict() {
    const pack = window.DV_PLACE_CONTENT;
    if (!pack) return null;
    if (placeCache.lang === lang) return placeCache.map;
    const map = new Map();
    Object.keys(pack).forEach((id) => {
      const dictForPlace = pack[id] && pack[id][lang];
      if (!dictForPlace) return;
      Object.keys(dictForPlace).forEach((key) => {
        if (!map.has(key)) map.set(key, dictForPlace[key]);
      });
    });
    placeCache = { lang: lang, map: map };
    return map;
  }

  function dictLookup(source) {
    if (!source) return undefined;
    const d = dict();
    if (d[source] !== undefined) return d[source];
    const map = placeDict();
    if (map && map.has(source)) return map.get(source);
    return undefined;
  }

  /* Một cụm có thể là tên riêng, "Tên · Vùng" hoặc danh sách sở thích ngăn bằng
     dấu phẩy: dịch từng phần nếu từ điển có, phần nào không có thì giữ nguyên. */
  function translateSegment(value) {
    const direct = dictLookup(value);
    if (direct !== undefined) return direct;
    const separators = [' · ', ', '];
    for (const sep of separators) {
      const parts = value.split(sep);
      if (parts.length < 2) continue;
      let changed = false;
      const mapped = parts.map((part) => {
        const hit = dictLookup(part.trim());
        if (hit === undefined) return part;
        changed = true;
        return hit;
      });
      if (changed) return mapped.join(sep);
    }
    return undefined;
  }

  // Planner messages with variable stops and counts. Only translate interface text.
  const plannerPatterns = [
    [/^Tìm phòng ở (.+) trên Booking\.com ↗$/, 'Find rooms in $1 on Booking.com ↗', 'Booking.comで$1の宿を探す ↗', 'Booking.com에서 $1 숙소 찾기 ↗', '在 Booking.com 查找$1住宿 ↗'],
    [/^Tìm khu vực quanh (.+) trên Booking\.com ↗$/, 'Search near $1 on Booking.com ↗', 'Booking.comで$1周辺を検索 ↗', 'Booking.com에서 $1 주변 검색 ↗', '在 Booking.com 搜索$1附近 ↗'],
    [/^＋ Thêm Ngày (\d+)$/, '＋ Add to day $1', '＋ $1日目に追加', '＋ $1일차에 추가', '＋ 添加到第$1天'],
    [/^Đã thêm · Ngày (\d+)$/, 'Added · Day $1', '追加済み · $1日目', '추가됨 · $1일차', '已添加 · 第$1天'],
    [/^(\d+) \/ (\d+) điểm trong bộ lọc$/, '$1 / $2 places match', '$2件中$1件が一致', '$2곳 중 $1곳 일치', '符合条件：$1 / $2'],
    [/^Nhập số người lớn và trẻ em theo hạng giá; tổng số được tính không vượt quá (\d+) khách trong chuyến đi\.$/, 'Enter adults and children by fare, up to $1 in total.', '券種別に大人と子供の人数を入力してください（計$1名まで）。', '요금별 성인과 어린이 수를 입력하세요. 최대 $1명입니다.', '按票种输入成人及儿童人数，合计不超过$1人。'],
    [/^(.+) · vị trí tham khảo theo nguồn · dùng cho ước tính chim bay sơ bộ, không phải lối vào\/đường đi chính xác$/, '$1 · Approximate position for straight-line estimates only. Check access.', '$1 · 直線距離の目安です。入口をご確認ください。', '$1 · 직선거리 계산용 참고 위치입니다. 입구를 확인하세요.', '$1 · 仅供估算直线距离，请核实入口。'],
    [/^Dạo Việt ước tính tại điểm: ([\d–]+) phút · (.+)\. Không gồm đường đi, chờ lượt hoặc ăn uống\.$/, 'Allow $1 min on site · $2. Excludes travel, queues and meals.', '滞在目安$1分 · $2。移動、待ち時間、食事を除きます。', '예상 체류 $1분 · $2. 이동, 대기, 식사 제외.', '预计停留$1分钟 · $2。不含交通、排队和用餐。'],
    [/^Tổng thời gian tham quan tại điểm ước tính: ([\d,–.]+) giờ cho (\d+\/\d+) điểm\. Ước tính Dạo Việt; chưa gồm di chuyển, ăn uống, nghỉ, xếp hàng hoặc thời tiết\.$/, 'Estimated visits: $1 h for $2 stops. Allow extra time for travel, meals, rest, queues and weather.', '滞在目安：$2か所で$1時間。移動、食事、休憩、待ち時間、天候の影響は別です。', '$2곳 예상 체류 $1시간. 이동, 식사, 휴식, 대기, 날씨는 별도입니다.', '预计$2站共停留$1小时。请另留交通、用餐、休息、排队及天气影响的时间。'],
    [/^Đã gợi ý lịch (\d+) ngày: giữ (\d+) điểm tự chọn\/đã khoá, thêm (\d+) gợi ý\. (\d+) địa danh chưa xếp vì nhịp\/ngày, thời lượng hoặc lựa chọn vùng\. Cụm gần dùng pin tham khảo; không tính đường bộ hay thời gian di chuyển\.$/, 'Suggestion for $1 days: kept $2, added $3. $4 places left out based on pace, duration or region. Travel time and routes excluded.', '$1日間の提案：$2件を維持、$3件を追加。ペース・日程・地域により$4件は未配置。移動時間・経路は含みません。', '$1일 일정: $2곳 유지, $3곳 추가. 속도, 기간, 지역에 따라 $4곳 제외. 경로와 이동 시간은 별도입니다.', '$1天建议：保留$2站，新增$3站。因节奏、时长或地区未排入$4处。不含路线和交通时间。'],
    [/^Gợi ý tìm quanh cụm (.+): các pin tham khảo nằm trong ngưỡng 5 km đường thẳng quanh (.+)\. Đây chỉ là ước tính theo đường thẳng, không xác nhận đường bộ, cổng vào hay chỗ nghỉ\.$/, 'Search near $1. Pins are within 5 km of $2 in a straight line. Check routes, entrances and stays.', '$1周辺を検索。$2から直線5km以内です。経路、入口、宿を確認してください。', '$1 주변 검색. $2에서 직선 5km 이내입니다. 도로, 입구, 숙소를 확인하세요.', '搜索$1附近。距$2直线5公里以内，请核实路线、入口和住宿。'],
    [/^(?:Gợi ý · )?Gần (.+) · cụm (\d+) điểm$/, 'Near $1 · $2 stops', '$1周辺 · $2か所', '$1 근처 · $2곳', '$1附近 · $2站']
  ];

  function byPattern(text) {
    const list = (PATTERNS[lang] || []).concat(MORE_PATTERNS[lang] || []);
    if (!list.length) return undefined;
    /* Nhóm bắt được có thể là tên riêng ("Đà Lạt · 15 điểm dừng…"): dịch luôn
       phần tên nếu từ điển có, còn lại giữ nguyên. */
    const fill = (g) => {
      const hit = translateSegment(g);
      return hit === undefined ? g : hit;
    };
    const column = ['en', 'ja', 'ko', 'zh-Hans'].indexOf(lang) + 1;
    if (column && document.getElementById('trip-planner')) {
      for (const row of plannerPatterns) {
        const match = text.match(row[0]);
        if (match) return row[column].replace(/\$(\d)/g, (_, i) => fill(match[i]));
      }
    }
    for (const [re, out] of list) {
      const m = text.match(re);
      if (m) return out.replace(/\$(\d)/g, (w, i) => fill(m[Number(i)] || ''));
    }
    return undefined;
  }

  /* Tra một chuỗi: đúng nguyên văn → mẫu có số → nhãn kèm số đếm ở cuối. */
  function lookup(source) {
    const exact = dictLookup(source);
    if (exact !== undefined) return exact;
    // "12. Chợ đêm Đà Lạt": dịch phần sau số thứ tự, giữ nguyên số.
    const numbered = /^(\d+\.\s*)(\S.*)$/.exec(source);
    if (numbered) {
      const inner = translateSegment(numbered[2]);
      if (inner !== undefined) return numbered[1] + inner;
    }
    if (source.includes(' · ')) {
      const parts = source.split(' · ');
      const mapped = parts.map(part => dictLookup(part));
      if (mapped.every(part => part !== undefined)) return mapped.join(' · ');
    }
    const pat = byPattern(source);
    if (pat !== undefined) return pat;
    const counted = /^(.+?)\s*\((\d+)\)$/.exec(source);
    const countedLabel = counted ? translateSegment(counted[1]) : undefined;
    if (counted && countedLabel !== undefined) return countedLabel + ' (' + counted[2] + ')';
    const stacked = /^(.+?)\n(\d+)$/.exec(source);
    const label = stacked && dictLookup(stacked[1]);
    if (stacked && label !== undefined) return label + '\n' + stacked[2];
    return undefined;
  }

  /* t('câu tiếng Việt', {n: 3}) — trả về bản dịch, thay {n} nếu có. */
  function t(source, vars) {
    if (typeof source !== 'string') return source;
    if (lang === 'vi') return interpolate(source, vars);
    const hit = lookup(source);
    return interpolate(hit === undefined ? source : hit, vars);
  }
  function interpolate(value, vars) {
    if (!vars) return value;
    return value.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
  }

  function translateText(node) {
    const raw = node.nodeValue;
    if (!raw) return;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 600) return;
    const hit = lookup(trimmed);
    if (hit === undefined) return;
    if (!textOrigin.has(node)) textOrigin.set(node, raw);
    const lead = raw.match(/^\s*/)[0];
    const tail = raw.match(/\s*$/)[0];
    // Bản dịch trùng nguyên văn (tên riêng giữ nguyên) thì không ghi lại: ghi lại
    // đúng chuỗi cũ sẽ phát sinh mutation mới và có thể lặp vô hạn.
    if (lead + hit + tail === raw) return;
    node.nodeValue = lead + hit + tail;
  }

  function translateAttrs(el) {
    ATTRS.forEach((attr) => {
      const value = el.getAttribute && el.getAttribute(attr);
      if (!value) return;
      const hit = lookup(value.trim());
      if (hit === undefined || hit === value) return;
      let box = attrOrigin.get(el);
      if (!box) { box = {}; attrOrigin.set(el, box); }
      if (!(attr in box)) box[attr] = value;
      el.setAttribute(attr, hit);
    });
  }

  function walk(root) {
    if (!root) return;
    if (root.parentElement?.closest('[data-dv-raw], pre, textarea, [contenteditable]')) return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      // Ô nhập: chỉ dịch nhãn/phần giữ chỗ, không chạm vào chữ người dùng gõ.
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(root.tagName)) translateAttrs(root);
      if (SKIP_TAGS.has(root.tagName)) return;
      if (root.hasAttribute('data-dv-key')) applyKey(root);
      if (root.hasAttribute('data-dv-raw')) return;
      if (root.classList && root.classList.contains('dv-language')) return;
      translateAttrs(root);
    }
    if (root.querySelectorAll) root.querySelectorAll('input, textarea, select').forEach(translateAttrs);
    const doc = root.ownerDocument || root;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1) {
          if (SKIP_TAGS.has(node.tagName)) return NodeFilter.FILTER_REJECT;
          if (node.hasAttribute('data-dv-raw')) return NodeFilter.FILTER_REJECT;
          if (node.classList && (node.classList.contains('dv-language') || node.classList.contains('dv-own-language'))) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === 1) {
        translateAttrs(node);
        if (node.hasAttribute('data-dv-key')) applyKey(node);
      }
      else translateText(node);
      node = walker.nextNode();
    }
  }

  /* Tiêu đề có thẻ <em> bên trong: dịch cả câu nhưng giữ nhấn mạnh. */
  function applyKey(el) {
    const key = '__' + el.getAttribute('data-dv-key') + '__';
    const hit = dict()[key];
    if (hit === undefined) return;
    if (!htmlOrigin.has(el)) htmlOrigin.set(el, el.innerHTML);
    el.innerHTML = hit;
  }

  function restore() {
    // Trả toàn bộ câu đã dịch về tiếng Việt trước khi đổi ngôn ngữ.
    const doc = document;
    const description = doc.querySelector('meta[name="description"]');
    if (description && attrOrigin.has(description)) {
      description.content = attrOrigin.get(description).content;
      attrOrigin.delete(description);
    }
    const walker = doc.createTreeWalker(doc.body || doc.documentElement, NodeFilter.SHOW_TEXT, null);
    let node = walker.nextNode();
    while (node) {
      const original = textOrigin.get(node);
      if (original !== undefined) {
        node.nodeValue = original;
        textOrigin.delete(node);
      }
      node = walker.nextNode();
    }
    document.querySelectorAll('[aria-label], [title], [placeholder], [alt]').forEach((el) => {
      const box = attrOrigin.get(el);
      if (!box) return;
      Object.keys(box).forEach((attr) => el.setAttribute(attr, box[attr]));
      attrOrigin.delete(el);
    });
    htmlOrigin.forEach((html, el) => { el.innerHTML = html; });
    htmlOrigin.clear();
    if (titleOrigin.value !== null) {
      document.title = titleOrigin.value;
      titleOrigin.value = null;
    }
  }

  /* Trang chi tiết: tiêu đề dạng "<Tên> — <Vùng> | Dạo Việt". Tên địa danh là
     danh từ riêng nên giữ tiếng Việt, chỉ dịch phần vùng và khuôn tiêu đề. */
  function currentRegion() {
    if (location.pathname.includes('/dia-danh/dalat/')) return 'dalat';
    if (location.pathname.includes('/dia-danh/vung-tau/')) return 'vung-tau';
    /* Trang vỏ render phía client (diadanh.html?id=…, vung-tau-diem-den.html?id=…)
       không có vùng trong đường dẫn: đọc vùng do script chi tiết ghi lại. */
    return document.documentElement.getAttribute('data-region') || '';
  }

  function placeTitle(source) {
    const region = currentRegion();
    if (!region) return source;
    const template = dict().__title_place__;
    if (!template) return source;
    const name = source.split(' — ')[0];
    return template.replace('{place}', name).replace('{region}', dict()['__region_' + region + '__'] || '');
  }

  /* Script chi tiết tự đặt lại <title> sau khi render (tên địa danh + vùng).
     Gọi hàm này thay vì gán document.title để bản dịch vẫn đúng thứ tự:
     lưu nguyên bản tiếng Việt rồi dịch ngay theo ngôn ngữ đang chọn. */
  function setTitle(source) {
    if (typeof source !== 'string' || !source) return;
    titleOrigin.value = source;
    if (lang === 'vi') { document.title = source; return; }
    const hit = dict()[source];
    document.title = hit !== undefined ? hit : placeTitle(source);
  }

  function apply(next) {
    if (applying) return;
    applying = true;
    restore();
    lang = next;
    document.documentElement.lang = next === 'zh-Hans' ? 'zh-Hans' : next;
    document.documentElement.setAttribute('data-lang', next);
    loadFont(next === 'vi' ? '' : next);
    if (next !== 'vi') {
      if (titleOrigin.value === null) titleOrigin.value = document.title;
      const titleHit = dict()[titleOrigin.value];
      if (titleHit !== undefined) document.title = titleHit;
      else document.title = placeTitle(titleOrigin.value);
      walk(document.body);
      const desc = document.querySelector('meta[name="description"]');
      if (desc) translateAttrs(desc);
      // <meta content> không nằm trong ATTRS; dịch riêng nếu có bản dịch.
      if (desc) {
        const value = desc.getAttribute('content') || '';
        const hit = dict()[value.trim()];
        if (hit !== undefined) {
          attrOrigin.set(desc, { content: value });
          desc.content = hit;
        }
      }
    } else if (titleOrigin.value !== null) {
      document.title = titleOrigin.value;
      titleOrigin.value = null;
    }
    syncSwitcher();
    applying = false;
    document.dispatchEvent(new CustomEvent('dv:language', { detail: { lang } }));
  }

  /* ---------- ô chọn ngôn ngữ trên mọi trang ---------- */
  const SELECT_ID = 'dv-language-select';
  let selectEl = null;

  function syncSwitcher() {
    if (selectEl) selectEl.value = lang;
    if (selectEl) selectEl.setAttribute('aria-label', LANGS_UI[lang] || LANGS_UI.vi);
  }

  function mountSwitcher() {
    if (document.getElementById(SELECT_ID)) { selectEl = document.getElementById(SELECT_ID); syncSwitcher(); return; }
    const target = document.querySelector('.bar-actions, .topbar-actions, .topnav, .mast, .site-header, .vt-site-header, .vt-crumb-bar');
    if (!target) return;
    const label = document.createElement('label');
    label.className = 'dv-language dv-own-language';
    const icon = document.createElement('span');
    icon.className = 'dv-language-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '◎';
    const select = document.createElement('select');
    select.id = SELECT_ID;
    for (const [code, name] of LANGS) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      select.append(option);
    }
    select.value = lang;
    select.setAttribute('aria-label', LANGS_UI[lang] || LANGS_UI.vi);
    select.addEventListener('change', () => {
      const value = select.value;
      store(value);
      const url = new URL(location.href);
      if (value === 'vi') url.searchParams.delete('lang');
      else url.searchParams.set('lang', value);
      history.replaceState(history.state, '', url.href);
      apply(value);
    });
    label.append(icon, select);
    target.append(label);
    selectEl = select;
  }

  /* ---------- dịch nội dung sinh sau khi tải ---------- */
  function observe() {
    const observer = new MutationObserver((records) => {
      if (applying || lang === 'vi') return;
      applying = true;
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === 1 || node.nodeType === 3) walk(node);
        });
        if (record.type === 'characterData') walk(record.target);
        if (record.type === 'attributes' && record.target.nodeType === 1) translateAttrs(record.target);
      });
      applying = false;
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
  }

  function boot() {
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get('lang');
    const stored = readStored();
    lang = isLang(fromUrl) ? fromUrl : isLang(stored) ? stored : 'vi';
    if (fromUrl && fromUrl !== stored) store(fromUrl);
    mountSwitcher();
    if (lang !== 'vi') apply(lang); else syncSwitcher();
    observe();
  }

  window.DV_I18N = {
    get lang() { return lang; },
    t,
    translate: (source) => t(source),
    setTitle,
    apply,
    languages: LANGS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
