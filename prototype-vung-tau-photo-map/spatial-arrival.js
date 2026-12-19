(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const from = params.get('from') === 'photo-map';
  const id = document.body.dataset.placeId;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const back = document.getElementById('detail-return');
  const scenes = window.DAO_VIET_PHOTO_SCENES || [];
  const angle = Number(params.get('angle') || 0);
  const scene = Number.isInteger(angle) ? scenes[angle] : null;
  const point = scene?.points?.[id];
  let returning = null, panorama = null;
  const node = (tag, cls) => Object.assign(document.createElement(tag), {className:cls});
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const xy = (x,y,s=1) => `translate3d(${x}px,${y}px,0) scale(${s})`;
  function reset() {
    if (!returning) return;
    clearTimeout(returning.timer);
    clearTimeout(returning.watchdog);
    returning.overlay.remove();
    returning = null;
  }
  if (from && back) {
    const map = new URL('prototype-vung-tau-photo-map/', document.baseURI);
    const previous = params.get('returnPlace');
    if (previous !== 'overview') map.searchParams.set('place',
        previous && /^[a-z0-9-]+$/.test(previous) ? previous : id);
    if (scene) map.searchParams.set('angle',String(angle));
    if (params.get('returnCollapsed') === '1') map.searchParams.set('collapsed','1');
    const y = Number(params.get('returnY'));
    if (params.has('returnY') && Number.isFinite(y) && y >= 0) map.searchParams.set('y',String(y));
    back.href = map.href;
    back.textContent = '← Trở về bản đồ ảnh';
    if (point && !motion.matches) {
      panorama = new Image();
      panorama.src = new URL('prototype-vung-tau-photo-map/' + scene.src, document.baseURI).href;
      panorama.decode?.().catch(() => {});
    }
    back.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (returning) { event.preventDefault(); return; }
      const hero = document.querySelector('#detail-media img, #static-intro .dv-detail-image img');
      if (motion.matches || !point || !panorama?.complete || !panorama.naturalWidth ||
          !hero?.complete || !hero.naturalWidth || !Element.prototype.animate || !('onpagereveal' in window)) return;
      const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
      if (!w || !h) return;
      const overlay = node('div','dv-spatial dv-spatial-reverse');
      overlay.setAttribute('aria-hidden','true');
      const original = node('img','dv-spatial-panorama');
      original.src = panorama.src;
      original.alt = '';
      original.style.filter = 'brightness(1.045) contrast(1.035) saturate(1.045)';
      const fit = Math.max(w/panorama.naturalWidth,h/panorama.naturalHeight);
      const iw = panorama.naturalWidth*fit, ih = panorama.naturalHeight*fit;
      original.style.width = iw+'px';
      original.style.height = ih+'px';
      const zoom = 1.65;
      const near = xy(clamp(w*.52-point.x*iw*zoom,w-iw*zoom,0),
        clamp(h*.48-point.y*ih*zoom,h-ih*zoom,0),zoom);
      const wide = xy((w-iw)*(scene.mobileCenterX ?? .5),(h-ih)*.5);
      const landing = node('img','dv-spatial-destination');
      landing.src = hero.currentSrc || hero.src;
      landing.alt = '';
      if (id === 'hai-dang-vung-tau') landing.style.setProperty('--dv-subject','34%');
      if (!original.complete || !original.naturalWidth || !landing.complete || !landing.naturalWidth) return;
      overlay.append(original,landing);
      event.preventDefault();
      const href = back.href;
      returning = {overlay, committed:false, go() {
        if (!returning || returning.committed) return;
        returning.committed = true;
        clearTimeout(returning.timer);
        returning.watchdog = setTimeout(reset,9000);
        location.assign(href);
      }};
      try {
        document.body.append(overlay);
        const animate = (el, frames, duration, delay=0, easing='cubic-bezier(.42,.04,.22,1)') =>
          el.animate(frames,{duration,delay,easing,fill:'both'});
        // First re-enter the actual landmark photo, then reveal the same aerial
        // view and pull back. No invented intermediate geography.
        animate(overlay,[{opacity:0},{opacity:1}],170,0,'ease-out');
        animate(landing,[{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(1.035)',offset:.23},
          {opacity:0,transform:'scale(1.08)'}],850);
        animate(original,[{transform:near},{transform:wide}],1320,380,'cubic-bezier(.20,.60,.25,1)');
        returning.timer = setTimeout(() => returning?.go(),1740);
      } catch { returning.go(); }
    });
  }
  window.addEventListener('pageshow', reset);
  window.addEventListener('resize', () => returning?.go());
  motion.addEventListener?.('change', () => { if (motion.matches) returning?.go(); });
  window.addEventListener('keydown', event => {
    if (returning && !returning.committed && event.key === 'Escape') {
      event.preventDefault(); reset(); back?.focus({preventScroll:true});
    }
  });
  window.addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    if (!from || params.get('spatial') !== '1' || motion.matches ||
        window.navigation?.activation?.navigationType !== 'push') {
      transition.skipTransition();
      return;
    }
    const heading = document.querySelector('#detail-content:not([hidden]) #detail-title, #static-intro .dv-detail-heading');
    if (!heading) { transition.skipTransition(); return; }
    heading.classList.add('dv-spatial-arrival-name');
    transition.finished.finally(() => heading.classList.remove('dv-spatial-arrival-name')).catch(() => {});
  });
  window.addEventListener('pageswap', event => {
    if (!returning?.committed) event.viewTransition?.skipTransition();
  });
})();
