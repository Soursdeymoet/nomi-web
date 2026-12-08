// Assertions on the built HTML in dist/. Run after `astro build`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDist, distExists } from './helpers.mjs';

const pages = { en: 'index.html', km: 'km.html' };

for (const [lang, file] of Object.entries(pages)) {
  test(`${file} exists with lang="${lang}"`, () => {
    assert.ok(distExists(file), `${file} not built`);
    assert.match(readDist(file), new RegExp(`<html lang="${lang}"`));
  });
}
