'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const planner = fs.readFileSync(path.join(root, 'prototype-trip-planner/planner.js'), 'utf8');
const template = fs.readFileSync(path.join(root, 'prototype-trip-planner/index.html'), 'utf8');
const builtPage = fs.readFileSync(path.join(root, 'lap-ke-hoach.html'), 'utf8');

function extractBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `missing source marker: ${startMarker}`);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, `missing source marker: ${endMarker}`);
  return source.slice(start, end).trim();
}

const focusSource = extractBetween(planner, '  function focusGeneratedItineraryTitle() {', '\n  function runItinerarySuggestion');
const suggestionSource = extractBetween(planner, '  function runItinerarySuggestion(targetDayIndex) {', '\n  function setManualPlanMode');

assert.match(template, /<h2 id="itinerary-title" tabindex="-1">/);
assert.match(builtPage, /<h2 id="itinerary-title" tabindex="-1">/);
assert.match(builtPage, /prototype-trip-planner\/planner\.js\?v=20261217-generated-focus1/);
assert.ok(suggestionSource.indexOf("if (!result ||") < suggestionSource.indexOf("showNotice(summary, '')"));
assert.ok(suggestionSource.indexOf("showNotice(summary, '')") < suggestionSource.indexOf('if (!isSingleDay) focusGeneratedItineraryTitle();'));
assert.equal((planner.match(/if \(!isSingleDay\) focusGeneratedItineraryTitle\(\);/g) || []).length, 1,
  'only a successful full-plan suggestion should request focus/scroll');

function exerciseFocus(options) {
  const calls = { focus: [], scroll: [], attributes: [] };
  const title = {
    setAttribute(name, value) { calls.attributes.push([name, value]); },
    focus(value) { calls.focus.push(value); },
    getBoundingClientRect() { return { top: options.titleTop, bottom: options.titleBottom }; }
  };
  const topbar = options.headerPosition
    ? { getBoundingClientRect: () => options.headerRect }
    : null;
  const context = {
    byId(id) { return id === 'itinerary-title' ? title : null; },
    document: {
      querySelector(selector) { return selector === '.topbar' ? topbar : null; },
      documentElement: { scrollTop: options.scrollY }
    },
    window: {
      pageYOffset: options.scrollY,
      innerHeight: options.viewportHeight,
      getComputedStyle() { return { position: options.headerPosition || 'static' }; },
      matchMedia() { return { matches: Boolean(options.reducedMotion) }; },
      scrollTo(value) { calls.scroll.push(value); }
    }
  };
  vm.runInNewContext(`${focusSource}\nfocusGeneratedItineraryTitle();`, context);
  return calls;
}

const mobile = exerciseFocus({ titleTop: 2251, titleBottom: 2274, scrollY: 559, viewportHeight: 844 });
assert.deepEqual(mobile.attributes, [['tabindex', '-1']]);
assert.equal(mobile.focus.length, 1);
assert.equal(mobile.focus[0].preventScroll, true);
assert.equal(mobile.scroll.length, 1);
assert.equal(mobile.scroll[0].top, 2794);
assert.equal(mobile.scroll[0].behavior, 'smooth');

const desktop = exerciseFocus({ titleTop: 88, titleBottom: 112, scrollY: 0, viewportHeight: 768 });
assert.equal(desktop.focus.length, 1);
assert.equal(desktop.scroll.length, 0, 'already-visible desktop result should not jump the page');

const stickyReduced = exerciseFocus({
  titleTop: 10, titleBottom: 34, scrollY: 600, viewportHeight: 844,
  headerPosition: 'sticky', headerRect: { top: 0, bottom: 64 }, reducedMotion: true
});
assert.equal(stickyReduced.scroll[0].top, 530, 'sticky header height should be kept clear above the title');
assert.equal(stickyReduced.scroll[0].behavior, 'auto', 'reduced-motion preference should disable animated scrolling');

function exerciseSuggestion(targetDayIndex, suggestion) {
  let focused = 0;
  const current = {
    days: [{ stops: [], suggestionWarnings: [] }],
    activeDay: 0,
    planMode: 'manual',
    origin: '',
    destination: 'dalat'
  };
  const context = {
    current,
    STAGE4: { recommendItinerary() { return suggestion; } },
    PLACES: [],
    fixedDaysForSuggestion() { return current.days.map((day) => ({ stops: day.stops })); },
    buildStage4Input() { return {}; },
    syncPlanBasics() {},
    updatePlanModeUI() {},
    renderPlaces() {},
    renderItinerary() {},
    renderBudget() {},
    scheduleDraftSave() {},
    showNotice() {},
    focusGeneratedItineraryTitle() { focused += 1; }
  };
  vm.runInNewContext(`${suggestionSource}\nrunItinerarySuggestion(targetDayIndex);`, { ...context, targetDayIndex });
  return focused;
}

const validSuggestion = { days: [{ stops: [{ key: 'dalat:xuanhuong' }], warnings: [] }], omittedKeys: [] };
assert.equal(exerciseSuggestion(null, validSuggestion), 1, 'successful full generation should focus the result title');
assert.equal(exerciseSuggestion(0, validSuggestion), 0, 'single-day regeneration should not steal focus');
assert.equal(exerciseSuggestion(null, null), 0, 'failed generation should not move focus');

console.log('PASS: successful full-plan generation focuses the itinerary title with sticky-header/reduced-motion handling; reload/open and day-only regeneration paths do not trigger this helper.');
