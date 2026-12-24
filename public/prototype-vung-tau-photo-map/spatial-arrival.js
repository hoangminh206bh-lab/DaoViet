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
  let shell = null;
  if (params.get('embedded') === '1' && parent !== window) {
    try { shell = parent.DAO_VIET_SPATIAL_SHELL || null; } catch {}
  }
  const node = (tag, cls) => Object.assign(document.createElement(tag), {className:cls});
  const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
  const xy = (x,y,s=1) => `translate3d(${x}px,${y}px,0) scale(${s})`;
  function reset() {
    if (!returning) return;
    clearTimeout(returning.timer);
    clearTimeout(returning.watchdog);
    returning.overlay.remove();
    returning.clip?.cancel();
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
    const view = params.get('returnView');
    if (view && /^[0-9.,-]{1,100}$/.test(view)) map.searchParams.set('view',view);
    back.href = map.href;
    back.textContent = '← Trở về bản đồ ảnh';
    if (point && !motion.matches) {
      panorama = new Image();
      panorama.src = new URL('prototype-vung-tau-photo-map/' + scene.src, document.baseURI).href;
      panorama.decode?.().catch(() => {});
    }
    const playBack = async (event, pop=false) => {
      if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
      if (returning) { event?.preventDefault(); return; }
      const hero = document.querySelector('#detail-media img, #static-intro .dv-detail-image img');
      if (motion.matches || !point || !panorama?.complete || !panorama.naturalWidth ||
          !hero?.complete || !hero.naturalWidth || !Element.prototype.animate || (!shell && !('onpagereveal' in window))) {
        if (shell) { event?.preventDefault(); shell.close(window,false,pop); }
        return;
      }
      const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
      if (!w || !h) { if(shell) { event?.preventDefault(); shell.close(window,false,pop); } return; }
      const overlay = node('div','dv-spatial dv-spatial-reverse');
      overlay.setAttribute('aria-hidden','true');
      const original = node('img','dv-spatial-panorama');
      original.src = panorama.src;
      original.alt = '';
      original.style.filter = 'brightness(1.045) contrast(1.035) saturate(1.045)';
      const saved = shell && parent.DAO_VIET_MAP_RETURN_RECT?.();
      const fit = Math.max(w/panorama.naturalWidth,h/panorama.naturalHeight);
      const iw = saved?.width || panorama.naturalWidth*fit, ih = saved?.height || panorama.naturalHeight*fit;
      original.style.width = iw+'px';
      original.style.height = ih+'px';
      const cover = Math.max(w/iw,h/ih);
      const zoom = Math.max(cover,Math.min(cover*1.16,panorama.naturalWidth / iw * 1.12));
      const near = xy(clamp(w*.52-point.x*iw*zoom,w-iw*zoom,0),
        clamp(h*.48-point.y*ih*zoom,h-ih*zoom,0),zoom);
      const wide = saved ? xy(saved.left,saved.top) : xy((w-iw)*.5,(h-ih)*.5);
      const landing = node('img','dv-spatial-destination');
      landing.src = hero.currentSrc || hero.src;
      landing.alt = '';
      if (id === 'hai-dang-vung-tau') landing.style.setProperty('--dv-subject','34%');
      overlay.append(original,landing);
      event?.preventDefault();
      const href = back.href;
      returning = {overlay, committed:false, go() {
        if (!returning || returning.committed) return;
        returning.committed = true;
        clearTimeout(returning.timer);
        returning.watchdog = setTimeout(reset,9000);
        if (shell) shell.close(window,overlay.isConnected,pop);
        else location.assign(href);
      }};
      const flight=returning;
      const decoded = img => img.complete && img.naturalWidth ? Promise.resolve(true) :
        img.decode?.().then(()=>Boolean(img.naturalWidth),()=>false) || Promise.resolve(false);
      const ready=await Promise.race([Promise.all([decoded(original),decoded(landing)]).then(results=>results.every(Boolean)),
        new Promise(resolve=>setTimeout(()=>resolve(false),850))]);
      if (returning!==flight || flight.committed) return;
      if (!ready) { flight.go(); return; }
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
        if (saved) returning.clip = shell.clipReturn(window,saved.clip);
        returning.timer = setTimeout(() => returning?.go(),1740);
      } catch { returning.go(); }
    };
    back.addEventListener('click',playBack);
    if (shell) window.DAO_VIET_EMBEDDED_BACK = playBack;
  }
  if (shell) {
    window.DAO_VIET_EMBEDDED_RESET = reset;
    // Language switching is an actual site navigation, not an embedded route.
    document.addEventListener('change', event => {
      const select=event.target;
      if (select.id !== 'dv-language-select' || !['en','zh-Hans','ko','ja'].includes(select.value)) return;
      event.stopImmediatePropagation();
      const url=new URL('international.html',document.baseURI);
      url.searchParams.set('region','vung-tau');
      url.searchParams.set('place',id);
      url.searchParams.set('lang',select.value);
      parent.location.assign(url.href);
    },true);

    // Keep true site actions in the main tab, and in-page citations inside the
    // detail view without producing iframe history entries.
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href]');
      if (!link || link === back || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname === location.pathname && url.hash) {
        event?.preventDefault();
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) { const disclosure=target.closest('details'); if(disclosure) disclosure.open=true; target.scrollIntoView(); }
      } else {
        event?.preventDefault();
        parent.location.assign(url.href);
      }
    });
    const hero = document.querySelector('#detail-media img, #static-intro .dv-detail-image img');
    const ready = () => { if (hero?.naturalWidth && document.readyState==='complete') shell.ready(window,id); };
    window.addEventListener('load',ready,{once:true});
    if (hero?.decode) hero.decode().then(ready,()=>{});
    else if (hero?.complete) ready();
    else hero?.addEventListener('load',ready,{once:true});
  }
  window.addEventListener('pageshow', reset);
  window.addEventListener('resize', () => returning?.go());
  motion.addEventListener?.('change', () => { if (motion.matches) returning?.go(); });
  window.addEventListener('keydown', event => {
    if (returning && !returning.committed && event.key === 'Escape') {
      event?.preventDefault(); reset(); back?.focus({preventScroll:true});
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
