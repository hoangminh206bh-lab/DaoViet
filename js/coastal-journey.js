'use strict';
const sections = [...document.querySelectorAll('.chapter, #ban-do')];
const links = [...document.querySelectorAll('[data-chapter]')];
const nav = document.querySelector('.chapter-nav .nav-inner');
const pins = [...document.querySelectorAll('.map-frame svg g')];
const chapters = [...document.querySelectorAll('.chapter')];
let active = '', queued = false;
function updateChapter() {
  queued = false;
  const line = Math.max(85, innerHeight * .48);
  const found = sections.filter(section => !section.hidden && section.getBoundingClientRect().top <= line).pop();
  const id = found?.id || '';
  if (id === active) return;
  active = id;
  links.forEach(link => {
    if (link.dataset.chapter === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  pins.forEach((pin, i) => pin.classList.toggle('is-current', chapters[i]?.id === id));
  // Scroll only the sticky navigation's horizontal track, never the document.
  const current = nav?.querySelector('[aria-current]');
  if (current && nav.scrollWidth > nav.clientWidth && !nav.contains(document.activeElement)) {
    const rect=current.getBoundingClientRect(), outer=nav.getBoundingClientRect();
    if(rect.left<outer.left || rect.right>outer.right) nav.scrollLeft+=rect.left-outer.left-12;
  }
}
function scheduleChapter() {
  if (!queued) { queued = true; requestAnimationFrame(updateChapter); }
}
addEventListener('scroll',scheduleChapter,{passive:true});
addEventListener('resize',scheduleChapter);
addEventListener('pageshow',scheduleChapter);
scheduleChapter();
