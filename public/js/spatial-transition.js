/* Dạo Việt — chuyển cảnh không gian (bản đồ ảnh ⇄ trang chi tiết).
 *
 * Nguyên tắc:
 *  - Một lớp phủ duy nhất, không iframe; ảnh thật của đúng góc nhìn được dùng
 *    cho cả hai chiều nên không có khung trắng hay ảnh lạ.
 *  - Một trạng thái duy nhất (phase) chặn bấm lặp; mọi hẹn giờ đều bị huỷ khi
 *    rời trang.
 *  - Đi 1,95 s; về 1,75 s. Giảm chuyển động: đi thẳng, không dựng lớp phủ.
 *  - Ảnh trang đích được tải trước; nếu quá hạn vẫn đi tiếp và để trang chi tiết
 *    tự xử lý lỗi mạng của nó (không giả vờ đã tải xong).
 */
(function () {
  'use strict';

  var MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STATE_KEY = 'dv:spatialReturn';
  var BACK_KEY = 'dv:returnToMap';
  var isDetail = document.body && document.body.classList.contains('vt-detail-page');
  var mapHost = document.getElementById('photo-map');
  var overlay = null;
  var phase = 'idle';
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function store(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* private mode */ } }
  function load(key) {
    try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (error) { return null; }
  }
  function drop(key) { try { sessionStorage.removeItem(key); } catch (error) { /* ignore */ } }
  function langSuffix() {
    try {
      var lang = localStorage.getItem('dao-viet.language');
      return lang && lang !== 'vi' ? '&lang=' + encodeURIComponent(lang) : '';
    } catch (error) { return ''; }
  }

  function preloadImage(src, timeout) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      var settled = false;
      var timer = setTimeout(function () { finish(null); }, timeout || 1200);
      function finish(value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      }
      img.onload = function () { finish(img); };
      img.onerror = function () { finish(null); };
      img.src = src;
      if (img.decode) img.decode().then(function () { finish(img); }, function () { /* onload/onerror xử lý */ });
    });
  }

  function buildOverlay(kicker, title, src, origin) {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'dv-spatial';
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML =
        '<div class="dv-spatial-scene"></div>' +
        '<div class="dv-spatial-veil"></div>' +
        '<div class="dv-spatial-copy"><p class="dv-spatial-kicker"></p><p class="dv-spatial-title"></p></div>';
      document.body.appendChild(overlay);
    }
    var scene = overlay.querySelector('.dv-spatial-scene');
    scene.style.backgroundImage = src ? 'url("' + encodeURI(src) + '")' : 'none';
    scene.style.transformOrigin = (origin ? origin.x * 100 : 50).toFixed(2) + '% ' + (origin ? origin.y * 100 : 50).toFixed(2) + '%';
    overlay.querySelector('.dv-spatial-kicker').textContent = kicker || '';
    overlay.querySelector('.dv-spatial-title').textContent = title || '';
    return overlay;
  }

  function teardown() {
    clearTimers();
    if (overlay) {
      overlay.classList.remove('is-on');
      var node = overlay;
      overlay = null;
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 320);
    }
    phase = 'idle';
  }

  /* ---------- Chiều đi: bản đồ → trang chi tiết ---------- */
  function enter(options) {
    if (!options || !options.href || phase !== 'idle') return;
    var place = options.place || {};
    var joiner = options.href.indexOf('?') === -1 ? '?' : '&';
    var href = options.href + joiner + 'from=photo-map' + langSuffix();

    store(STATE_KEY, {
      fromMap: true,
      id: place.id || '',
      name: place.name || '',
      src: options.scene ? options.scene.src : '',
      x: options.point ? options.point.x : 0.5,
      y: options.point ? options.point.y : 0.5
    });
    if (window.DV_PHOTO_MAP && typeof window.DV_PHOTO_MAP.saveState === 'function') window.DV_PHOTO_MAP.saveState();

    if (MOTION.matches) { location.assign(href); return; }

    phase = 'forward';
    var trigger = options.trigger;
    if (trigger) { trigger.setAttribute('aria-busy', 'true'); trigger.disabled = false; }

    var origin = { x: options.point ? options.point.x : 0.5, y: options.point ? options.point.y : 0.5 };
    if (trigger && trigger.getBoundingClientRect) {
      var rect = trigger.getBoundingClientRect();
      origin = {
        x: (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
        y: (rect.top + rect.height / 2) / Math.max(1, window.innerHeight)
      };
    }

    preloadImage(options.hero, 1100).then(function () {
      if (phase !== 'forward') return;
      var node = buildOverlay('Dạo Việt · Vũng Tàu', place.name || '', options.scene ? options.scene.src : '', origin);
      node.classList.add('is-forward');
      void node.offsetWidth;
      node.classList.add('is-on');
      later(function () {
        if (phase !== 'forward') return;
        if (trigger) trigger.removeAttribute('aria-busy');
        location.assign(href);
      }, 1950);
    });
  }

  /* ---------- Trang chi tiết: đến nơi ---------- */
  var arrivedViaMap = /[?&]from=photo-map/.test(location.search);
  var returnState = isDetail ? load(STATE_KEY) : null;
  var detailId = isDetail ? (document.body.dataset.placeId || new URLSearchParams(location.search).get('id')) : null;
  // Chỉ khôi phục khi đúng nơi đã mở từ bản đồ. Truy cập trực tiếp / từ danh sách
  // không được kéo về một trạng thái bản đồ cũ còn lưu trong sessionStorage.
  var linkedToMap = Boolean(returnState && (!returnState.id || returnState.id === detailId) &&
    (arrivedViaMap || (history.state && history.state.dvFromMap)));
  if (isDetail) {
    document.documentElement.classList.toggle('dv-from-map', arrivedViaMap);
    if (arrivedViaMap) { try { document.documentElement.style.backgroundColor = '#070c18'; } catch (error) { /* ignore */ } }

    function finishArrival() {
      document.documentElement.classList.add('dv-arrived');
      phase = 'idle';
      later(function () {
        document.documentElement.classList.remove('dv-from-map', 'dv-arrived');
        document.documentElement.style.backgroundColor = '';
      }, 760);
      var heading = document.getElementById('detail-title');
      if (heading && arrivedViaMap) {
        heading.setAttribute('tabindex', '-1');
        try { heading.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
      }
      if (arrivedViaMap) {
        try {
          var url = new URL(location.href);
          url.searchParams.delete('from');
          history.replaceState({ ...(history.state || {}), dvFromMap: linkedToMap }, '', url.pathname + (url.search || '') + url.hash);
        } catch (error) { /* ignore */ }
      }
    }

    if (arrivedViaMap && !MOTION.matches) {
      var hero = document.querySelector('.dv-detail-image img, .vtd-hero img');
      var ready = window.addEventListener ? new Promise(function (resolve) {
        var heroLoaded = hero && hero.complete ? Promise.resolve() : preloadImage(hero ? hero.currentSrc || hero.src : '', 900);
        var pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (done) {
          window.addEventListener('load', done, { once: true });
        });
        Promise.all([heroLoaded, pageLoaded]).then(resolve);
        setTimeout(resolve, 1400);
      }) : Promise.resolve();
      ready.then(function () { requestAnimationFrame(finishArrival); });
    } else {
      document.documentElement.classList.remove('dv-from-map');
      document.documentElement.style.backgroundColor = '';
      if (arrivedViaMap) finishArrival();
    }

    /* Nút trở về ở đầu trang: chạy ngược rồi mới rời trang. */
    var back = document.getElementById('detail-return');
    if (back && linkedToMap) {
      back.setAttribute('href', 'vung-tau.html#ban-do');
      back.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        if (phase !== 'idle' || MOTION.matches) { store(BACK_KEY, true); return; }
        event.preventDefault();
        phase = 'back';
        store(BACK_KEY, true);
        var node = buildOverlay('Dạo Việt · Vũng Tàu', returnState ? returnState.name : '', returnState ? returnState.src : '', { x: returnState ? returnState.x : 0.5, y: returnState ? returnState.y : 0.5 });
        node.classList.add('is-back');
        void node.offsetWidth;
        node.classList.add('is-on');
        later(function () {
          if (history.state && history.state.dvFromMap) history.back();
          else location.assign('vung-tau.html#ban-do');
        }, 1750);
      });
    }
  }

  /* ---------- Trở lại bản đồ ---------- */
  if (mapHost) {
    var returning = load(BACK_KEY);
    if (returning) {
      drop(BACK_KEY);
      later(function () {
        var target = document.getElementById('ban-do');
        if (target && !location.hash) target.scrollIntoView({ block: 'start', behavior: 'auto' });
        var active = window.DV_PHOTO_MAP && window.DV_PHOTO_MAP.activeId;
        if (active) {
          var node = mapHost.querySelector('[data-place="' + active + '"]');
          if (node) { try { node.focus({ preventScroll: true }); } catch (error) { /* ignore */ } }
        }
      }, 0);
    }
  }

  window.addEventListener('pagehide', function () { clearTimers(); });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      teardown();
      document.documentElement.classList.remove('dv-from-map', 'dv-arrived');
    }
  });

  window.DV_SPATIAL = { enter: enter, get phase() { return phase; } };
}());
