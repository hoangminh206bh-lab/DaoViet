(() => {
  'use strict';
  const ids = new Set(['bai-sau', 'hai-dang-vung-tau', 'bach-dinh', 'bai-truoc', 'mui-nghinh-phong','dinh-than-thang-tam','thap-quang-truong-tam-thang','tuong-chua-kito-vua']);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const node = (tag, cls) => Object.assign(document.createElement(tag), {className:cls});
  const xy = (x,y,s=1) => `translate3d(${x}px,${y}px,0) scale(${s})`;
  function reset() {
    if (!active) return;
    clearTimeout(active.timer);
    clearTimeout(active.watchdog);
    active.overlay.remove();
    active = null;
  }
  window.addEventListener('pageshow', () => {
    const previousLink = active?.link;
    reset();
    previousLink?.focus({preventScroll:true});
  });
  window.addEventListener('pageswap', (event) => {
    if (!active?.committed) event.viewTransition?.skipTransition();
  });
  window.addEventListener('resize', () => { if (active && !active.committed) active.go(); });
  window.addEventListener('keydown', (event) => {
    if (!active || active.committed || event.key !== 'Escape') return;
    event.preventDefault();
    const link = active.link;
    reset();
    link.focus({preventScroll:true});
  });
  motion.addEventListener?.('change', () => { if (motion.matches && active) active.go(); });
  function run({event, link, place, point, viewport, camera, photo, detail, destination}) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (active) { event.preventDefault(); return; }
    if (!ids.has(place?.id) || !point || !detail?.complete || !detail.naturalWidth || !photo.naturalWidth ||
        motion.matches || (!window.DAO_VIET_SPATIAL_SHELL && !('onpagereveal' in window)) || !Element.prototype.animate ||
        !CSS.supports('clip-path', 'inset(0px round 1px)')) return false;

    const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
    const vp = viewport.getBoundingClientRect(), picture = photo.getBoundingClientRect();
    const left = clamp(vp.left,0,w), right = clamp(vp.right,0,w);
    const top = clamp(vp.top,0,h), bottom = clamp(vp.bottom,0,h);
    const shown = right - left > 40 && bottom - top > 64;
    if (!w || !h || !picture.width || !picture.height) return false;
    const overlay = node('div','dv-spatial');
    overlay.setAttribute('aria-hidden','true');
    const original = node('img','dv-spatial-panorama');
    original.src = photo.currentSrc || photo.src;
    original.alt = '';
    original.style.filter = getComputedStyle(photo).filter;
    original.style.width = picture.width + 'px';
    original.style.height = picture.height + 'px';
    const landing = node('img','dv-spatial-destination');
    landing.src = detail.currentSrc || detail.src;
    landing.alt = '';
    if (place.id === 'hai-dang-vung-tau') landing.style.setProperty('--dv-subject','34%');
    const shade = node('div','dv-spatial-shade');
    const caption = node('div','dv-spatial-caption');
    const captionLabel = node('p','');
    captionLabel.textContent = 'Vũng Tàu · Dạo Việt';
    const name = node('h2','');
    name.textContent = place.name;
    caption.append(captionLabel,name);

    const cover = Math.max(w/picture.width,h/picture.height);
    const zoom = Math.max(cover,Math.min(cover*1.16,photo.naturalWidth / picture.width * 1.12));
    const aimX = clamp(w*.52 - point.x*picture.width*zoom,w-picture.width*zoom,0);
    const aimY = clamp(h*.48 - point.y*picture.height*zoom,h-picture.height*zoom,0);
    // If the panel is below the fold, open the real panorama without simulating
    // motion from an offscreen part of the document.
    const wideX = clamp(w*.5 - point.x*picture.width*cover,
      w-picture.width*cover,0);
    const wideY = clamp(h*.5 - point.y*picture.height*cover,
      h-picture.height*cover,0);
    const start = shown ? xy(picture.left,picture.top) : xy(wideX,wideY,cover);
    overlay.append(original);
    const marks = [];
    for (const marker of camera.querySelectorAll('.pin')) {
      const selected = marker.dataset.place === place.id;
      if (shown ? marker.classList.contains('pin-outside') : !selected) continue;
      const thumb = marker.querySelector('img');
      const rect = (thumb || marker).getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const pin = node('span','dv-spatial-marker' + (selected ? '' : ' is-muted'));
      const size = Math.min(rect.width,rect.height);
      const mx = rect.left + rect.width/2, my = rect.top + rect.height/2;
      pin.style.width = pin.style.height = size+'px';
      if (thumb?.complete && thumb.naturalWidth) {
        const copy = node('img','');
        copy.src = thumb.currentSrc || thumb.src;
        copy.alt = '';
        pin.append(copy);
      }
      overlay.append(pin);
      const fx = (mx-picture.left)/picture.width;
      const fy = (my-picture.top)/picture.height;
      marks.push({pin, size, mx:shown?mx:wideX+fx*picture.width*cover,
        my:shown?my:wideY+fy*picture.height*cover, fx, fy, selected});
    }
    overlay.append(landing,shade,caption);
    // Decode the actual animation layers asynchronously; a cached src can
    // still be incomplete in the same JavaScript task it is assigned.
    event.preventDefault();
    const details = new URL(destination);
    details.searchParams.set('spatial','1');
    const shell = window.DAO_VIET_SPATIAL_SHELL;
    shell?.prepare(details.href);
    active = {
      overlay, link, committed:false,
      async go() {
        if (!active || active.committed) return;
        active.committed = true;
        clearTimeout(active.timer);
        // If navigation is intercepted/cancelled, restore controls rather
        // than leave a pointer-blocking overlay indefinitely.
        active.watchdog = setTimeout(reset, 9000);
        if (shell && await shell.open(details.href,{overlay:overlay.isConnected?overlay:null,focus:link})) { reset(); return; }
        location.assign(details.href);
      }
    };
    const flight = active;
    const decoded = img => img.complete && img.naturalWidth ? Promise.resolve(true) :
      img.decode?.().then(()=>Boolean(img.naturalWidth),()=>false) || Promise.resolve(false);
    async function startFlight() {
      const ready = await Promise.race([Promise.all([decoded(original),decoded(landing)]).then(results=>results.every(Boolean)),
        new Promise(resolve=>setTimeout(()=>resolve(false),850))]);
      if (active !== flight || flight.committed) return;
      if (!ready) { flight.go(); return; }
      const startTime = performance.now();
      try {
      document.body.append(overlay);
      const ease = 'cubic-bezier(.42,.04,.22,1)';
      const animate = (el, frames, duration, delay=0, easing=ease) =>
        el.animate(frames,{duration,delay,easing,fill:'both'});
      if (shown) animate(overlay,[{clipPath:`inset(${top}px ${w-right}px ${h-bottom}px ${left}px round 16px)`},
        {clipPath:'inset(0px 0px 0px 0px round 0px)'}],1150);
      else animate(overlay,[{opacity:0},{opacity:1}],260);
      animate(original,[{transform:start},{transform:xy(aimX,aimY,zoom)}],1530,0,'cubic-bezier(.52,.05,.28,1)');
      for (const {pin,size,mx,my,fx,fy,selected} of marks) {
        const targetX = aimX+fx*picture.width*zoom, targetY = aimY+fy*picture.height*zoom;
        animate(pin,[{transform:xy(mx-size/2,my-size/2),opacity:1},
          {opacity:selected ? .95 : .12,offset:.34},
          {transform:xy(targetX-size/2,targetY-size/2,selected?1.16:1),opacity:0}],selected ? 1120 : 520);
      }
      animate(landing,[{opacity:0,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],760,1120);
      animate(shade,[{opacity:0},{opacity:1}],550,1300);
      animate(caption,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],470,1530);
      active.timer = setTimeout(() => active?.go(),Math.max(0,2050-(performance.now()-startTime)));
      } catch { flight.go(); }
    }
    startFlight();
    return true;
  }
  window.DAO_VIET_SPATIAL = {ids, run};
})();
