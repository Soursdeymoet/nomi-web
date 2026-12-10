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

// ---------- Task 3: copy keys and header ----------
for (const [lang, file] of Object.entries(pages)) {
  test(`${lang}: header nav order is safety, features, faq`, () => {
    const nav = readDist(file).match(/<nav class="nav"[\s\S]*?<\/nav>/)[0];
    const ids = [...nav.matchAll(/href="[^"]*#([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ['safety', 'features', 'faq']);
  });
}

test('ui.ts has non-empty hero keys in both languages', async () => {
  const { ui } = await import('../src/i18n/ui.ts');
  for (const lang of ['en', 'km']) {
    for (const key of ['hero.title.lead', 'hero.title.accent', 'hero.bubble.in', 'hero.bubble.out', 'hero.safetyLink', 'hero.duo.alt', 'hero.chat.alt']) {
      assert.ok(ui[lang][key]?.trim(), `${lang} ${key} missing`);
    }
  }
});

// ---------- Task 4: hero ----------
const accents = { en: 'near you', km: 'នៅក្បែរអ្នក' };
for (const [lang, file] of Object.entries(pages)) {
  const hero = () => readDist(file).match(/<section[^>]*class="hero[^"]*"[\s\S]*?<\/section>/)?.[0] ?? '';
  test(`${lang}: h1 highlights "${accents[lang]}"`, () => {
    const h1 = hero().match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? '';
    // The accent may carry its decorative underline SVG after the text.
    assert.match(h1, new RegExp(`<span class="accent"[^>]*>${accents[lang]}(<svg[\\s\\S]*?</svg>)?</span>`));
  });
  test(`${lang}: two decorative chat bubbles`, () => {
    const bubbles = hero().match(/<div[^>]*data-bubble[^>]*>/g) ?? [];
    assert.equal(bubbles.length, 2);
    for (const b of bubbles) assert.match(b, /aria-hidden="true"/);
  });
  test(`${lang}: hero has no location badge (owner removed it)`, () => {
    assert.doesNotMatch(hero(), /class="eyebrow|class="live"|Phnom Penh|ភ្នំពេញ/);
  });
  test(`${lang}: hero links to #safety and loads the Duo screen eagerly`, () => {
    assert.match(hero(), /<a[^>]*class="safety-link"[^>]*href="#safety"|<a[^>]*href="#safety"[^>]*class="safety-link"/);
    assert.match(hero(), /<img[^>]*nearby[^>]*fetchpriority="high"|<img[^>]*fetchpriority="high"[^>]*nearby/);
  });
}

// ---------- Task 5: order and safety cards ----------
for (const [lang, file] of Object.entries(pages)) {
  test(`${lang}: sections in order top, safety, how, features, faq, download`, () => {
    const main = readDist(file);
    const ids = [...main.matchAll(/<section[^>]*id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ['top', 'safety', 'how', 'features', 'faq', 'download']);
  });
  test(`${lang}: safety has five cards`, () => {
    const safety = readDist(file).match(/<section[^>]*id="safety"[\s\S]*?<\/section>/)[0];
    assert.equal((safety.match(/<li class="card"/g) ?? []).length, 5);
  });
}

// ---------- Task 6/6c: screen gallery (auto-advancing carousel) ----------
for (const [lang, file] of Object.entries(pages)) {
  const features = () => readDist(file).match(/<section[^>]*id="features"[\s\S]*?<\/section>/)?.[0] ?? '';
  test(`${lang}: gallery has 5 slides and 30 device figures, no tabs`, () => {
    const f = features();
    assert.match(f, /aria-roledescription="carousel"/);
    assert.equal((f.match(/aria-roledescription="slide"/g) ?? []).length, 5);
    assert.equal((f.match(/<figure[^>]*data-device="(ios|android)-(phone|tablet|foldable)"/g) ?? []).length, 30);
    assert.doesNotMatch(f, /role="tab"/);
  });
  test(`${lang}: gallery has platform + form switches, a pause button and five dots`, () => {
    const f = features();
    assert.equal((f.match(/<button[^>]*data-platform-button=[^>]*aria-pressed=|<button[^>]*aria-pressed=[^>]*data-platform-button=/g) ?? []).length, 2);
    assert.equal((f.match(/<button[^>]*data-form-button=[^>]*aria-pressed=|<button[^>]*aria-pressed=[^>]*data-form-button=/g) ?? []).length, 3);
    assert.match(f, /<button[^>]*data-pause/);
    assert.equal((f.match(/<button[^>]*data-dot=/g) ?? []).length, 5);
  });
  test(`${lang}: five fading captions outside the sliding track, hidden from screen readers`, () => {
    const f = features();
    const captions = f.match(/<div[^>]*class="captions"[^>]*>/)?.[0] ?? '';
    assert.match(captions, /aria-hidden="true"/);
    assert.equal((f.match(/<div[^>]*class="caption"/g) ?? []).length, 5);
    const track = f.match(/<div[^>]*class="track"[\s\S]*$/)[0];
    assert.doesNotMatch(track.split('class="dots')[0], /class="caption"/, 'captions must not slide with the track');
  });
  test(`${lang}: old alternating feature articles are gone`, () => {
    assert.doesNotMatch(readDist(file), /<article[^>]*class="feature/);
  });
}

// ---------- Task 7: motion ----------
import { builtCss } from './helpers.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { root } from './helpers.mjs';

test('hidden-initial motion styles only apply under .motion-ready', () => {
  const css = builtCss();
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, sel, body]) => /data-(reveal|bubble)/.test(sel) && /opacity:\s*0(?![.\d])/.test(body));
  assert.ok(rules.length > 0, 'expected hidden-initial rules for [data-reveal]/[data-bubble]');
  for (const [, sel] of rules) {
    for (const part of sel.split(',')) assert.match(part.trim(), /^\.motion-ready\b/, `unscoped: ${part.trim()}`);
  }
});

test('landing page has reveal targets', () => {
  assert.ok((readDist('index.html').match(/data-reveal/g) ?? []).length >= 8);
});

test('landing JS is at most 10 KB gzipped', () => {
  const html = readDist('index.html');
  const srcs = [...html.matchAll(/<script[^>]*src="(\/_astro\/[^"]+\.js)"/g)].map((m) => m[1]);
  const files = new Set(srcs);
  // Follow static imports one level (Astro splits shared chunks).
  for (const s of srcs) {
    const code = readFileSync(path.join(root, 'dist', s), 'utf8');
    for (const m of code.matchAll(/from\s*"\.\/([^"]+\.js)"/g)) files.add('/_astro/' + m[1]);
  }
  const total = [...files].reduce((n, f) => n + gzipSync(readFileSync(path.join(root, 'dist', f))).length, 0);
  assert.ok(total <= 10 * 1024, `${total} bytes gzipped across ${[...files].join(', ')}`);
});

// Astro's HTML compression drops a line break that sits between a word and a link, gluing them
// together ("See ourChild safety standards"). Every built page must keep the space.
test('no word is glued to the start of a link on any page', () => {
  const pages = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) pages.push(p);
    }
  };
  walk(path.join(root, 'dist'));
  const glued = pages.flatMap((p) =>
    [...readFileSync(p, 'utf8').matchAll(/[\p{L}\p{N},;:]<a\s[^>]*>[^<]{0,30}/gu)].map((m) => `${path.relative(root, p)}: ${m[0]}`),
  );
  assert.deepEqual(glued, []);
});

// ---------- Realistic phone frames ----------
for (const [lang, file] of Object.entries(pages)) {
  const html = () => readDist(file);
  test(`${lang}: hero is one partly folded Duo plus one chat iPhone; only the Duo's first half is announced`, () => {
    const hero = html().match(/<section[^>]*class="hero[^"]*"[\s\S]*?<\/section>/)[0];
    assert.equal((hero.match(/class="duo\b/g) ?? []).length, 1);
    assert.equal((hero.match(/class="half half-[lr]\b/g) ?? []).length, 2);
    assert.equal((hero.match(/data-model="iphone"/g) ?? []).length, 1, 'one chat iPhone in front');
    const imgs = (hero.match(/<img[^>]*>/g) ?? []).filter((i) => i.includes('nearby'));
    assert.equal(imgs.length, 2);
    assert.match(imgs[0], /alt="[^"]{10,}"/);
    assert.match(imgs[1], /\salt(="")?[\s>]/, "empty alt");
    assert.match(imgs[1], /aria-hidden="true"/);
  });
  test(`${lang}: gallery uses the iPhone frame for iOS phones and an Android frame for Android phones`, () => {
    const figs = (id) => html().match(new RegExp(`<figure[^>]*data-device="${id}"[^>]*>[\\s\\S]*?</figure>`, 'g')) ?? [];
    assert.equal(figs('ios-phone').length, 5);
    assert.equal(figs('android-phone').length, 5);
    for (const f of figs('ios-phone')) assert.match(f, /data-model="iphone"[\s\S]*class="island"/);
    for (const f of figs('android-phone')) {
      assert.match(f, /data-model="android"[\s\S]*class="punch-hole"/);
      assert.doesNotMatch(f, /class="island"/);
    }
  });
}

// ---------- Support contact form (no support inbox; the API takes messages) ----------
test('support page has the contact form posting to the support API', () => {
  const html = readDist('support.html');
  const form = html.match(/<form[^>]*id="contact"[\s\S]*?<\/form>/)?.[0] ?? '';
  assert.match(form, /data-endpoint="https:\/\/api\.nomi-chat\.app\/api\/v1\/support\/contact"/);
  for (const name of ['name', 'phoneNumber', 'contact', 'subject', 'message']) {
    assert.match(form, new RegExp(`name="${name}"`), `${name} field missing`);
  }
  for (const name of ['contact', 'subject', 'message']) {
    assert.match(form, new RegExp(`name="${name}"[^>]*required`), `${name} should be required`);
  }  assert.match(form, /data-subjects="https:\/\/api\.nomi-chat\.app\/api\/v1\/support\/subjects"/);
  const select = form.match(/<select[^>]*name="subject"[\s\S]*?<\/select>/)?.[0] ?? '';
  for (const code of ['CANNOT_LOGIN', 'ACCOUNT_DELETION', 'OTHER']) {
    assert.match(select, new RegExp(`<option value="${code}"`), `${code} subject missing`);
  }
});

test('delete-account links to the form with the deletion subject', () => {
  assert.match(readDist('delete-account.html'), /href="\/support\?subject=ACCOUNT_DELETION#contact"/);
});

for (const file of ['support.html', 'delete-account.html', 'child-safety.html', 'privacy.html', 'terms.html']) {
  test(`${file}: no mailto links to an inbox that doesn't exist`, () => {
    assert.doesNotMatch(readDist(file), /mailto:|support@nomi-chat\.app/);
  });
}
