(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const data = window.DAO_VIET_VUNG_TAU?.VUNG_TAU_DATA;
  const scenes = window.DAO_VIET_PHOTO_SCENES || [window.DAO_VIET_PHOTO_SCENE || {}];
  let scene = scenes[0];
  let request = 0;
  let requestedScene = null;
  const angleButtons = [];
  const preloads = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = get('viewport');
  const camera = get('camera');
  let photo = get('panorama');
  const stage = get('photo-map');
  const reset = get('reset-view');
  const allButtons = [];
  const markerButtons = [];
  let current = null;
  let entering = false;
  let renderedDetailImage = null;
  let available = false;
  const detailLink = get('detail-link');
  const stateParams = new URLSearchParams(location.search);
  const initialState = history.state?.dvPhotoMap || {
    place: stateParams.get('place'), angle: Number(stateParams.get('angle') || 0),
    y: stateParams.has('y') ? Math.max(0, Number(stateParams.get('y'))) : null,
    collapsed: stateParams.get('collapsed') === '1'
  };
  const initialAngle = Number.isInteger(initialState.angle) && scenes[initialState.angle] ? initialState.angle : 0;
  scene = scenes[initialAngle];
  const pilot = (place) => window.DAO_VIET_SPATIAL?.ids.has(place?.id);
  const prefetched = new Set();
  const warmDetail = () => {
    if (!pilot(current) || !available || !pointOf(current.id) || motion.matches || navigator.connection?.saveData ||
      /(^|-)2g$/.test(navigator.connection?.effectiveType || '')) return;
    const url = new URL(detailLink.href);
    url.searchParams.set('spatial','1');
    if (prefetched.has(url.href)) return;
    const prefetch = create('link');
    prefetch.rel = 'prefetch';
    prefetch.href = url.href;
    prefetched.add(url.href);
    document.head.append(prefetch);
  };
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
  async function selectPlace(place, sourceButton) {
    if (place === current && requestedScene === null) {
      // A second click on the already displayed place cancels any pending swap.
      ++request;
      get('map-feedback').textContent = '';
      if (place) toggleBody(true);
      return;
    }
    requestedScene = null;
    const seq = ++request;
    get('map-feedback').textContent = '';
    const media = place && placeMedia(place);
    if (media) get('map-announcement').textContent = 'Đang tải ảnh địa danh.';
    const img = media ? await preload('../' + media.file) : null;
    if (seq !== request) return;
    renderPlace(place, sourceButton, media, img);
  }
  function renderPlace(place, sourceButton, media, img, immediate = false) {
    current = place;
    // A failed decode can leave the previous image in the hidden figure.
    // Only the image committed alongside this selection can enter the effect.
    renderedDetailImage = place ? img : null;
    get('map-intro').hidden = Boolean(place);
    get('selection').hidden = !place;
    reset.hidden = !place;
    for (const b of allButtons) b.setAttribute(b.classList.contains('pin') ? 'data-selected' : 'aria-pressed', String(b.dataset.place === place?.id));
    if (!immediate) frame();
    if (!place) {
      get('map-announcement').textContent = 'Đã trở về toàn cảnh.';
      return;
    }
    get('selected-group').textContent = data.groups.find((group) => group.id === place.groupIds[0])?.name || 'Vũng Tàu';
    get('selected-title').textContent = place.name;
    get('selected-summary').textContent = place.content.introduction;
    get('place-image').hidden = !img;
    get('place-image-error').hidden = !media || Boolean(img);
    if (img) {
      // Replace with the already decoded node in the same render as the title.
      const old = get('place-img');
      img.id = 'place-img';
      img.alt = media.alt || place.name;
      img.decoding = 'async';
      if (old !== img) old.replaceWith(img);
      const credit = get('place-credit');
      credit.replaceChildren(webLink(media.author || 'Nguồn ảnh', media.sourceUrl));
      if (media.license) credit.append(' · ', webLink(media.license, media.licenseUrl));
      if (media.year) credit.append(' · ' + media.year);
    }
    const detailUrl = new URL('../dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html', document.baseURI);
    if (pilot(place)) {
      detailUrl.searchParams.set('from','photo-map');
      detailUrl.searchParams.set('angle',String(scenes.indexOf(scene)));
    }
    detailLink.href = detailUrl.href;
    if (pilot(place)) warmDetail();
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
  function detailDestination(place, direct = false) {
    const url = new URL('../dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html', document.baseURI);
    if (pilot(place)) {
      url.searchParams.set('from','photo-map');
      url.searchParams.set('angle', String(scenes.indexOf(scene)));
      if (direct) {
        url.searchParams.set('returnPlace', current?.id || 'overview');
        url.searchParams.set('returnY', String(Math.round(scrollY)));
        if (current && get('selected-body').hidden) url.searchParams.set('returnCollapsed','1');
      }
    }
    return url;
  }
  async function enterPin(event, place, button) {
    if (entering || document.querySelector('.dv-spatial')) return;
    entering = true;
    try {
      // A list tap is a destination, not an instruction to find another pin.
      const next = scenes.find(s => s.points?.[place.id]);
      if (next && next !== scene) await selectAngle(next);
      const destination = detailDestination(place, true);
      try {
        history.replaceState({...history.state, dvPhotoMap:{
          place:current?.id || null, angle:scenes.indexOf(scene), y:scrollY,
          collapsed:get('selected-body').hidden
        }}, '');
      } catch {}
      const media = placeMedia(place);
      const marker = markerButtons.find(m => m.button.dataset.place === place.id)?.button;
      const thumb = (marker || button).querySelector('img');
      const shell = window.DAO_VIET_SPATIAL_SHELL;
      shell?.prepare(destination.href);
      const detail = thumb?.complete && thumb.naturalWidth ? thumb :
        media && !motion.matches ? await Promise.race([preload('../' + media.file),
          new Promise(resolve => setTimeout(() => resolve(null), 500))]) : null;
      window.DAO_VIET_SPATIAL.run({
        event, link:button.isConnected?button:(marker || document.querySelector('.stop-button[data-place=+place.id+]')), place, point:available?pointOf(place.id):null, viewport, camera, photo,
        detail, destination:destination.href
      });
      if (!event.defaultPrevented) {
        if (!(await shell?.open(destination.href,{focus:button.isConnected?button:(marker || document.querySelector('.stop-button[data-place=+place.id+]'))}))) location.assign(destination.href);
      }
    } finally { entering = false; }
  }
  function placeButton(place, index, marker) {
    const button = create('button', marker ? 'pin' : 'stop-button');
    button.type = 'button';
    button.dataset.place = place.id;
    if (!marker) {
      button.setAttribute('aria-label','Khám phá ' + place.name);
    }
    button.setAttribute('aria-label','Khám phá ' + place.name);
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
    const warm = () => {
      const media = placeMedia(place);
      if (media) preload('../' + media.file);
    };
    button.addEventListener('focus', warm, {once:true});
    button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') warm(); });
    button.addEventListener('click', event => enterPin(event, place, button));
    allButtons.push(button);
    return button;
  }
  function makeStops(mappable) {
    const nav = get('stops');
    nav.replaceChildren();
    const groups = [
      ['Có ghim trên ảnh', (place) => mappable && pointOf(place.id)],
      ['Khám phá các điểm khác · chạm để vào thẳng', (place) => !mappable || !pointOf(place.id)]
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
        const quick = create('button','stop-quick','Xem nhanh');
        quick.type='button';
        quick.setAttribute('aria-label','Xem nhanh '+place.name);
        quick.addEventListener('click',()=>selectPlace(place,quick));
        row.append(quick);
        list.append(row);
      }
      section.append(list);
      nav.append(section);
    }
  }
  function renderScene(clearSelection = true) {
    get('map-error').hidden = available;
    allButtons.length = 0;
    markerButtons.length = 0;
    const pins = get('pins');
    pins.replaceChildren();
    makeStops(available);
    if (available) {
      for (const [index, place] of data.places.entries()) {
        const point = pointOf(place.id);
        if (!point) continue;
        const button = placeButton(place, index, true);
        button.style.left = point.x * 100 + '%';
        button.style.top = point.y * 100 + '%';
        markerButtons.push({button, point});
        pins.append(button);
      }
    }
    get('frame-status').textContent = available
      ? markerButtons.length + '/' + data.places.length + ' điểm định vị trên ảnh'
      : 'Chưa có ảnh toàn cảnh';
    const credit = get('scene-credit');
    credit.replaceChildren();
    if (scene.author) {
      credit.append('Ảnh nền: ', webLink(scene.author, scene.sourceUrl));
      if (scene.license) credit.append(' · ', webLink(scene.license, scene.licenseUrl));
      if (scene.originalUrl) credit.append(' · ', webLink('Tệp gốc', scene.originalUrl));
      if (scene.note) credit.append(' · ' + scene.note);
    }
    angleButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(scenes[i] === scene)));
    if (clearSelection) renderPlace(null, null, null, null, true);
    else for (const b of allButtons) b.setAttribute(b.classList.contains('pin') ? 'data-selected' : 'aria-pressed', String(b.dataset.place === current?.id));
    frame(true);
    if (available && window.DAO_VIET_SPATIAL_SHELL) {
      const selectedScene = scene;
      const warm = () => {
        if (scene !== selectedScene || requestedScene) return;
        window.DAO_VIET_SPATIAL_SHELL.warm(data.places.filter(p=>pointOf(p.id)&&pilot(p)).map(p=>detailDestination(p).href));
      };
      if ('requestIdleCallback' in window) requestIdleCallback(warm,{timeout:1000});
      else setTimeout(warm,250);
    }
  }
  async function selectAngle(next) {
    if (requestedScene === next) return;
    const seq = ++request;
    requestedScene = next;
    get('map-feedback').textContent = '';
    if (scene === next && available) { requestedScene = null; return; }
    get('map-feedback').textContent = 'Đang tải góc nhìn…';
    const img = await preload(next.src);
    if (seq !== request) return;
    requestedScene = null;
    if (!img) {
      get('map-feedback').textContent = 'Chưa tải được góc nhìn này. Mời thử lại.';
      return;
    }
    get('map-feedback').textContent = '';
    scene = next;
    available = true;
    img.id = 'panorama';
    img.alt = scene.alt;
    img.draggable = false;
    photo.replaceWith(img);
    photo = img;
    renderScene();
    if (!motion.matches) photo.animate([{opacity:.72},{opacity:1}], {duration:220,easing:'ease-out'});
    get('map-announcement').textContent = 'Đã mở góc nhìn ' + scene.label + '.';
    if (matchMedia('(max-width: 820px)').matches && stage.getBoundingClientRect().bottom < 140) {
      stage.scrollIntoView({block:'start', behavior:'instant'});
    }
  }
  function setup() {
    detailLink.addEventListener('click', async (event) => {
      if (!current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      try {
        history.replaceState({...history.state, dvPhotoMap:{
          place:current.id, angle:scenes.indexOf(scene), y:scrollY,
          collapsed:get('selected-body').hidden
        }}, '');
      } catch { /* A blocked history state must not block the link. */ }
      if (available && pilot(current) && requestedScene === null && get('selected-title').textContent === current.name) {
        window.DAO_VIET_SPATIAL.run({
          event, link:detailLink, place:current, point:pointOf(current.id), viewport, camera, photo,
          detail:renderedDetailImage, destination:detailLink.href
        });
        if (!event.defaultPrevented && window.DAO_VIET_SPATIAL_SHELL) {
          event.preventDefault();
          if (!(await window.DAO_VIET_SPATIAL_SHELL.open(detailLink.href,{focus:detailLink}))) location.assign(detailLink.href);
        }
      }
    });
    reset.addEventListener('click', () => {
      selectPlace(null);
      get('stops').focus({preventScroll:true});
    });
    get('toggle-detail').addEventListener('click', () => toggleBody(get('selected-body').hidden));
    if (!data?.places?.length) {
      get('data-error').hidden = false;
      return;
    }
    if (scenes.length > 1) {
      const angles = get('angle-buttons');
      for (const option of scenes) {
        const button = create('button', '', option.label);
        button.type = 'button';
        button.setAttribute('aria-pressed', String(option === scene));
        button.addEventListener('click', () => selectAngle(option));
        angles.append(button);
        angleButtons.push(button);
      }
      get('angles').hidden = false;
    }
    makeStops(false);
    const restore = data.places.find((place) => place.id === initialState.place);
    if (restore) {
      const media = placeMedia(restore);
      const seq = request;
      (media ? preload('../' + media.file) : Promise.resolve(null)).then((image) => {
        if (request !== seq) return;
        renderPlace(restore, null, media, image, true);
        if (initialState.collapsed) toggleBody(false);
        frame(true);
        if (Number.isFinite(initialState.y)) requestAnimationFrame(() => {
          if (request === seq) scrollTo({top:initialState.y,behavior:'instant'});
        });
      });
    }
    if (!scene.src) { renderScene(); return; }
    const initial = photo;
    const finish = (ok) => {
      if (initial !== photo) return;
      available = ok;
      // An action while the first image was loading must not lose its detail.
      renderScene(false);
      if (!restore && Number.isFinite(initialState.y)) requestAnimationFrame(() => scrollTo({top:initialState.y,behavior:'instant'}));
    };
    initial.alt = scene.alt || 'Toàn cảnh Vũng Tàu';
    initial.addEventListener('load', () => finish(true), {once:true});
    initial.addEventListener('error', () => finish(false), {once:true});
    initial.src = scene.src;
    new ResizeObserver(() => frame(true)).observe(viewport);
  }
  setup();
})();
