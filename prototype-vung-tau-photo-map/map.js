/* Panorama V6 — một không gian, điều hướng bằng vuốt / mũi tên / bàn phím.
 *
 * Không còn danh sách địa danh trong khung bản đồ. Các điểm có neo là điểm
 * chuyển camera; địa danh không có neo mở từ danh mục 14 điểm ngoài bản đồ.
 * Kéo ảnh đang zoom là pan, hai ngón là pinch — cả hai đều không đổi điểm.
 */
(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const data = window.DAO_VIET_VUNG_TAU?.VUNG_TAU_DATA;
  const spaces = window.DAO_VIET_PHOTO_SPACES || {};
  const i18n = window.DAO_VIET_PREVIEW_I18N || { lang: 'vi', t: (key) => key, apply: () => {} };
  const t = i18n.t;
  let request = 0;
  const preloads = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = get('viewport');
  const camera = get('camera');
  const photo = get('panorama');
  const stage = get('photo-map');
  const reset = get('reset-view');
  const card = get('place-card');
  const detailLink = get('detail-link');
  const allButtons = [];
  const markerButtons = [];
  let space = null;
  let anchors = [];
  let index = 0;
  let current = null;
  let renderedDetailImage = null;
  let available = false;
  const shell = window.DAO_VIET_SPATIAL_SHELL;
  let entering = false;
  const stateParams = new URLSearchParams(location.search);
  const savedView = (stateParams.get('view') || '').split(',').map(Number);
  const initialState = history.state?.dvPhotoMap || {
    place: stateParams.get('place'),
    y: stateParams.has('y') ? Number(stateParams.get('y')) : null,
    manual: savedView.length === 3 && savedView.every(Number.isFinite)
      ? { zoom: savedView[0], x: savedView[1], y: savedView[2] } : null
  };
  const plainClick = (event) => !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const webLink = (label, href) => {
    try {
      const url = new URL(href);
      if (url.protocol !== 'https:') return document.createTextNode(label);
      const link = create('a', '', label);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    } catch { return document.createTextNode(label); }
  };
  const placeMedia = (place) => (place.media || []).find((item) => item.rightsStatus === 'approved' && item.file);
  const pointOf = (id) => {
    const p = space?.points && Object.hasOwn(space.points, id) ? space.points[id] : null;
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return null;
    return p;
  };
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(value, hi));
  let cameraFrame;
  let manual = null;
  const centerWithin = (size, length, proposed) => length <= size ? (size - length) * 0.5 : clamp(proposed, size - length, 0);

  function preload(src) {
    if (preloads.has(src)) return preloads.get(src);
    const promise = new Promise((resolve) => {
      const img = new Image();
      const finish = (value) => { clearTimeout(timer); resolve(value); };
      const timer = setTimeout(() => finish(null), 5000);
      img.onerror = () => finish(null);
      img.src = src;
      if (typeof img.decode === 'function') img.decode().then(() => finish(img), () => finish(null));
      else if (img.complete) finish(img.naturalWidth ? img : null);
      else img.onload = () => finish(img);
    });
    preloads.set(src, promise);
    promise.then((img) => { if (!img) preloads.delete(src); });
    return promise;
  }

  /* ---------- camera ---------- */
  function frame(immediate = false, gesture = false) {
    if (!available) return;
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h) return;
    const fit = Math.min(w / photo.naturalWidth, h / photo.naturalHeight);
    const sw = photo.naturalWidth * fit, sh = photo.naturalHeight * fit;
    const p = current && pointOf(current.id);
    const max = clamp(1.10 / fit, 1, 2.2);
    // Mức thu nhỏ vừa đủ phủ kín khung (không hở viền) nhưng giữ được nhiều ảnh nhất:
    // ảnh 2:1 cần ~1.34, ảnh 16:9 chỉ cần ~1.20 nên hai neo ở hai bãi vẫn nằm trong khung khi mở trang.
    const coverZoom = Math.max(w / photo.naturalWidth, h / photo.naturalHeight) / fit;
    const homeZoom = clamp(coverZoom * 1.001, 1, max);
    const zoom = clamp(manual?.zoom ?? (p ? homeZoom : 1), 1, max);
    const fx = manual?.x ?? p?.x ?? 0.5, fy = manual?.y ?? p?.y ?? 0.5;
    const tx = centerWithin(w, sw * zoom, w * 0.5 - fx * sw * zoom);
    const ty = centerWithin(h, sh * zoom, h * 0.5 - fy * sh * zoom);
    cameraFrame = { w, h, sw, sh, tx, ty, zoom, max };
    if (immediate) camera.classList.add('no-transition');
    get('zoom-in').disabled = zoom >= max - 0.001;
    get('zoom-out').disabled = zoom <= 1.001;
    reset.disabled = !current && zoom <= 1.001;
    camera.style.setProperty('--scene-w', sw + 'px');
    camera.style.setProperty('--scene-h', sh + 'px');
    camera.style.setProperty('--shift-x', tx + 'px');
    camera.style.setProperty('--shift-y', ty + 'px');
    camera.style.setProperty('--zoom', zoom);
    camera.style.setProperty('--pin-zoom', 1 / zoom);
    stage.classList.toggle('has-focus', Boolean(p));
    for (const { button, point } of markerButtons) {
      const px = point.x * sw * zoom + tx;
      const py = point.y * sh * zoom + ty;
      const nearEdge = px < button.offsetWidth / 2 + 5 || px > w - button.offsetWidth / 2 - 5 || py < 29 || py > h - 29;
      const entirelyOutside = px < 0 || px > w || py < 0 || py > h;
      button.classList.toggle('pin-outside', entirelyOutside);
      button.classList.toggle('pin-icon-only', nearEdge && (px < 91 || px > w - 91));
      button.classList.toggle('pin-below', py < 40);
      button.classList.toggle('pin-above', py > h - 31);
      button.classList.toggle('pin-right', px < 26);
      button.classList.toggle('pin-left', px > w - 26);
      button.tabIndex = entirelyOutside ? -1 : 0;
      button.setAttribute('aria-hidden', String(entirelyOutside));
    }
    if (immediate && !gesture) requestAnimationFrame(() => requestAnimationFrame(() => camera.classList.remove('no-transition')));
  }

  function zoomAt(z, px, py, immediate = false, imagePoint = null) {
    const f = cameraFrame;
    if (!f) return;
    z = clamp(z, 1, f.max);
    px ??= f.w * 0.5;
    py ??= f.h * 0.5;
    const x = imagePoint?.x ?? (px - f.tx) / (f.sw * f.zoom);
    const y = imagePoint?.y ?? (py - f.ty) / (f.sh * f.zoom);
    const tx = centerWithin(f.w, f.sw * z, px - x * f.sw * z);
    const ty = centerWithin(f.h, f.sh * z, py - y * f.sh * z);
    manual = { zoom: z, x: (f.w * 0.5 - tx) / (f.sw * z), y: (f.h * 0.5 - ty) / (f.sh * z) };
    frame(immediate, immediate);
  }

  /* ---------- thẻ địa danh ---------- */
  function announce(message) {
    get('map-announcement').textContent = message;
  }

  function renderCard(withImage = true) {
    if (!current) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    get('place-group').textContent = data.groups.find((group) => group.id === current.groupIds[0])?.name || 'Vũng Tàu';
    get('place-title').textContent = current.name;
    get('place-summary').textContent = current.content.introduction;
    get('place-counter').textContent = t('counter', { n: index + 1, total: anchors.length });
    detailLink.href = destinationFor(current).href;
    const planner = new URL('../lap-ke-hoach.html', document.baseURI);
    planner.searchParams.set('add', 'vung-tau:' + current.id);
    get('planner-link').href = planner.href;
    const favorite = window.DAO_VIET_FAVORITES?.createButton({ regionId: 'vung-tau', placeId: current.id, name: current.name }, 'action');
    get('favorite-slot').replaceChildren(...(favorite ? [favorite] : []));
    if (withImage) {
      const media = placeMedia(current);
      const image = media ? get('place-img') : null;
      get('place-image').hidden = !media;
      get('place-image-error').hidden = true;
      if (media) {
        image.onerror = () => {
          get('place-image').hidden = true;
          get('place-image-error').hidden = false;
        };
        image.src = '../' + media.file;
        image.alt = media.alt || current.name;
        const credit = get('place-credit');
        credit.replaceChildren(webLink(media.author || 'Nguồn ảnh', media.sourceUrl));
        if (media.license) credit.append(' · ', webLink(media.license, media.licenseUrl));
        if (media.year) credit.append(' · ' + media.year);
      }
    }
    for (const button of allButtons) {
      const isCurrent = button.dataset.place === current.id;
      button.setAttribute('aria-pressed', String(isCurrent));
      if (isCurrent) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }

  function goTo(next, opts = {}) {
    if (!anchors.length) return;
    index = ((next % anchors.length) + anchors.length) % anchors.length;
    current = anchors[index];
    if (!opts.keepManual) manual = null;
    renderCard(opts.withImage !== false);
    if (opts.immediate) frame(true);
    else frame();
    if (!opts.silent) announce(t('announce', { name: current.name, n: index + 1, total: anchors.length }));
    if (opts.focusCard && matchMedia('(max-width: 820px)').matches) {
      card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  function placeButton(place, number) {
    const button = create('button', 'pin');
    button.type = 'button';
    button.dataset.place = place.id;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-controls', 'place-card');
    button.setAttribute('aria-label', place.name);
    const media = placeMedia(place);
    const badge = create(media ? 'img' : 'span', media ? '' : 'pin-dot', media ? '' : String(number).padStart(2, '0'));
    badge.setAttribute('aria-hidden', 'true');
    if (media) {
      badge.alt = '';
      badge.decoding = 'async';
      badge.src = '../' + media.file;
      badge.onerror = () => badge.replaceWith(create('span', 'pin-dot', String(number).padStart(2, '0')));
    }
    button.append(badge, create('span', 'pin-name', place.name));
    button.addEventListener('click', () => goTo(anchors.indexOf(place)));
    allButtons.push(button);
    return button;
  }

  function renderCredit() {
    const credit = get('scene-credit');
    credit.replaceChildren();
    credit.append('Ảnh nền: ', webLink(space.author, space.sourceUrl));
    if (space.license) credit.append(' · ', webLink(space.license, space.licenseUrl));
    else credit.append(' · Chưa xác minh giấy phép');
    if (space.originalUrl) credit.append(' · ', webLink('Bản ảnh trên trang nguồn', space.originalUrl));
    if (space.note) credit.append(' · ' + space.note);
  }

  function renderScene() {
    allButtons.length = 0;
    markerButtons.length = 0;
    const pins = get('pins');
    pins.replaceChildren();
    if (available) {
      anchors = data.places.filter((place) => pointOf(place.id));
      anchors.forEach((place, i) => {
        const point = pointOf(place.id);
        const button = placeButton(place, i);
        button.style.left = point.x * 100 + '%';
        button.style.top = point.y * 100 + '%';
        markerButtons.push({ button, point });
        pins.append(button);
      });
    } else {
      anchors = [];
    }
    const hasNav = anchors.length > 1;
    get('prev-place').hidden = !hasNav;
    get('next-place').hidden = !hasNav;
    get('card-prev').hidden = !hasNav;
    get('card-next').hidden = !hasNav;
    get('frame-status').textContent = available
      ? t('status', { anchored: anchors.length, total: data.places.length })
      : t('statusNoImage');
    const noAnchors = get('no-anchors');
    if (noAnchors) noAnchors.hidden = !(available && anchors.length === 0);
    get('map-error').hidden = available;
    get('view-controls').hidden = !available;
    const noteKey = space.id === 'v6' ? 'assetNoteV6' : space.id === 'laodong' ? 'assetNoteLaodong' : 'assetNoteStandin';
    get('asset-note').textContent = t(noteKey);
    renderCredit();
    if (anchors.length) {
      const restored = anchors.findIndex((place) => place.id === initialState.place);
      goTo(restored >= 0 ? restored : 0, { immediate: true, silent: true, focusCard: false, keepManual: true });
      if (initialState.manual) { manual = initialState.manual; frame(true); }
    } else {
      current = null;
      renderCard(false);
    }
  }

  function loadCandidates(list, at = 0, onDone = null) {
    const next = spaces[list[at]];
    if (!next) {
      if (at + 1 < list.length) return loadCandidates(list, at + 1, onDone);
      available = false;
      renderScene();
      if (onDone) onDone();
      return;
    }
    space = next;
    available = false;
    const finish = (ok) => {
      if (space !== next) return;
      if (!ok) {
        // Ảnh chưa có trong workspace: thử ảnh kế tiếp trong chuỗi, không báo lỗi chặn trang.
        if (at + 1 < list.length) return loadCandidates(list, at + 1, onDone);
        available = false;
        renderScene();
        if (onDone) onDone();
        return;
      }
      available = true;
      renderScene();
      if (onDone) onDone();
    };
    photo.alt = next.alt || 'Toàn cảnh Vũng Tàu';
    let settled = false;
    const once = (ok) => { if (settled) return; settled = true; finish(ok); };
    photo.addEventListener('load', () => once(true), { once: true });
    photo.addEventListener('error', () => once(false), { once: true });
    photo.src = next.src;
    // Trang được khôi phục từ bfcache có thể không phát lại sự kiện load.
    if (photo.complete && photo.naturalWidth) once(true);
  }

  /* ---------- chuyển cảnh sang trang chi tiết ---------- */
  function destinationFor(place, returnState) {
    const url = new URL('../dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html', document.baseURI);
    url.searchParams.set('from', 'photo-map');
    url.searchParams.set('space', space?.id || 'v6');
    if (returnState) {
      url.searchParams.set('returnPlace', returnState.place || 'overview');
      url.searchParams.set('returnY', String(Math.round(returnState.y)));
      if (returnState.manual) {
        const { zoom, x, y } = returnState.manual;
        url.searchParams.set('returnView', [zoom, x, y].map((v) => v.toFixed(6)).join(','));
      }
    }
    return url;
  }

  window.DAO_VIET_MAP_RETURN_RECT = () => {
    const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
    const r = viewport.getBoundingClientRect(), p = photo.getBoundingClientRect();
    const left = Math.max(0, r.left), right = Math.min(w, r.right);
    const top = Math.max(0, r.top), bottom = Math.min(h, r.bottom);
    if (right - left < 40 || bottom - top < 64 || !p.width) return null;
    return { left: p.left, top: p.top, width: p.width, height: p.height,
      clip: `inset(${top}px ${w - right}px ${h - bottom}px ${left}px round 16px)` };
  };

  async function enter(event, place, link) {
    if (!plainClick(event)) return;
    event.preventDefault();
    if (entering || document.querySelector('.dv-spatial,.dv-detail-frame.is-visible')) return;
    entering = true;
    try {
      const state = { place: current?.id || null, y: scrollY, manual };
      const url = destinationFor(place, state);
      try { history.replaceState({ ...history.state, dvPhotoMap: state }, ''); } catch { /* storage blocked */ }
      shell?.prepare(url.href);
      const point = available ? pointOf(place.id) : null;
      const media = placeMedia(place);
      const detail = point && !motion.matches && media
        ? (current === place && renderedDetailImage) || await Promise.race([
            preload('../' + media.file), new Promise((resolve) => setTimeout(() => resolve(null), 650))
          ]) : null;
      const flight = window.DAO_VIET_SPATIAL?.run({
        event: { button: 0, preventDefault() {} }, link, place, point, viewport, camera, photo,
        detail, destination: url.href
      });
      if (!flight && !(await shell?.open(url.href, { focus: link }))) location.assign(url.href);
    } finally { entering = false; }
  }

  /* ---------- cử chỉ: vuốt đổi điểm, kéo để xem, hai ngón để zoom ---------- */
  function setupGestures() {
    const pointers = new Map();
    let gesture = null, blockClick = 0;
    const loc = (event) => {
      const r = viewport.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    };
    const pair = () => {
      const [a, b] = [...pointers.values()];
      return b ? { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, d: Math.hypot(a.x - b.x, a.y - b.y) } : a;
    };
    const start = () => {
      const point = pair(), f = cameraFrame;
      if (!point || !f) { gesture = null; return; }
      gesture = { ...point, zoom: f.zoom, image: { x: (point.x - f.tx) / (f.sw * f.zoom), y: (point.y - f.ty) / (f.sh * f.zoom) }, moved: false, swipe: false };
    };
    viewport.addEventListener('pointerdown', (event) => {
      if (!cameraFrame || event.button !== 0 || pointers.size >= 2) return;
      pointers.set(event.pointerId, loc(event));
      start();
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!pointers.has(event.pointerId) || !gesture) return;
      pointers.set(event.pointerId, loc(event));
      const point = pair();
      const dx = point.x - gesture.x, dy = point.y - gesture.y;
      const far = Math.hypot(dx, dy) > 6 || (point.d && Math.abs(point.d - gesture.d) > 5);
      if (!gesture.moved && !far) return;
      // hai ngón hoặc đang zoom: pan/pinch, tuyệt đối không đổi điểm
      if (pointers.size === 2) {
        gesture.moved = true;
        const z = gesture.zoom * point.d / Math.max(gesture.d, 1);
        zoomAt(z, point.x, point.y, true, gesture.image);
        return;
      }
      // Chỉ coi là pan khi NGƯỜI DÙNG đã tự zoom; mức lấy nét tự động 1.32
      // vẫn cho vuốt đổi điểm như yêu cầu UX.
      if (manual && manual.zoom > 1.001) {
        gesture.moved = true;
        const f = cameraFrame;
        manual = {
          zoom: f.zoom,
          x: (f.w * 0.5 - (f.tx + dx)) / (f.sw * f.zoom),
          y: (f.h * 0.5 - (f.ty + dy)) / (f.sh * f.zoom)
        };
        frame(true, true);
        return;
      }
      if (!gesture.moved && Math.abs(dx) > Math.abs(dy) * 1.2) gesture.swipe = true;
      gesture.moved = true;
    });
    const end = (event) => {
      if (!pointers.delete(event.pointerId)) return;
      const wasSwipe = gesture?.swipe;
      const dx = gesture ? (event.clientX - viewport.getBoundingClientRect().left) - gesture.x : 0;
      if (gesture?.moved) blockClick = performance.now() + 350;
      if (wasSwipe && pointers.size === 0 && Math.abs(dx) >= 48) {
        if (dx < 0) goTo(index + 1); else goTo(index - 1);
      }
      if (pointers.size) start();
      else { gesture = null; camera.classList.remove('no-transition'); }
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    viewport.addEventListener('click', (event) => {
      if (event.detail && performance.now() < blockClick) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    const by = (factor) => { if (cameraFrame) zoomAt(cameraFrame.zoom * factor); };
    get('zoom-in').addEventListener('click', () => by(1.35));
    get('zoom-out').addEventListener('click', () => by(1 / 1.35));
    get('prev-place').addEventListener('click', () => goTo(index - 1));
    get('next-place').addEventListener('click', () => goTo(index + 1));
    get('card-prev').addEventListener('click', () => goTo(index - 1));
    get('card-next').addEventListener('click', () => goTo(index + 1));
    viewport.addEventListener('keydown', (event) => {
      if (event.target !== viewport) return;
      if (event.key === '+' || event.key === '=') by(1.35);
      else if (event.key === '-') by(1 / 1.35);
      else if (event.key === 'Home') reset.click();
      else if (event.key === 'ArrowRight') goTo(index + 1);
      else if (event.key === 'ArrowLeft') goTo(index - 1);
      else return;
      event.preventDefault();
    });
  }

  function setup() {
    i18n.apply(document);
    if (!data?.places?.length) {
      get('data-error').hidden = false;
      return;
    }
    detailLink.addEventListener('click', (event) => { if (current) enter(event, current, detailLink); });
    reset.addEventListener('click', () => { manual = null; goTo(index, { immediate: false }); });
    const requested = stateParams.get('space');
    const order = (window.DAO_VIET_PHOTO_SPACE_ORDER || ['v6', 'standin']).filter((id) => spaces[id]);
    const list = requested && spaces[requested] ? [requested, ...order.filter((id) => id !== requested)] : order;
    if (initialState.manual && [initialState.manual.zoom, initialState.manual.x, initialState.manual.y].every(Number.isFinite)) {
      manual = initialState.manual;
    }
    if (Number.isFinite(initialState.y)) requestAnimationFrame(() => scrollTo({ top: initialState.y, behavior: 'instant' }));
    setupGestures();
    new ResizeObserver(() => frame(true)).observe(viewport);
    loadCandidates(list, 0, () => {
      if (manual) frame(true);
      if (Number.isFinite(initialState.y)) requestAnimationFrame(() => scrollTo({ top: initialState.y, behavior: 'instant' }));
    });
  }

  setup();
})();
