// Real-browser checks with the system Chrome against `astro preview` of dist/.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { CHROME_PATH, startPreview } from './helpers.mjs';

const WIDTHS = [320, 390, 768, 1024, 1440];
const PATHS = ['/', '/km'];
const SCHEMES = ['light', 'dark'];

let server;
let browser;

before(async () => {
  server = await startPreview();
  browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
});

after(async () => {
  await browser?.close();
  await server?.stop();
});

/** Open a page at a width/scheme and run fn(page). */
export async function withPage({ path = '/', width = 390, scheme = 'light', reducedMotion = false, js = true }, fn) {
  const page = await browser.newPage();
  try {
    await page.setJavaScriptEnabled(js);
    await page.setViewport({ width, height: 844 });
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' },
    ]);
    await page.goto(server.url + path, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    return await fn(page);
  } finally {
    await page.close();
  }
}

// ---------- Global constraints ----------

for (const path of [...PATHS, '/privacy']) {
  for (const width of WIDTHS) {
    for (const scheme of SCHEMES) {
      test(`${path} @${width} ${scheme}: no horizontal scroll`, () =>
        withPage({ path, width, scheme }, async (page) => {
          const { sw, iw } = await page.evaluate(() => ({
            sw: document.documentElement.scrollWidth,
            iw: window.innerWidth,
          }));
          assert.ok(sw <= iw, `scrollWidth ${sw} > innerWidth ${iw}`);
        }));
    }
  }
}

for (const path of PATHS) {
  for (const width of [320, 390]) {
    test(`${path} @${width}: tap targets >= 44px tall`, () =>
      withPage({ path, width }, async (page) => {
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('a, button, summary')]
            .filter((el) => !el.closest('p') && !el.classList.contains('skip-link'))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
            })
            .filter((el) => el.getBoundingClientRect().height < 44)
            .map((el) => `${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().height)}px`),
        );
        assert.deepEqual(small, []);
      }));
  }

  for (const width of [320, 1440]) {
    test(`${path} @${width}: no visible text under 14px`, () =>
      withPage({ path, width }, async (page) => {
        const tiny = await page.evaluate(() => {
          const out = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            const el = node.parentElement;
            if (!node.textContent.trim() || !el || el.closest('[aria-hidden="true"], .skip-link, script, style')) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < 14) out.push(`${el.tagName.toLowerCase()}.${el.className} "${node.textContent.trim().slice(0, 30)}" ${size}px`);
          }
          return out;
        });
        assert.deepEqual(tiny, []);
      }));
  }
}

// ---------- Task 2: official store badges ----------
for (const path of PATHS) {
  for (const width of [320, 1440]) {
    test(`${path} @${width}: badges same height, not stretched`, () =>
      withPage({ path, width }, async (page) => {
        const groups = await page.evaluate(() =>
          // Compare the link boxes: Google's PNG carries transparent padding that CSS cancels with
          // negative margins, so the visible badge is the link box, not the img box.
          [...document.querySelectorAll('.badges')].map((g) =>
            [...g.querySelectorAll('a')].map((a) => {
              const img = a.querySelector('img');
              const r = img.getBoundingClientRect();
              return { h: a.getBoundingClientRect().height, w: r.width, ih: r.height, nat: img.naturalWidth / img.naturalHeight };
            }),
          ),
        );
        assert.ok(groups.length >= 2, 'expected badges in hero and download');
        for (const imgs of groups) {
          assert.equal(imgs.length, 2);
          assert.ok(Math.abs(imgs[0].h - imgs[1].h) <= 1, `heights ${imgs[0].h} vs ${imgs[1].h}`);
          for (const i of imgs) assert.ok(Math.abs(i.w / i.ih / i.nat - 1) <= 0.02, `aspect ${i.w / i.ih} vs ${i.nat}`);
        }
      }));
  }
}
