'use strict';

const chapters = [...document.querySelectorAll('.chapter')];
const links = [...document.querySelectorAll('[data-chapter]')];
let active = '';
let queued = false;

function updateChapter() {
  queued = false;
  const readingLine = Math.max(85, innerHeight * 0.48);
  const found = chapters.filter(chapter => chapter.getBoundingClientRect().top <= readingLine).pop();
  const id = found?.id || '';
  if (id === active) return;
  active = id;
  links.forEach(link => {
    if (link.dataset.chapter === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function scheduleChapter() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(updateChapter);
  }
}

addEventListener('scroll', scheduleChapter, { passive: true });
addEventListener('resize', scheduleChapter);
addEventListener('pageshow', scheduleChapter);
scheduleChapter();
