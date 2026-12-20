(() => {
  'use strict';
  if (!window.history?.pushState || !window.URL || !('inert' in HTMLElement.prototype)) return;
  const mapUrl = location.href;
  const mapTitle = document.title;
  const base = document.createElement('base');
  base.href = new URL('.', mapUrl).href;
  document.head.prepend(base);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const entries = new Map();
  const ids = new Set(['bai-sau','hai-dang-vung-tau','bach-dinh','bai-truoc','mui-nghinh-phong','dinh-than-thang-tam','thap-quang-truong-tam-thang','tuong-chua-kito-vua']);
  let shown = null, opening = false, closing = false, previousFocus = null, previousOverflow = '';
  let mapNodes = [];
  const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
  const canonical = href => {
    const url = new URL(href,base.href);
    const id = url.pathname.match(/\/dia-danh\/vung-tau\/([a-z0-9-]+)\.html$/)?.[1];
    if (url.origin !== location.origin || !ids.has(id)) return null;
    const angle = url.searchParams.get('angle') || '0';
    const frameUrl = new URL(url.pathname,url.origin);
    frameUrl.searchParams.set('from','photo-map');
    frameUrl.searchParams.set('angle',angle);
    frameUrl.searchParams.set('embedded','1');
    for (const key of ['returnPlace','returnY','returnCollapsed','returnView']) {
      if (url.searchParams.has(key)) frameUrl.searchParams.set(key,url.searchParams.get(key));
    }
    return {key:id+':'+angle,id,url:frameUrl.href};
  };
  function remove(entry) {
    if (entry === shown) return;
    entry.frame.remove();
    entries.delete(entry.key);
    entry.finish(false);
  }
  function prepare(href) {
    const target = canonical(href);
    if (!target) return null;
    if (entries.has(target.key)) return entries.get(target.key);
    // At most two live detail views; a different angle never piles up frames.
    for (const entry of entries.values()) {
      if (entries.size < 2) break;
      if (entry !== shown) remove(entry);
    }
    const frame = document.createElement('iframe');
    frame.className = 'dv-detail-frame';
    frame.title = 'Chi tiết địa danh Vũng Tàu';
    frame.setAttribute('aria-hidden','true');
    frame.inert = true;
    frame.tabIndex = -1;
    frame.src = target.url;
    let resolve;
    const ready = new Promise(r => { resolve=r; });
    const entry = {...target,frame,ready,ok:false,finish(ok) {
      if (entry.done) return;
      entry.done = true;
      entry.ok = ok;
      resolve(ok);
    }};
    entries.set(entry.key,entry);
    frame.addEventListener('load', () => {
      // Authentication, 404, or any unexpected document must never be shown
      // as a landmark; use the ordinary real URL in that case.
      try {
        const doc = frame.contentDocument;
        if (doc?.body?.dataset.placeId !== entry.id || !doc.querySelector('#detail-return')) entry.finish(false);
        else if (doc.readyState === 'complete') {
          const image = doc.querySelector('#detail-media img, #static-intro .dv-detail-image img');
          if (!image || (image.complete && image.naturalWidth)) entry.finish(true);
          else image.decode().then(()=>entry.finish(true),()=>entry.finish(false));
        }
      } catch { entry.finish(false); }
    });
    document.body.append(frame);
    return entry;
  }
  function warm(hrefs) {
    if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '') || shown || opening || document.querySelector('.dv-spatial')) return;
    const wanted = hrefs.map(canonical).filter(Boolean);
    for (const entry of entries.values()) if (!wanted.some(t=>t.key===entry.key)) remove(entry);
    for (const href of hrefs.slice(0,2)) prepare(href);
  }
  function setMapHidden(hidden) {
    if (hidden) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      mapNodes = [...document.body.children].filter(el=>!el.matches('script,style,.dv-detail-frame,.dv-spatial'));
      mapNodes.forEach(el=>{el.inert=true;});
    } else {
      document.body.style.overflow = previousOverflow;
      mapNodes.forEach(el=>{el.inert=false;}); mapNodes=[];
    }
  }
  async function open(href, {overlay=null,focus=null,push=true}={}) {
    if (opening || shown) return true;
    const entry = prepare(href);
    if (!entry) return false;
    opening = true;
    // Usually this resolves before the flight finishes. A slow/failed network
    // has a bounded direct-link fallback, never an indefinite loading screen.
    const ok = entry.ok || await Promise.race([entry.ready,delay(2200).then(()=>false)]);
    if (!ok) { opening=false; remove(entry); return false; }
    try {
      if (push) history.pushState({dvSpatialDetail:href},'',href);
    } catch { opening=false; return false; }
    previousFocus = focus || document.activeElement;
    shown = entry;
    document.title = entry.frame.contentDocument.title || mapTitle;
    setMapHidden(true);
    entry.frame.inert=false;
    entry.frame.removeAttribute('aria-hidden');
    entry.frame.tabIndex=0;
    entry.frame.classList.add('is-visible');
    try {
      entry.frame.contentWindow.scrollTo(0,0);
      entry.frame.contentDocument.querySelector('#detail-main')?.focus({preventScroll:true});
    } catch {}
    if (!motion.matches) {
      try {
        if (overlay?.animate) {
          await overlay.animate([{opacity:1},{opacity:0}],{duration:260,fill:'both',easing:'ease-out'}).finished;
        } else {
          // A missing/slow image must not make navigation cut abruptly.
          const animation = entry.frame.animate([
            {opacity:0,transform:'scale(1.065)'},{opacity:1,transform:'scale(1)'}
          ],{duration:720,easing:'cubic-bezier(.2,.65,.25,1)',fill:'both'});
          await animation.finished; animation.cancel();
        }
      } catch {}
    }
    opening=false;
    return true;
  }
  function hideNow() {
    const entry=shown;
    if (!entry) return;
    entry.frame.classList.remove('is-visible');
    entry.frame.inert=true;
    entry.frame.setAttribute('aria-hidden','true');
    entry.frame.tabIndex=-1;
    try { entry.frame.contentWindow.DAO_VIET_EMBEDDED_RESET?.(); } catch {}
    shown=null;
    document.title=mapTitle;
    setMapHidden(false);
    previousFocus?.focus({preventScroll:true});
  }
  async function close(frameWindow, fullFlight=true, pop=false) {
    if (!shown || shown.frame.contentWindow !== frameWindow || closing) return false;
    closing=true;
    if (!motion.matches) {
      try { await shown.frame.animate(fullFlight ?
        [{opacity:1},{opacity:0}] : [{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.065)'}],
        {duration:fullFlight?260:720,fill:'both',easing:'ease-in-out'}).finished; }
      catch {}
    }
    if (shown) {
      shown.frame.getAnimations().forEach(a=>a.cancel());
      hideNow();
    }
    closing=false;
    if (!pop && history.state?.dvSpatialDetail) history.back();
    return true;
  }
  window.addEventListener('popstate', async event => {
    const href=event.state?.dvSpatialDetail;
    if (!href) {
      if (shown && !closing) {
        const frame = shown.frame.contentWindow;
        if (frame.DAO_VIET_EMBEDDED_BACK) frame.DAO_VIET_EMBEDDED_BACK(null,true);
        else await close(frame,false,true);
      }
      return;
    }
    if (shown) hideNow();
    if (!(await open(href,{push:false}))) location.replace(href);
  });
  function clipReturn(frameWindow, clip) {
    if (shown?.frame.contentWindow !== frameWindow) return;
    const animation = shown.frame.animate([{clipPath:'inset(0px round 0px)'},{clipPath:clip}],
      {duration:480,delay:1210,fill:'both',easing:'cubic-bezier(.42,.04,.22,1)'});
    return animation;
  }
  function ready(frameWindow, id) {
    for (const entry of entries.values()) {
      if (entry.frame.contentWindow === frameWindow && entry.id===id) {
        entry.finish(true); return;
      }
    }
  }
  window.DAO_VIET_SPATIAL_SHELL={prepare,warm,open,close,ready,clipReturn};
})();
