// WCAG contrast of the color tokens in src/styles/global.css, light and dark.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokens } from './helpers.mjs';

function rgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}
function lum(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const pairs = [
  ['ink', 'surface', 7],
  ['ink', 'surface-2', 7],
  ['ink', 'card', 7],
  ['ink-2', 'surface', 4.5],
  ['ink-2', 'surface-2', 4.5],
  ['ink-2', 'card', 4.5],
  ['ink-3', 'surface', 4.5],
  ['ink-3', 'surface-2', 4.5],
  ['pink-strong', 'pink-soft', 4.5],
  ['#ffffff', 'pink-solid', 4.5],
  ['pink', 'surface', 3],
  ['pink', 'blush', 3],
];

for (const scheme of ['light', 'dark']) {
  const t = tokens(scheme);
  const val = (k) => (k.startsWith('#') ? k : t[k]);
  for (const [fg, bg, min] of pairs) {
    test(`${scheme}: ${fg} on ${bg} >= ${min}:1`, () => {
      assert.ok(val(fg), `token --${fg} missing`);
      assert.ok(val(bg), `token --${bg} missing`);
      const r = ratio(val(fg), val(bg));
      assert.ok(r >= min, `${fg} ${val(fg)} on ${bg} ${val(bg)} is ${r.toFixed(2)}:1`);
    });
  }
}
