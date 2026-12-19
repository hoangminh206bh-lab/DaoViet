/* Ngôn ngữ trên các trang tiếng Việt.
 *
 * - Ghi nhớ lựa chọn (localStorage) và phản ánh đúng trong ô chọn.
 * - Khi chọn ngôn ngữ khác, mở bản hướng dẫn dịch tương ứng với đúng ngữ cảnh
 *   (vùng, địa danh, planner, liên hệ) — không dùng dịch máy từng từ.
 * - Trang tiếng Việt chưa dịch xong thì nói rõ, kèm lối mở bản dịch; không giả vờ
 *   đã dịch toàn bộ website.
 */
(() => {
  'use strict';

  const KEY = 'dao-viet.language';
  const LANGS = [['vi', 'Tiếng Việt'], ['en', 'English'], ['zh-Hans', '简体中文'], ['ko', '한국어'], ['ja', '日本語']];
  const NOTES = {
    en: ['English selected', 'This page is still in Vietnamese.', 'Open the English guide'],
    'zh-Hans': ['已选择简体中文', '此页面仍为越南语。', '打开中文指南'],
    ko: ['한국어 선택됨', '이 페이지는 아직 베트남어입니다.', '한국어 안내 열기'],
    ja: ['日本語を選択中', 'このページはまだベトナム語です。', '日本語ガイドを開く']
  };

  const path = location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const selectId = 'dv-language-select';
  const target = document.querySelector('.bar-actions, .topbar-actions, .topnav, .mast, .site-header, .vt-site-header, .vt-crumb-bar');
  if (!target || document.getElementById(selectId)) return;

  const q = new URLSearchParams(location.search);
  const params = new URLSearchParams();
  const known = {
    dalat: ['xuanhuong', 'lamvien', 'langbiang', 'caudat', 'ga', 'dinh', 'datanla', 'thunglungtinhyeu', 'truclam', 'tuyenlam', 'vuonhoa', 'nhathotho', 'linhphuoc', 'domainemarie', 'chodem'],
    'vung-tau': ['bai-sau', 'thap-quang-truong-tam-thang', 'bach-dinh', 'bai-truoc', 'hai-dang-vung-tau', 'mui-nghinh-phong', 'tuong-chua-kito-vua', 'dinh-than-thang-tam']
  };
  // Generated pages have stable data-place-id and a project-root base URL.
  let region = location.pathname.includes('/dia-danh/dalat/') ? 'dalat' : location.pathname.includes('/dia-danh/vung-tau/') ? 'vung-tau' : null;
  if (path === 'diadanh.html') region = 'dalat';
  if (path === 'vung-tau-diem-den.html') region = 'vung-tau';
  const place = document.body.dataset.placeId || q.get('id');
  if (region && known[region].includes(place)) { params.set('region', region); params.set('place', place); }
  else if (path === 'dalat.html' || path === 'vung-tau.html') { params.set('region', path.replace('.html', '')); }
  else if (path === 'dalat-3d.html') { params.set('view', 'three'); }
  else if (path === 'hanh-trinh-ven-bien.html' || path === 'vung-tau-3d.html') { params.set('view', 'coastal'); }
  else if (path === 'lap-ke-hoach.html') { params.set('view', 'planner'); }
  else if (path === 'lienhe.html' || path === 'lienhe-thanhcong.html') { params.set('view', 'contact'); }

  let stored = 'vi';
  try { stored = localStorage.getItem(KEY) || 'vi'; } catch (error) { stored = 'vi'; }
  const queryLang = q.get('lang');
  let current = queryLang && LANGS.some(([value]) => value === queryLang) ? queryLang : stored;
  if (!LANGS.some(([value]) => value === current)) current = 'vi';

  const label = document.createElement('label');
  label.className = 'dv-language';
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '◎';
  const select = document.createElement('select');
  select.id = selectId;
  select.setAttribute('aria-label', 'Ngôn ngữ / Language');
  for (const [value, name] of LANGS) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = name;
    select.append(option);
  }
  select.value = current;
  select.addEventListener('change', () => {
    const value = select.value;
    try {
      if (value === 'vi') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, value);
    } catch (error) { /* chế độ riêng tư */ }
    if (value === 'vi') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      location.href = url.href;
      return;
    }
    params.set('lang', value);
    const url = new URL('international.html', document.baseURI);
    url.search = params.toString();
    location.href = url.href;
  });
  label.append(icon, select);
  target.append(label);

  /* Trang tiếng Việt chưa dịch: nói rõ thay vì giả vờ. Chỉ hiện khi người dùng
     đã chọn ngôn ngữ khác trên trang này. */
  if (current !== 'vi' && NOTES[current] && !document.body.classList.contains('intl-page')) {
    const copy = NOTES[current];
    const note = document.createElement('p');
    note.className = 'dv-language-note';
    note.lang = current;
    const strong = document.createElement('strong');
    strong.textContent = copy[0];
    const text = document.createTextNode(' · ' + copy[1] + ' ');
    const link = document.createElement('a');
    link.href = 'international.html?' + params.toString() + (params.toString() ? '&' : '') + 'lang=' + current;
    link.textContent = copy[2];
    note.append(strong, text, link);
    const main = document.querySelector('main');
    if (main && main.firstElementChild) main.insertBefore(note, main.firstElementChild);
    else if (main) main.append(note);
    else document.body.insertBefore(note, document.body.firstChild);
  }
})();
