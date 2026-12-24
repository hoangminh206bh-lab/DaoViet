/* Nội dung dài của trang địa danh, dịch theo từng địa danh.
 *
 * data/place-content.js giữ bản dịch dạng "câu tiếng Việt" -> "bản dịch" cho
 * từng địa danh và từng ngôn ngữ. Tệp này thay chữ ngay trong trang đã render
 * (cả trang Đà Lạt lẫn Vũng Tàu, vì hai bên dùng bộ render khác nhau) và trả lại
 * nguyên bản khi người đọc quay về tiếng Việt.
 */
(function () {
  'use strict';

  var originals = new Map(); // node/attr -> giá trị gốc
  var ATTRS = ['alt', 'title', 'aria-label'];
  var off = false;

  function currentLang() {
    if (window.DV_I18N) return window.DV_I18N.lang;
    var stored = '';
    try { stored = localStorage.getItem('dao-viet.language') || ''; } catch (e) { stored = ''; }
    var url = new URLSearchParams(location.search).get('lang');
    return url || stored || 'vi';
  }

  function restore() {
    originals.forEach(function (value, key) {
      if (key.nodeType === 3) key.nodeValue = value;
      else if (key.el && key.el.isConnected) key.el.setAttribute(key.attr, value);
    });
    originals.clear();
  }

  function replaceText(node, value) {
    var raw = node.nodeValue;
    var trimmed = raw.trim();
    if (!trimmed) return;
    var lead = raw.match(/^\s*/)[0];
    var tail = raw.match(/\s*$/)[0];
    originals.set(node, raw);
    node.nodeValue = lead + value + tail;
  }

  function walk(map) {
    var root = document.getElementById('main-content') || document.querySelector('main') || document.body;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (node) {
        if (node.nodeType === 1) {
          return /^(SCRIPT|STYLE|CODE|PRE)$/.test(node.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var node = walker.nextNode();
    while (node) {
      if (node.nodeType === 3) {
        var text = node.nodeValue.trim();
        var hit = map[text];
        // Bộ chọn điểm dừng của tour 3D đánh số "1. Tên địa danh": dịch phần tên,
        // giữ nguyên số thứ tự.
        if (hit === undefined) {
          var numbered = /^(\d+\.\s*)(.+)$/.exec(text);
          if (numbered && map[numbered[2]] !== undefined) hit = numbered[1] + map[numbered[2]];
        }
        // Chú thích ảnh dạng "Tên địa danh · Ảnh tư liệu 2012": dịch phần tên.
        if (hit === undefined) {
          for (var n = 0; n < prefixNames.length; n += 1) {
            var vi = prefixNames[n][0];
            if (text.indexOf(vi + ' · ') === 0) {
              hit = prefixNames[n][1] + text.slice(vi.length);
              break;
            }
          }
        }
        if (hit !== undefined) replaceText(node, hit);
      } else if (node.nodeType === 1) {
        for (var i = 0; i < ATTRS.length; i += 1) {
          var attr = ATTRS[i];
          var value = node.getAttribute && node.getAttribute(attr);
          if (value && map[value.trim()] !== undefined) {
            originals.set({ el: node, attr: attr }, value);
            node.setAttribute(attr, map[value.trim()]);
          }
        }
      }
      node = walker.nextNode();
    }
  }

  /* Chuỗi dùng chung (tên nhóm, nhãn, số đếm) nằm ở data/i18n-pages.js và
     data/i18n-strings.js. Trang chi tiết cần cả những chuỗi ấy, nên lấy chúng
     qua bộ truy xuất thống nhất js/i18n-registry.js khi có; nếu không có thì
     vẫn chạy như trước. Bản dịch riêng của địa danh luôn được ưu tiên. */
  function detailMap(id, lang) {
    var own = window.DV_PLACE_CONTENT && window.DV_PLACE_CONTENT[id] && window.DV_PLACE_CONTENT[id][lang];
    var merged = {};
    var registry = window.DV_TRANSLATIONS;
    if (registry && typeof registry.merged === 'function') merged = registry.merged(id) || {};
    Object.keys(own || {}).forEach(function (key) { merged[key] = own[key]; });
    return Object.keys(merged).length ? merged : own || null;
  }

  /* Trang danh sách, tour 3D và bản đồ không gắn với một địa danh duy nhất,
     nên gộp bản dịch của mọi địa danh lại. Thêm cả tên địa danh đã dịch
     (data/international-guide.js) để thẻ địa danh không còn tên tiếng Việt.
     Trang chi tiết vẫn chỉ dùng gói của chính nó để phần tên hiển thị đúng. */
  var prefixNames = [];   // [[tên tiếng Việt, bản dịch]] cho chú thích "Tên · Ảnh tư liệu 2012"

  function mergedMap(lang) {
    var out = Object.create(null);
    prefixNames = [];
    var all = window.DV_PLACE_CONTENT || {};
    Object.keys(all).forEach(function (pid) {
      var pack = all[pid] && all[pid][lang];
      if (pack) Object.keys(pack).forEach(function (k) { out[k] = pack[k]; });
    });
    var guide = window.DV_INTERNATIONAL && window.DV_INTERNATIONAL.places;
    if (!guide) return out;
    // Tên tiếng Việt lấy từ dữ liệu hai vùng (mỗi trang chỉ nạp dữ liệu vùng mình).
    var viNames = Object.create(null);
    var addNames = function (list) {
      (list || []).forEach(function (place) {
        if (place && place.id && place.name) viNames[place.id] = place.name;
      });
    };
    addNames(window.DA_LAT_DETAILS);
    var vt = window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
    addNames(vt && vt.places);
    var hg = window.DAO_VIET_HA_GIANG && window.DAO_VIET_HA_GIANG.HA_GIANG_DATA;
    addNames(hg && hg.places);
    var pt = window.DAO_VIET_PHAN_THIET && window.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA;
    addNames(pt && pt.places);
    Object.keys(guide).forEach(function (pid) {
      var entry = guide[pid] && guide[pid][lang];
      var name = entry && entry[0];
      // Tên gốc: ưu tiên dữ liệu vùng đang nạp, sau đó tới mục `vi` của chính
      // data/international-guide.js (trang chủ, tour 3D không nạp dữ liệu vùng).
      var vi = viNames[pid] || (guide[pid].vi && guide[pid].vi[0]);
      if (!name || !vi || vi === name) return;
      out[vi] = name;
      prefixNames.push([vi, name]);
    });
    prefixNames.sort(function (a, b) { return b[0].length - a[0].length; });
    return out;
  }

  /* Chỉ trả nguyên bản khi đổi ngôn ngữ. Chạy lại nhiều lần (thẻ địa danh dựng
     sau khi tải) chỉ dịch những câu còn là tiếng Việt, nên không ghi đè lẫn
     nhau với bộ dịch giao diện và không sinh vòng lặp thay chữ. */
  var appliedLang = null;

  function apply() {
    if (off) return;
    var id = document.body && document.body.dataset ? document.body.dataset.placeId : '';
    var lang = currentLang();
    if (!lang) return;
    if (lang !== appliedLang) {
      restore();
      appliedLang = lang;
    }
    if (lang === 'vi') return;
    var map = id ? detailMap(id, lang) : mergedMap(lang);
    if (!map) return;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { walk(map); });
      return;
    }
    walk(map);
  }

  /* Nhiều trang (danh sách, tour 3D, bản đồ) dựng thẻ địa danh sau khi trang
     tải xong, nên theo dõi DOM thay vì chỉ chạy một lần. Tạm ngắt theo dõi
     trong lúc thay chữ để chính việc thay chữ không kích hoạt vòng lặp. */
  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = 0;
      apply();
    }, 120);
  }
  var observer = null;
  if (window.MutationObserver) {
    observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i += 1) {
        if (records[i].addedNodes && records[i].addedNodes.length) { schedule(); return; }
      }
    });
  }

  function run() {
    if (observer) observer.disconnect();
    apply();
    if (observer && document.body) observer.observe(document.body, { childList: true, subtree: true });
  }

  // Hai bộ render dựng nội dung bằng JS sau khi trang tải xong.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', run);
  document.addEventListener('dv:language', run);
  // Nội dung có thể được dựng lại khi danh sách yêu thích thay đổi.
  document.addEventListener('dv:favorites', run);
})();
