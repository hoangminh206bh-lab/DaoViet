/* Bộ truy xuất thống nhất cho các từ điển dịch của Dạo Việt.
 *
 * Bốn tệp dữ liệu dịch đang tồn tại song song vì lịch sử phát triển:
 *   - data/i18n-strings.js   : nhãn ngắn dùng chung toàn site
 *   - data/i18n-pages.js     : chuỗi theo trang, kể cả tên nhóm và số đếm
 *   - data/place-content.js  : bản dịch nội dung dài theo từng địa danh
 *   - data/international-guide.js : bản rút gọn cho khách quốc tế
 *
 * Tệp này KHÔNG thay bốn từ điển trên và không tự dịch gì; nó chỉ gom chúng
 * lại sau một giao diện duy nhất để nơi gọi không phải biết chuỗi nằm ở tệp nào.
 * Thứ tự ưu tiên: bản dịch riêng của địa danh trước, rồi chuỗi trang, rồi nhãn
 * dùng chung. Không có bản dịch thì trả về null để nơi gọi giữ nguyên tiếng Việt.
 */
(function () {
  'use strict';

  var LANGS = ['vi', 'en', 'zh-Hans', 'ko', 'ja'];

  function readLang() {
    if (window.DV_I18N && window.DV_I18N.lang) return window.DV_I18N.lang;
    var fromUrl = '';
    try { fromUrl = new URLSearchParams(location.search).get('lang') || ''; } catch (e) { fromUrl = ''; }
    if (LANGS.indexOf(fromUrl) >= 0) return fromUrl;
    var stored = '';
    try { stored = localStorage.getItem('dao-viet.language') || ''; } catch (e) { stored = ''; }
    return LANGS.indexOf(stored) >= 0 ? stored : 'vi';
  }

  /* Các nguồn phẳng (chuỗi tiếng Việt -> bản dịch) theo thứ tự ưu tiên. */
  function flatSources() {
    var sources = [];
    if (window.DV_PLACE_CONTENT) sources.push({ name: 'place-content', map: window.DV_PLACE_CONTENT });
    if (window.DV_I18N_PAGES) sources.push({ name: 'i18n-pages', map: window.DV_I18N_PAGES });
    if (window.DV_I18N_STRINGS) sources.push({ name: 'i18n-strings', map: window.DV_I18N_STRINGS });
    return sources;
  }

  function mapFor(source, lang, placeId) {
    var map = source.map;
    if (!map) return null;
    /* place-content được chia theo địa danh: { placeId: { lang: { vi: translation } } } */
    if (placeId && map[placeId] && map[placeId][lang]) return map[placeId][lang];
    /* hai từ điển còn lại chia theo ngôn ngữ: { lang: { vi: translation } } */
    if (map[lang]) return map[lang];
    return null;
  }

  function lookup(text, placeId) {
    if (!text) return null;
    var key = String(text).trim();
    if (!key) return null;
    var lang = readLang();
    if (lang === 'vi') return null;
    var sources = flatSources();
    for (var i = 0; i < sources.length; i += 1) {
      var map = mapFor(sources[i], lang, placeId);
      if (!map) continue;
      if (Object.prototype.hasOwnProperty.call(map, key) && typeof map[key] === 'string' && map[key].trim()) return map[key];
    }
    return null;
  }

  /* Hợp nhất mọi nguồn cho một địa danh: dùng cho bộ thay chữ quét cả trang. */
  function merged(placeId) {
    var lang = readLang();
    var out = {};
    if (lang === 'vi') return out;
    var sources = flatSources();
    /* duyệt từ ưu tiên thấp tới cao để nguồn ưu tiên cao ghi đè */
    for (var i = sources.length - 1; i >= 0; i -= 1) {
      var map = mapFor(sources[i], lang, placeId);
      if (!map) continue;
      for (var key in map) {
        if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
        var value = map[key];
        if (typeof value === 'string' && value.trim()) out[key] = value;
      }
    }
    return out;
  }

  function coverage() {
    var out = {};
    for (var i = 0; i < LANGS.length; i += 1) {
      var lang = LANGS[i];
      var count = 0;
      var sources = flatSources();
      for (var s = 0; s < sources.length; s += 1) {
        var map = mapFor(sources[s], lang, null);
        if (map) count += Object.keys(map).length;
      }
      out[lang] = count;
    }
    return out;
  }

  window.DV_TRANSLATIONS = {
    langs: LANGS.slice(),
    lang: readLang,
    lookup: lookup,
    merged: merged,
    coverage: coverage
  };
})();
