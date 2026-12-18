/* Scroll position controls the veil; no smooth-scroll takeover or delayed navigation. */
(function () {
  'use strict';
  const scene = document.getElementById('final-sea');
  if (!scene || typeof window.matchMedia !== 'function') return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  function paint() {
    frame = 0;
    if (motion.matches) {
      scene.style.removeProperty('--sea-veil');
      return;
    }
    const height = window.innerHeight || 1;
    const y = scene.getBoundingClientRect().top;
    const t = Math.min(1, Math.max(0, (height * .98 - y) / (height * .7)));
    const eased = t * t * (3 - 2 * t);
    scene.style.setProperty('--sea-veil', (.56 * (1 - eased)).toFixed(3));
  }
  function queue() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  window.addEventListener('pageshow', queue);
  if (typeof motion.addEventListener === 'function') motion.addEventListener('change', queue);
  queue();
}());
