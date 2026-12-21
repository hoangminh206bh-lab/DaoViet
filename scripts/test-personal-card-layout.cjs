'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'css/personalization.css'), 'utf8');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

assert.match(css, /\.personal-card\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;[^}]*overflow:\s*hidden;/s,
  'personal cards should remain clipped shells with a vertical flex layout');
assert.match(css, /\.personal-card-body\s*\{(?=[^}]*display:\s*flex;)(?=[^}]*flex:\s*1;)(?=[^}]*min-height:\s*0;)[^}]*\}/s,
  'card bodies should flex inside their cards without forcing the parent to grow');
assert.doesNotMatch(css, /\.personal-card-body\s*\{[^}]*min-height:\s*100%/s,
  'card bodies must not impose a percentage minimum height that escapes the card');
assert.doesNotMatch(css, /\.personal-card(?:-body)?\s*\{[^}]*[;{]\s*height\s*:/s,
  'card sizing should remain content-driven instead of using a fixed height');
assert.doesNotMatch(css, /(?:-webkit-)?line-clamp\s*:|text-overflow\s*:\s*ellipsis/i,
  'long card titles and descriptions must not be truncated');
assert.doesNotMatch(css, /\.personal-card-body\s*\{[^}]*overflow\s*:\s*(?:hidden|clip)/s,
  'the card body must remain able to show all content');
assert.match(css, /\.personalization-actions button,\s*\.personal-view-actions button,\s*\.personal-card-actions button,\s*\.personal-card-actions a,\s*\.personal-retry-button\s*\{[^}]*min-height:\s*48px;/s,
  'card controls should keep their 48px touch target');
assert.match(css, /\.personalization-actions\s*,\s*\.personal-view-actions\s*,\s*\.personal-card-actions\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;/s,
  'action rows should be allowed to wrap rather than overflow narrow cards');
assert.match(css, /@media\s*\(max-width:\s*599px\)[\s\S]*?\.personal-card-actions\s*>\s*\*\s*\{\s*flex:\s*1\s+1\s+120px;/s,
  'card actions should retain a wrapping, touch-friendly layout on small screens');
assert.match(homepage, /css\/personalization\.css\?v=20261221-longdinh1/,
  'the personalization stylesheet must use the current cache key (two-tier results + card layout)');

console.log('PASS: personalized card flex layout, clipped card boundary, wrapping actions, and CSS cache-bust.');
