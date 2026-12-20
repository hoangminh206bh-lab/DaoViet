(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const data = window.DAO_VIET_VUNG_TAU?.VUNG_TAU_DATA;
  const scene = window.DAO_VIET_PHOTO_SCENE || {};
  let request = 0;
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
  let renderedDetailImage = null;
  let available = false;
  const detailLink = get('detail-link');
  const stateParams = new URLSearchParams(location.search);
  const savedView = (stateParams.get('view') || '').split(',').map(Number);
  const initialState = history.state?.dvPhotoMap || {
    place: stateParams.get('place'), collapsed: stateParams.get('collapsed') === '1',
    y: stateParams.has('y') ? Number(stateParams.get('y')) : null,
    manual: savedView.length === 3 && savedView.every(Number.isFinite)
      ? {zoom:savedView[0],x:savedView[1],y:savedView[2]} : null
  };
  const shell = window.DAO_VIET_SPATIAL_SHELL;
  let entering = false;
  const plainClick = event => !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  const destinationFor = (place, returnState) => {
    const url = new URL('../dia-danh/vung-tau/' + encodeURIComponent(place.id) + '.html', document.baseURI);
    url.searchParams.set('from','photo-map');
    url.searchParams.set('angle','0');
    if (returnState) {
      url.searchParams.set('returnPlace',returnState.place || 'overview');
      url.searchParams.set('returnY',String(Math.round(returnState.y)));
      if (returnState.collapsed) url.searchParams.set('returnCollapsed','1');
      if (returnState.manual) {
        const {zoom,x,y} = returnState.manual;
        url.searchParams.set('returnView',[zoom,x,y].map(v=>v.toFixed(6)).join(','));
      }
    }
    return url;
  };
  window.DAO_VIET_MAP_RETURN_RECT = () => {
    const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
    const r = viewport.getBoundingClientRect(), p = photo.getBoundingClientRect();
    const left = Math.max(0,r.left), right = Math.min(w,r.right);
    const top = Math.max(0,r.top), bottom = Math.min(h,r.bottom);
    if (right-left<40 || bottom-top<64 || !p.width) return null;
    return {left:p.left,top:p.top,width:p.width,height:p.height,
      clip:`inset(${top}px ${w-right}px ${h-bottom}px ${left}px round 16px)`};
  };
  async function enter(event, place, link) {
    if (!plainClick(event)) return;
    event.preventDefault();
    if (entering || document.querySelector('.dv-spatial,.dv-detail-frame.is-visible')) return;
    entering = true;
    try {
      const state = {place:current?.id || null,y:scrollY,manual,collapsed:get('selected-body').hidden};
      const url = destinationFor(place,state);
      try { history.replaceState({...history.state,dvPhotoMap:state},''); } catch {}
      shell?.prepare(url.href);
      const point = available ? pointOf(place.id) : null;
      const media = placeMedia(place);
      const detail = point && !motion.matches && media
        ? (current === place && renderedDetailImage) || await Promise.race([
            preload('../'+media.file), new Promise(resolve=>setTimeout(()=>resolve(null),650))
          ]) : null;
      const flight = window.DAO_VIET_SPATIAL?.run({
        event:{button:0,preventDefault(){}}, link, place, point, viewport, camera, photo,
        detail, destination:url.href
      });
      if (!flight && !(await shell?.open(url.href,{focus:link}))) location.assign(url.href);
    } finally { entering = false; }
  }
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
  let cameraFrame;
  let manual = null;
  const centerWithin = (size, length, proposed) => length <= size ? (size-length)*.5 : clamp(proposed,size-length,0);
  function frame(immediate = false, gesture = false) {
    if (!available) return;
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (!w || !h) return;
    const fit = Math.min(w / photo.naturalWidth, h / photo.naturalHeight);
    const sw = photo.naturalWidth * fit, sh = photo.naturalHeight * fit;
    const p = current && pointOf(current.id);
    const max = clamp(1.10 / fit,1,2.2);
    const zoom = clamp(manual?.zoom ?? (p ? 1.32 : 1), 1,max);
    const fx = manual?.x ?? p?.x ?? .5, fy = manual?.y ?? p?.y ?? .5;
    const tx = centerWithin(w,sw*zoom,w*.5-fx*sw*zoom);
    const ty = centerWithin(h,sh*zoom,h*.5-fy*sh*zoom);
    cameraFrame = {w,h,sw,sh,tx,ty,zoom,max};
    if (immediate) camera.classList.add('no-transition');
    get('zoom-in').disabled = zoom >= max-.001;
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
    if (immediate && !gesture) requestAnimationFrame(() => requestAnimationFrame(() => camera.classList.remove('no-transition')));
  }
  function toggleBody(expanded) {
    get('toggle-detail').setAttribute('aria-expanded', String(expanded));
    get('toggle-detail').textContent = expanded ? 'Thu gọn' : 'Mở thông tin';
    get('selected-body').hidden = !expanded;
  }
  async function selectPlace(place, sourceButton) {
    if (place && place === current) {
      // A second click on the already displayed place cancels any pending swap.
      ++request;
      if (place) toggleBody(true);
      return;
    }
    const seq = ++request;
    const media = place && placeMedia(place);
    if (media) get('map-announcement').textContent = 'Đang tải ảnh địa danh.';
    const img = media ? await preload('../' + media.file) : null;
    if (seq !== request) return;
    renderPlace(place, sourceButton, media, img);
  }
  function renderPlace(place, sourceButton, media, img, immediate = false) {
    current = place;
    if (!immediate) manual = null;
    // A failed decode can leave the previous image in the hidden figure.
    // Only the image committed alongside this selection can enter the effect.
    renderedDetailImage = place ? img : null;
    get('map-intro').hidden = Boolean(place);
    get('selection').hidden = !place;
    for (const b of allButtons) b.setAttribute('aria-pressed', String(b.dataset.place === place?.id));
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
    detailLink.href = destinationFor(place).href;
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
    const warm = () => {
      const media = placeMedia(place);
      if (media) preload('../' + media.file);
    };
    button.addEventListener('focus', warm, {once:true});
    button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') warm(); });
    button.addEventListener('click', (event) => marker ? enter(event,place,button) : selectPlace(place,button));
    allButtons.push(button);
    return button;
  }
  function makeStops(mappable) {
    const nav = get('stops');
    nav.replaceChildren();
    const groups = [
      ['Có ghim trên ảnh', (place) => mappable && pointOf(place.id)],
      ['Mở trực tiếp · chưa có ghim', (place) => !mappable || !pointOf(place.id)]
    ];
    for (const [label, filter] of groups) {
      const places = data.places.filter(filter);
      if (!places.length) continue;
      const section = create('section','stop-group');
      section.append(create('h3','stop-label',label));
      const list = create('ul','stop-list');
      for (const place of places) {
        const row = create('li');
        if (mappable && pointOf(place.id)) row.append(placeButton(place,data.places.indexOf(place),false));
        else {
          const link = create('a','stop-button stop-direct',place.name);
          link.href = destinationFor(place).href;
          link.addEventListener('click',event=>enter(event,place,link));
          const arrow = create('span','stop-arrow','↗');
          arrow.setAttribute('aria-hidden','true');
          link.append(arrow);
          row.append(link);
        }
        list.append(row);
      }
      section.append(list);
      nav.append(section);
    }
  }
  function renderScene(clearSelection = true) {
    get('map-error').hidden = available;
    get('view-controls').hidden = !available;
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
      if (scene.originalUrl) credit.append(' · ', webLink('Bản ảnh trên trang nguồn', scene.originalUrl));
      if (scene.note) credit.append(' · ' + scene.note);
    }
    if (clearSelection) renderPlace(null, null, null, null, true);
    else for (const b of allButtons) b.setAttribute('aria-pressed', String(b.dataset.place === current?.id));
    frame(true);
  }
  function zoomAt(z, px, py, immediate = false, imagePoint = null) {
    const f = cameraFrame;
    if (!f) return;
    z = clamp(z,1,f.max);
    px ??= f.w*.5;
    py ??= f.h*.5;
    const x = imagePoint?.x ?? (px-f.tx)/(f.sw*f.zoom);
    const y = imagePoint?.y ?? (py-f.ty)/(f.sh*f.zoom);
    const tx = centerWithin(f.w,f.sw*z,px-x*f.sw*z);
    const ty = centerWithin(f.h,f.sh*z,py-y*f.sh*z);
    manual = {zoom:z,x:(f.w*.5-tx)/(f.sw*z),y:(f.h*.5-ty)/(f.sh*z)};
    frame(immediate,immediate);
  }
  function setupPan() {
    const pointers = new Map();
    let gesture, blockClick = 0;
    const loc = (e) => {
      const r=viewport.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    };
    const pair = () => {
      const [a,b] = [...pointers.values()];
      return b ? {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.hypot(a.x-b.x,a.y-b.y)} : a;
    };
    const start = () => {
      const p = pair(), f = cameraFrame;
      if (!p || !f) { gesture = null; return; }
      gesture = {...p, zoom:f.zoom, image:{x:(p.x-f.tx)/(f.sw*f.zoom),y:(p.y-f.ty)/(f.sh*f.zoom)},moved:false};
    };
    viewport.addEventListener('pointerdown',(e) => {
      if (!cameraFrame || e.button !== 0 || pointers.size >= 2) return;
      pointers.set(e.pointerId,loc(e)); start();
    });
    viewport.addEventListener('pointermove',(e) => {
      if (!pointers.has(e.pointerId) || !gesture) return;
      pointers.set(e.pointerId,loc(e));
      const p=pair();
      const moved = Math.hypot(p.x-gesture.x,p.y-gesture.y) > 6 || (p.d && Math.abs(p.d-gesture.d)>5);
      if (!gesture.moved && !moved) return;
      if (pointers.size===1 && cameraFrame.zoom===1) return;
      gesture.moved = true;
      if (!viewport.hasPointerCapture(e.pointerId)) {
        try { viewport.setPointerCapture(e.pointerId); } catch { /* pointer already ended */ }
      }
      const z = p.d ? gesture.zoom * p.d / Math.max(gesture.d,1) : gesture.zoom;
      zoomAt(z,p.x,p.y,true,gesture.image);
    });
    const end=(e) => {
      if (!pointers.delete(e.pointerId)) return;
      if (gesture?.moved) blockClick=performance.now()+350;
      if (pointers.size) start();
      else { gesture=null; camera.classList.remove('no-transition'); }
    };
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
    viewport.addEventListener('click',(e) => {
      if (e.detail && performance.now()<blockClick) {e.preventDefault();e.stopPropagation();}
    },true);
    const by=(factor) => {if(cameraFrame) zoomAt(cameraFrame.zoom*factor);};
    get('zoom-in').addEventListener('click',() => by(1.35));
    get('zoom-out').addEventListener('click',() => by(1/1.35));
    viewport.addEventListener('keydown',(e) => {
      const f=cameraFrame;
      if (e.target!==viewport || !f) return;
      if (e.key==='+' || e.key==='=') by(1.35);
      else if (e.key==='-') by(1/1.35);
      else if (e.key==='Home') reset.click();
      else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key) && f.zoom>1) {
        zoomAt(f.zoom,f.w*.5 + (e.key==='ArrowLeft'?80:e.key==='ArrowRight'?-80:0),
          f.h*.5 + (e.key==='ArrowUp'?65:e.key==='ArrowDown'?-65:0),false,
          {x:(f.w*.5-f.tx)/(f.sw*f.zoom),y:(f.h*.5-f.ty)/(f.sh*f.zoom)});
      } else return;
      e.preventDefault();
    });
  }
  function setup() {
    detailLink.addEventListener('click',event=>{ if (current) enter(event,current,detailLink); });
    reset.addEventListener('click', () => {
      manual = null;
      selectPlace(null);
    });
    get('toggle-detail').addEventListener('click', () => toggleBody(get('selected-body').hidden));
    if (!data?.places?.length) {
      get('data-error').hidden = false;
      return;
    }
    makeStops(false);
    const m = initialState.manual;
    if (m && [m.zoom,m.x,m.y].every(Number.isFinite)) manual = m;
    if (Number.isFinite(initialState.y)) requestAnimationFrame(() => scrollTo({top:initialState.y,behavior:'instant'}));
    const restore = data.places.find((place) => place.id === initialState.place);
    if (restore) {
      const media = placeMedia(restore);
      const seq = request;
      (media ? preload('../' + media.file) : Promise.resolve(null)).then((image) => {
        if (request !== seq) return;
        const m = initialState.manual;
        if (m && [m.zoom,m.x,m.y].every(Number.isFinite)) manual = m;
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
    };
    initial.alt = scene.alt || 'Toàn cảnh Vũng Tàu';
    initial.addEventListener('load', () => finish(true), {once:true});
    initial.addEventListener('error', () => finish(false), {once:true});
    initial.src = scene.src;
    new ResizeObserver(() => frame(true)).observe(viewport);
    setupPan();
  }
  setup();
})();
