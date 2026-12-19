(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const from = params.get('from') === 'photo-map';
  const id = document.body.dataset.placeId;
  if (from) {
    const back = document.getElementById('detail-return');
    const map = new URL('prototype-vung-tau-photo-map/', document.baseURI);
    map.searchParams.set('place', id);
    const angle = params.get('angle');
    if (/^[0-2]$/.test(angle || '')) map.searchParams.set('angle', angle);
    back.href = map.href;
    back.textContent = '← Bản đồ ảnh Vũng Tàu';
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    if (!from || params.get('spatial') !== '1' || motion.matches ||
        navigation.activation?.navigationType !== 'push') {
      transition.skipTransition();
      return;
    }
    const heading = document.querySelector('#detail-content:not([hidden]) #detail-title, #static-intro .dv-detail-heading');
    if (!heading) { transition.skipTransition(); return; }
    heading.classList.add('dv-spatial-arrival-name');
    transition.finished.finally(() => heading.classList.remove('dv-spatial-arrival-name')).catch(() => {});
  });
  window.addEventListener('pageswap', (event) => event.viewTransition?.skipTransition());
})();
