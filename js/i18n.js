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
      [/^Ngày (\d+)$/, 'Day $1'], [/^NGÀY (\d+)$/, 'DAY $1'],
      [/^(\d+) điểm$/, '$1 stops'], [/^(\d+) đêm$/, '$1 nights'], [/^(\d+) ngày$/, '$1 days'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, 'No stops yet · $1 days'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2 days · $3 people'],
      [/^(\d+) người$/, '$1 people'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, 'Preparing the journey… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, 'PLACE $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, 'Stop $1/$2']
    ],
    'zh-Hans': [
      [/^Ngày (\d+)$/, '第 $1 天'], [/^NGÀY (\d+)$/, '第 $1 天'],
      [/^(\d+) điểm$/, '$1 个点'], [/^(\d+) đêm$/, '$1 晚'], [/^(\d+) ngày$/, '$1 天'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '尚无停留点 · $1 天'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2 天 · $3 人'],
      [/^(\d+) 人$/, '$1 人'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '正在准备旅程… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, '地点 $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '第 $1/$2 站']
    ],
    ko: [
      [/^Ngày (\d+)$/, '$1일차'], [/^NGÀY (\d+)$/, '$1일차'],
      [/^(\d+) điểm$/, '$1곳'], [/^(\d+) đêm$/, '$1박'], [/^(\d+) ngày$/, '$1일'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '장소 없음 · $1일'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2일 · $3명'],
      [/^(\d+)명$/, '$1명'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '여정 준비 중… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, '장소 $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '$1/$2 지점']
    ],
    ja: [
      [/^Ngày (\d+)$/, '$1日目'], [/^NGÀY (\d+)$/, '$1日目'],
      [/^(\d+) điểm$/, '$1か所'], [/^(\d+) đêm$/, '$1泊'], [/^(\d+) ngày$/, '$1日'],
      [/^Chưa có điểm dừng · (\d+) ngày$/, '立ち寄り先なし · $1日'],
      [/^(.+) · (\d+) ngày · (\d+) người$/, '$1 · $2日 · $3人'],
      [/^(\d+)人$/, '$1人'],
      [/^Đang chuẩn bị hành trình… (\d+)%$/, '旅を準備中… $1%'],
      [/^ĐỊA DANH (\d+) \/ (\d+)$/, 'スポット $1 / $2'],
      [/^Điểm (\d+)\/(\d+) · .+$/, '$1/$2 地点']
    ]
  };
  function byPattern(text) {
    const list = PATTERNS[lang];
    if (!list) return undefined;
    for (const [re, out] of list) {
      const m = text.match(re);
      if (m) return out.replace(/\$(\d)/g, (w, i) => m[Number(i)] || '');
    }
    return undefined;
  }

  /* t('câu tiếng Việt', {n: 3}) — trả về bản dịch, thay {n} nếu có. */
  function t(source, vars) {
    if (typeof source !== 'string') return source;
    if (lang === 'vi') return interpolate(source, vars);
    const hit = dict()[source];
    if (hit === undefined) {
      const pat = byPattern(source);
      if (pat !== undefined) return interpolate(pat, vars);
    }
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
    if (!trimmed || trimmed.length > 240) return;
    const hit = dict()[trimmed] !== undefined ? dict()[trimmed] : byPattern(trimmed);
    if (hit === undefined) return;
    if (!textOrigin.has(node)) textOrigin.set(node, raw);
    const lead = raw.match(/^\s*/)[0];
    const tail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + hit + tail;
  }

  function translateAttrs(el) {
    ATTRS.forEach((attr) => {
      const value = el.getAttribute && el.getAttribute(attr);
      if (!value) return;
      const hit = dict()[value.trim()];
      if (hit === undefined) return;
      let box = attrOrigin.get(el);
      if (!box) { box = {}; attrOrigin.set(el, box); }
      if (!(attr in box)) box[attr] = value;
      el.setAttribute(attr, hit);
    });
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (SKIP_TAGS.has(root.tagName)) return;
      if (root.hasAttribute('data-dv-key')) applyKey(root);
      if (root.hasAttribute('data-dv-raw')) return;
      if (root.classList && root.classList.contains('dv-language')) return;
      translateAttrs(root);
    }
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
  function placeTitle(source) {
    const region = location.pathname.includes('/dia-danh/dalat/') ? 'dalat'
      : location.pathname.includes('/dia-danh/vung-tau/') ? 'vung-tau' : '';
    if (!region) return source;
    const template = dict().__title_place__;
    if (!template) return source;
    const name = source.split(' — ')[0];
    return template.replace('{place}', name).replace('{region}', dict()['__region_' + region + '__'] || '');
  }

  function apply(next) {
    if (applying) return;
    applying = true;
    restore();
    lang = next;
    document.documentElement.lang = next === 'zh-Hans' ? 'zh-Hans' : next;
    document.documentElement.setAttribute('data-lang', next);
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
        if (hit !== undefined) desc.setAttribute('content', hit);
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
      history.replaceState(null, '', url.href);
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
        if (record.type === 'characterData' && record.target.nodeType === 3) translateText(record.target);
      });
      applying = false;
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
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
    apply,
    languages: LANGS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
