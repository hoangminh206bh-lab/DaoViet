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

const focusSource = extractBetween(planner, '  function focusGeneratedItineraryTitle() {', '\n  function showGenerationFeedback');
const suggestionSource = extractBetween(planner, '  function runItinerarySuggestion(targetDayIndex) {', '\n  function setManualPlanMode');

assert.match(template, /<h2 id="itinerary-title" tabindex="-1">/);
assert.match(builtPage, /<h2 id="itinerary-title" tabindex="-1">/);
assert.match(builtPage, /prototype-trip-planner\/planner\.js\?v=20261218-planner-ease1-lazymap1/);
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
assert.equal(mobile.scroll[0].behavior, 'instant', 'keyboard focus and visual result must settle together');

const desktop = exerciseFocus({ titleTop: 88, titleBottom: 112, scrollY: 0, viewportHeight: 768 });
assert.equal(desktop.focus.length, 1);
assert.equal(desktop.scroll.length, 0, 'already-visible desktop result should not jump the page');

const stickyReduced = exerciseFocus({
  titleTop: 10, titleBottom: 34, scrollY: 600, viewportHeight: 844,
  headerPosition: 'sticky', headerRect: { top: 0, bottom: 64 }, reducedMotion: true
});
assert.equal(stickyReduced.scroll[0].top, 530, 'sticky header height should be kept clear above the title');
assert.equal(stickyReduced.scroll[0].behavior, 'instant', 'result scrolling remains non-animated for reduced motion');

function exerciseSuggestion(targetDayIndex, suggestion, shouldThrow = false) {
  let focused = 0;
  let saved = 0;
  const notices = [];
  const current = {
    days: [{ stops: [{ key: 'dalat:ga' }], suggestionWarnings: ['đã có'] }],
    costs: { stay: 375000 },
    interests: ['thien-nhien'],
    activeDay: 0,
    planMode: 'manual',
    origin: '',
    destination: 'dalat'
  };
  const context = {
    current,
    STAGE4: { recommendItinerary(_places, input) {
      if (shouldThrow) {
        input.interests.push('mutated');
        input.fixedDays[0].stops.splice(0);
        throw new Error('test');
      }
      return suggestion;
    } },
    PLACE_INDEX: { 'dalat:xuanhuong': {}, 'dalat:ga': {} },
    PLACES: [],
    fixedDaysForSuggestion() { return current.days.map((day) => ({ stops: day.stops.slice() })); },
    buildStage4Input(fixedDays) { return { fixedDays, interests: current.interests }; },
    syncPlanBasics() {},
    updatePlanModeUI() {},
    renderPlaces() {},
    renderItinerary() {},
    renderBudget() {},
    scheduleDraftSave() { saved++; },
    showGenerationFeedback(isSingleDay, message) { if (message) notices.push({isSingleDay, message}); },
    showNotice() {},
    focusGeneratedItineraryTitle() { focused += 1; }
  };
  vm.runInNewContext(`${suggestionSource}\nrunItinerarySuggestion(targetDayIndex);`, { ...context, targetDayIndex });
  return { focused, saved, notices, current };
}

const validSuggestion = { days: [{ stops: [{ key: 'dalat:xuanhuong' }], warnings: [] }], omittedKeys: [] };
assert.equal(exerciseSuggestion(null, validSuggestion).focused, 1, 'successful full generation should focus the result title');
assert.equal(exerciseSuggestion(0, validSuggestion).focused, 0, 'single-day regeneration should not steal focus');
for (const [result, throws] of [[null, false], [validSuggestion, true], [{ days: [{ stops: [], warnings: [] }], omittedKeys: [] }, false], [{ days: [{ stops: [], warnings: null }], omittedKeys: [] }, false]]) {
  const failed = exerciseSuggestion(null, result, throws);
  assert.equal(failed.focused, 0, 'failed generation should not move focus');
  assert.equal(failed.saved, 0, 'failed generation must not write a new draft');
  assert.match(failed.notices[0].message, /giữ nguyên/);
  assert.deepEqual(failed.current.days, [{ stops: [{ key: 'dalat:ga' }], suggestionWarnings: ['đã có'] }]);
  assert.deepEqual(failed.current.costs, { stay: 375000 });
  assert.deepEqual(failed.current.interests, ['thien-nhien']);
}
assert.equal(exerciseSuggestion(0, null).notices[0].isSingleDay, true);
assert.match(builtPage, /id="generation-feedback" role="status"/);
assert.match(builtPage, /id="day-generation-feedback" role="status"/);
const layoutIds = ['trip-setup-title', 'interests-title', 'generation-title', 'generate-itinerary', 'itinerary-title', 'places-disclosure', 'budget-title'];
for (const html of [template, builtPage]) {
  const positions = layoutIds.map((id) => html.indexOf('id="' + id + '"'));
  assert.ok(positions.every((position, i) => position >= 0 && (!i || position > positions[i - 1])), 'keyboard/reading order must reach trip, interests, generation, result, then advanced tools');
  assert.match(html, /<details id="preferences-details">/, 'optional preferences start closed');
}


console.log('PASS: successful full-plan generation focuses the itinerary title with sticky-header/reduced-motion handling; reload/open and day-only regeneration paths do not trigger this helper.');
