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

// ---------- Task 2: official store badges ----------
const APPLE = 'https://apps.apple.com/app/id6835554197';
const PLAY = 'https://play.google.com/store/apps/details?id=com.nomi.chat';

for (const [lang, file] of Object.entries(pages)) {
  test(`${lang}: store links wrap an official badge image with alt text`, () => {
    const html = readDist(file);
    for (const href of [APPLE, PLAY]) {
      const re = new RegExp(`<a[^>]*href="${href.replace(/[.?]/g, '\\$&')}"[^>]*>\\s*<img[^>]*alt="[^"]+"`, 'g');
      assert.ok((html.match(re) ?? []).length >= 2, `${href} badge image missing (need hero + download)`);
    }
  });
  test(`${lang}: old text badges are gone`, () => {
    assert.doesNotMatch(readDist(file), /class="badge"[^>]*>\s*<svg/);
  });
}
