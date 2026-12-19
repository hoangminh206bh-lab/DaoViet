(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const data = window.DAO_VIET_VUNG_TAU?.VUNG_TAU_DATA;
  const scene = window.DAO_VIET_PHOTO_SCENE || {};
  const viewport = get('viewport');
  const camera = get('camera');
  const photo = get('panorama');
  const stage = get('photo-map');
  const reset = get('reset-view');
  const allButtons = [];
  const markerButtons = [];
  let current = null;
  let available = false;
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
    const p = scene.points && Object.hasOwn(scene.points, id) ? scene.points[id] : null;
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return null;
    return p;
  };
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(value, hi));
  function frame(immediate = false) {
    if (!available) return;
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h) return;
    const fit = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
    const sw = photo.naturalWidth * fit, sh = photo.naturalHeight * fit;
    const p = current && pointOf(current.id);
    // A single CSS transform keeps the image and pin anchors on the same plane.
    const zoom = p ? 1.24 : 1;
    const tx = p ? clamp(w * .5 - p.x * sw * zoom, w - sw * zoom, 0) : clamp((w - sw) * (scene.mobileCenterX ?? .5), w - sw, 0);
    const ty = p ? clamp(h * .60 - p.y * sh * zoom, h - sh * zoom, 0) : (h - sh) * .5;
    if (immediate) camera.classList.add('no-transition');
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
      // Offscreen pins never receive keyboard focus; list buttons always work.
      // A near-edge pin keeps its true anchor and speaks its name; use the
      // unchanged list label instead of moving the geography to fit a chip.
      button.classList.toggle('pin-outside', entirelyOutside);
      button.classList.toggle('pin-icon-only', nearEdge && (px < 91 || px > w - 91));
      button.classList.toggle('pin-below', py < 40);
      button.classList.toggle('pin-above', py > h - 31);
      button.classList.toggle('pin-right', px < 26);
      button.classList.toggle('pin-left', px > w - 26);
      button.tabIndex = entirelyOutside ? -1 : 0;
      button.setAttribute('aria-hidden', String(entirelyOutside));
    }
    if (immediate) requestAnimationFrame(() => requestAnimationFrame(() => camera.classList.remove('no-transition')));
  }
  function toggleBody(expanded) {
    get('toggle-detail').setAttribute('aria-expanded', String(expanded));
    get('toggle-detail').textContent = expanded ? 'Thu gọn' : 'Mở thông tin';
    get('selected-body').hidden = !expanded;
  }
  function renderPlace(place, sourceButton) {
    current = place;
    get('map-intro').hidden = Boolean(place);
    get('selection').hidden = !place;
    reset.hidden = !place;
    for (const b of allButtons) b.setAttribute('aria-pressed', String(b.dataset.place === place?.id));
    frame();
    if (!place) {
      get('map-announcement').textContent = 'Đã trở về toàn cảnh.';
      return;
    }
    get('selected-group').textContent = data.groups.find((group) => group.id === place.groupIds[0])?.name || 'Vũng Tàu';
    get('selected-title').textContent = place.name;
    get('selected-summary').textContent = place.content.introduction;
    const media = placeMedia(place);
    get('place-image').hidden = !media;
    if (media) {
      const img = get('place-img');
      img.alt = media.alt || place.name;
      img.src = '../' + media.file;
      const credit = get('place-credit');
      credit.replaceChildren(webLink(media.author || 'Nguồn ảnh', media.sourceUrl));
      if (media.license) credit.append(' · ', webLink(media.license, media.licenseUrl));
      if (media.year) credit.append(' · ' + media.year);
    }
    get('detail-link').href = '../dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html';
    const planner = new URL('../lap-ke-hoach.html', document.baseURI);
    planner.searchParams.set('add', 'vung-tau:' + place.id);
    get('planner-link').href = planner.href;
    const fav = window.DAO_VIET_FAVORITES?.createButton({regionId:'vung-tau', placeId:place.id, name:place.name}, 'action');
    get('favorite-slot').replaceChildren(...(fav ? [fav] : []));
    toggleBody(true);
    get('map-announcement').textContent = place.name + (available && pointOf(place.id) ? '. Đã mở thông tin và lấy nét trên ảnh.' : '. Đã mở thông tin từ danh sách, không có ghim trên ảnh này.');
    if (sourceButton?.classList.contains('stop-button') && matchMedia('(max-width: 820px)').matches) {
      get('selection').scrollIntoView({block:'nearest', behavior:'instant'});
    }
  }
  function placeButton(place, index, marker) {
    const button = create('button', marker ? 'pin' : 'stop-button');
    button.type = 'button';
    button.dataset.place = place.id;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-controls','selection');
    button.setAttribute('aria-label',place.name);
    const number = String(index + 1).padStart(2,'0');
    if (marker) {
      const media = placeMedia(place);
      const badge = create(media ? 'img' : 'span', media ? '' : 'pin-dot', media ? '' : number);
      badge.setAttribute('aria-hidden', 'true');
      if (media) {
        badge.alt = '';
        badge.decoding = 'async';
        badge.src = '../' + media.file;
        badge.onerror = () => badge.replaceWith(create('span','pin-dot',number));
      }
      button.append(badge);
      button.classList.add('pin-outside');
      button.tabIndex = -1;
      button.setAttribute('aria-hidden','true');
    } else {
      const badge = create('span','stop-number',number);
      badge.setAttribute('aria-hidden','true');
      button.append(badge);
    }
    button.append(create('span','stop-name',place.name));
    button.addEventListener('click', () => renderPlace(place, button));
    allButtons.push(button);
    return button;
  }
  function makeStops(mappable) {
    const nav = get('stops');
    nav.replaceChildren();
    const groups = [
      ['Có ghim trên ảnh', (place) => mappable && pointOf(place.id)],
      ['Chỉ trong danh sách', (place) => !mappable || !pointOf(place.id)]
    ];
    for (const [label, filter] of groups) {
      const places = data.places.filter(filter);
      if (!places.length) continue;
      const section = create('section','stop-group');
      section.append(create('h3','stop-label',label));
      const list = create('ul','stop-list');
      for (const place of places) {
        const row = create('li');
        row.append(placeButton(place,data.places.indexOf(place),false));
        list.append(row);
      }
      section.append(list);
      nav.append(section);
    }
  }
  function setup() {
    reset.addEventListener('click', () => {
      renderPlace(null);
      get('stops').focus({ preventScroll:true });
    });
    get('toggle-detail').addEventListener('click', () => toggleBody(get('selected-body').hidden));
    if (!data?.places?.length) {
      get('data-error').hidden = false;
      return;
    }
    makeStops(Boolean(scene.src));
    const credit = get('scene-credit');
    if (scene.author) {
      credit.append('Ảnh nền: ', webLink(scene.author, scene.sourceUrl));
      if (scene.license) credit.append(' · ', webLink(scene.license, scene.licenseUrl));
      if (scene.originalUrl) credit.append(' · ', webLink('Tệp gốc', scene.originalUrl));
      if (scene.note) credit.append(' · ' + scene.note);
    }
    const failed = () => {
      available = false;
      get('map-error').hidden = false;
      get('frame-status').textContent = 'Chưa có ảnh toàn cảnh';
      get('pins').replaceChildren();
      makeStops(false);
    };
    if (!scene.src) { failed(); return; }
    for (const [index, place] of data.places.entries()) {
      const point = pointOf(place.id);
      if (!point) continue;
      const button = placeButton(place, index, true);
      button.style.left = point.x * 100 + '%';
      button.style.top = point.y * 100 + '%';
      markerButtons.push({button, point});
      get('pins').append(button);
    }
    if (markerButtons.length === 1) get('frame-status').textContent = '01 điểm định vị trên ảnh';
    else get('frame-status').textContent = markerButtons.length + '/' + data.places.length + ' điểm định vị trên ảnh';
    photo.alt = scene.alt || 'Toàn cảnh bán đảo Vũng Tàu';
    photo.addEventListener('load', () => {
      available = true;
      frame(true);
    }, {once:true});
    photo.addEventListener('error', failed, {once:true});
    photo.src = scene.src;
    new ResizeObserver(() => frame(true)).observe(viewport);
  }
  setup();
})();
