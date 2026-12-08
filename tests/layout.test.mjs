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
export async function withPage({ path = '/', width = 390, scheme = 'light', reducedMotion = false, js = true, before }, fn) {
  const page = await browser.newPage();
  try {
    if (before) await before(page);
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
            // 0.01px allowance: mid-animation transforms leave float noise like 43.99997.
            .filter((el) => el.getBoundingClientRect().height < 44 - 0.01)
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
          // Compare the link boxes: they are the visible badges.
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

// ---------- Task 3: header ----------
for (const path of PATHS) {
  test(`${path} @390: mobile header shows brand, language and Get the app only`, () =>
    withPage({ path, width: 390 }, async (page) => {
      const r = await page.evaluate(() => {
        const box = (s) => document.querySelector(s)?.getBoundingClientRect();
        const shown = (s) => { const b = box(s); return !!b && b.width > 0 && b.height > 0; };
        return {
          nav: shown('.header .nav'),
          brand: box('.header .brand')?.height,
          lang: box('.header .lang')?.height,
          cta: box('.header .cta')?.height,
          header: box('.header').height,
          brandName: shown('.header .wordmark'),
        };
      });
      assert.equal(r.nav, false, 'section links hidden on phones');
      assert.ok(r.brandName, 'Nomi wordmark visible');
      for (const k of ['brand', 'lang', 'cta']) assert.ok(r[k] >= 44, `${k} ${r[k]}px`);
      assert.ok(r.header <= 64, `header ${r.header}px`);
    }));
}

// ---------- Task 4: hero ----------
for (const path of PATHS) {
  test(`${path} @390: hero stacks h1, badges, then visual`, () =>
    withPage({ path, width: 390 }, async (page) => {
      const r = await page.evaluate(() => {
        const b = (s) => document.querySelector(s).getBoundingClientRect();
        return { h1: b('.hero h1').bottom, badges: b('.hero .badges').bottom, visual: b('.hero-visual').top };
      });
      assert.ok(r.h1 < r.badges, 'h1 above badges');
      assert.ok(r.visual >= r.badges, `visual top ${r.visual} < badges bottom ${r.badges}`);
    }));

  test(`${path} @1024: hero copy and visual side by side`, () =>
    withPage({ path, width: 1024 }, async (page) => {
      const r = await page.evaluate(() => ({
        h1: document.querySelector('.hero h1').getBoundingClientRect().right,
        visual: document.querySelector('.hero-visual').getBoundingClientRect().left,
      }));
      assert.ok(r.visual > r.h1 - 1, `visual left ${r.visual} vs h1 right ${r.h1}`);
    }));

  test(`${path} @320: bubbles stay inside the viewport`, () =>
    withPage({ path, width: 320 }, async (page) => {
      const out = await page.evaluate(() =>
        [...document.querySelectorAll('[data-bubble]')]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.left < 0 || r.right > window.innerWidth)
          .map((r) => `${r.left}-${r.right}`),
      );
      assert.deepEqual(out, []);
    }));
}

// ---------- Task 5: safety cards ----------
for (const [width, cols] of [[390, 1], [768, 2], [1440, 3]]) {
  test(`/ @${width}: safety cards in ${cols} column(s)`, () =>
    withPage({ path: '/', width }, async (page) => {
      const lefts = await page.evaluate(() =>
        [...new Set([...document.querySelectorAll('.safety-cards > li')].map((li) => Math.round(li.getBoundingClientRect().left)))],
      );
      assert.equal(lefts.length, cols, `lefts ${lefts}`);
    }));
}

// ---------- Task 6/6c: screen gallery (auto-advancing carousel) ----------
const KEYS = ['discover', 'lookingFor', 'chat', 'profile', 'privacy'];
const current = (page) => page.$eval('[data-gallery]', (el) => ({ index: Number(el.dataset.current), device: `${el.dataset.platform}-${el.dataset.form}` }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const toGallery = (page) => page.$eval('#features', (el) => el.scrollIntoView());
// Visible image inside the carousel window (not just display:block, but inside the clipping viewport).
const shownImages = (page) =>
  page.evaluate(() => {
    const win = document.querySelector('#features .viewport').getBoundingClientRect();
    return [...document.querySelectorAll('#features figure img')]
      .filter((img) => {
        const r = img.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left >= win.left - 1 && r.right <= win.right + 1;
      })
      .map((img) => img.closest('.track > [data-key]').dataset.key + ':' + img.closest('figure').dataset.device);
  });

for (const path of PATHS) {
  for (const width of [390, 1440]) {
    test(`${path} @${width}: carousel shows exactly one screen`, () =>
      withPage({ path, width }, async (page) => {
        await toGallery(page);
        await sleep(300);
        assert.deepEqual(await shownImages(page), ['discover:ios-phone']);
      }));
  }

  test(`${path}: advances by itself and loops from privacy back to nearby`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await page.mouse.move(0, 0);
      await sleep(4700);
      assert.equal((await current(page)).index, 1, 'advanced to Looking for');
      await page.click('#features [data-dot="4"]');
      await page.mouse.move(0, 0);
      assert.equal((await current(page)).index, 4);
      await sleep(4700);
      assert.equal((await current(page)).index, 0, 'looped to Nearby');
      await sleep(900);
      assert.deepEqual(await shownImages(page), ['discover:ios-phone']);
    }));

  test(`${path}: switching device moves to the next screen on that device`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await page.click('#features [data-dot="1"]');
      await page.click('#features [data-form-button="foldable"]');
      await page.mouse.move(0, 0);
      assert.deepEqual(await current(page), { index: 2, device: 'ios-foldable' });
      await page.waitForFunction(() => {
        const img = document.querySelector('#features .track > [data-key="chat"] figure[data-device="ios-foldable"] img');
        return img && img.complete && img.naturalWidth > 0;
      }, { timeout: 5000 });
      await sleep(900);
      assert.deepEqual(await shownImages(page), ['chat:ios-foldable']);
    }));

  test(`${path}: switching to Android shows the next screen on an Android phone`, () =>
    withPage({ path, width: 390 }, async (page) => {
      await toGallery(page);
      await page.click('#features [data-platform-button="android"]');
      await page.mouse.move(0, 0);
      assert.deepEqual(await current(page), { index: 1, device: 'android-phone' });
      await page.waitForFunction(() => {
        const img = document.querySelector('#features .track > [data-key="lookingFor"] figure[data-device="android-phone"] img');
        return img && img.complete && img.naturalWidth > 0;
      }, { timeout: 5000 });
      await sleep(900);
      assert.deepEqual(await shownImages(page), ['lookingFor:android-phone']);
    }));

  test(`${path}: caption fades in place while the screen slides`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      const captionsLeft = () => page.$eval('#features .captions', (el) => Math.round(el.getBoundingClientRect().left));
      const before = await captionsLeft();
      await page.click('#features [data-dot="1"]');
      await page.mouse.move(0, 0);
      await sleep(250); // mid-transition
      assert.equal(await captionsLeft(), before, 'captions must not move');
      await sleep(900);
      const shown = await page.evaluate(() =>
        [...document.querySelectorAll('#features .caption')].filter((c) => parseFloat(getComputedStyle(c).opacity) > 0.9).map((c) => c.dataset.key),
      );
      assert.deepEqual(shown, ['lookingFor']);
    }));

  test(`${path}: pause button keeps one label and reports its state with aria-pressed`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      const label = () => page.$eval('#features [data-pause]', (b) => b.getAttribute('aria-label'));
      const first = await label();
      await page.click('#features [data-pause]');
      assert.equal(await label(), first);
    }));

  test(`${path}: pause stops the carousel`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await page.click('#features [data-pause]');
      await page.mouse.move(0, 0);
      const before = (await current(page)).index;
      await sleep(4700);
      assert.equal((await current(page)).index, before);
      assert.equal(await page.$eval('#features [data-pause]', (b) => b.getAttribute('aria-pressed')), 'true');
    }));

  test(`${path} reduced motion: no autoplay`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      await toGallery(page);
      await page.mouse.move(0, 0);
      await sleep(4700);
      assert.equal((await current(page)).index, 0);
    }));

  test(`${path}: tablet images load only after choosing Tablet`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await sleep(300);
      // Built filenames are hashed, so match on the tablet images' own URLs.
      const tabletUrls = () =>
        page.evaluate(() => {
          const urls = new Set(
            [...document.querySelectorAll('#features figure[data-device="ios-tablet"] img')].flatMap((img) =>
              [img.src, ...(img.srcset || '').split(',').map((c) => new URL(c.trim().split(' ')[0], location.href).href)].filter(Boolean),
            ),
          );
          return performance.getEntriesByType('resource').filter((e) => urls.has(e.name)).length;
        });
      assert.equal(await tabletUrls(), 0, 'tablet image requested early');
      await page.click('#features [data-form-button="tablet"]');
      await page.waitForFunction(() => {
        const i = document.querySelector('[data-gallery]').dataset.current;
        const img = document.querySelectorAll('#features .track > [data-key]')[i].querySelector('figure[data-device="ios-tablet"] img');
        return img && img.complete && img.naturalWidth > 0;
      }, { timeout: 5000 });
      assert.ok((await tabletUrls()) > 0);
    }));

  test(`${path} @390 no JS: all five screens listed, no controls`, () =>
    withPage({ path, width: 390, js: false }, async (page) => {
      const r = await page.evaluate(() => {
        const vis = (s) => [...document.querySelectorAll(s)].filter((el) => el.getBoundingClientRect().height > 0).length;
        return { slides: vis('#features .track > [data-key]'), controls: vis('#features .controls'), captions: vis('#features .captions') };
      });
      assert.deepEqual(r, { slides: 5, controls: 0, captions: 0 });
    }));
}

// ---------- Task 6b: how it works, FAQ, download ----------
for (const path of PATHS) {
  test(`${path} @390: FAQ rows are padded cards with 44px summaries`, () =>
    withPage({ path, width: 390 }, async (page) => {
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll('#faq details')].map((d) => {
          const s = d.querySelector('summary');
          const range = document.createRange();
          range.selectNodeContents(s);
          return {
            h: s.getBoundingClientRect().height,
            inset: range.getClientRects()[0].left - d.getBoundingClientRect().left,
            bg: getComputedStyle(d).backgroundColor,
          };
        }),
      );
      assert.equal(rows.length, 5);
      for (const r of rows) {
        assert.ok(r.h >= 44, `summary ${r.h}px`);
        assert.ok(r.inset >= 16, `text inset ${r.inset}px`);
        assert.notEqual(r.bg, 'rgba(0, 0, 0, 0)', 'row has a card background');
      }
    }));

  test(`${path}: steps stack at 390 and sit in a row at 1024`, async () => {
    const lefts = (width) =>
      withPage({ path, width }, (page) =>
        page.evaluate(() => [...new Set([...document.querySelectorAll('.steps li')].map((li) => Math.round(li.getBoundingClientRect().left)))].length),
      );
    assert.equal(await lefts(390), 1);
    assert.equal(await lefts(1024), 3);
  });

  for (const scheme of SCHEMES) {
    test(`${path} ${scheme}: download panel is brand pink`, () =>
      withPage({ path, width: 390, scheme }, async (page) => {
        const bg = await page.$eval('#download .panel', (el) => getComputedStyle(el).backgroundColor);
        assert.equal(bg, 'rgb(212, 42, 87)');
      }));
  }
}

// ---------- Task 7: motion ----------
const hiddenMotion = `[...document.querySelectorAll('[data-reveal], [data-bubble]')]
  .filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99)
  .map((el) => el.tagName + '.' + el.className)`;

for (const path of PATHS) {
  test(`${path} no JS: nothing is left invisible`, () =>
    withPage({ path, width: 390, js: false }, async (page) => {
      assert.deepEqual(await page.evaluate(hiddenMotion), []);
    }));

  test(`${path} reduced motion: everything visible right away`, () =>
    withPage({ path, width: 390, reducedMotion: true }, async (page) => {
      await new Promise((r) => setTimeout(r, 300));
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('motion-ready')), false);
      assert.deepEqual(await page.evaluate(hiddenMotion), []);
    }));

  test(`${path} motion on: everything visible after scrolling through`, () =>
    withPage({ path, width: 390 }, async (page) => {
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('motion-ready')), true);
      const height = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= height; y += 400) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await new Promise((r) => setTimeout(r, 120));
      }
      await new Promise((r) => setTimeout(r, 2000));
      assert.deepEqual(await page.evaluate(hiddenMotion), []);
    }));
}

// ---------- Task 8: header at the smallest width ----------
for (const path of PATHS) {
  test(`${path} @320: header items stay on one line`, () =>
    withPage({ path, width: 320 }, async (page) => {
      const tall = await page.evaluate(() =>
        ['.header .brand', '.header .lang', '.header .cta']
          .map((s) => [s, document.querySelector(s).getBoundingClientRect().height])
          .filter(([, h]) => h > 48),
      );
      assert.deepEqual(tall, []);
    }));
}

// ---------- Final review: inactive dots must meet 3:1 (they use full --ink-3, tested >= 4.5:1) ----------
for (const scheme of SCHEMES) {
  test(`/ ${scheme}: inactive carousel dots use the --ink-3 color`, () =>
    withPage({ path: '/', width: 1440, scheme }, async (page) => {
      const r = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--ink-3)';
        document.body.append(probe);
        const ink3 = getComputedStyle(probe).color;
        const dot = document.querySelector('#features [data-dot]:not([aria-current]) span');
        return { ink3, dot: getComputedStyle(dot).backgroundColor };
      });
      assert.equal(r.dot, r.ink3);
    }));
}

// ---------- Bug: page jumped when switching device (frames collapsed until the image decoded) ----------
for (const [width, sel] of [[390, '[data-form-button="tablet"]'], [1440, '[data-form-button="foldable"]'], [390, '[data-platform-button="android"]']]) {
  test(`/ @${width}: carousel keeps its height while switching device (${sel})`, () =>
    withPage({ path: '/', width }, async (page) => {
      await toGallery(page);
      await sleep(500);
      const before = await page.$eval('#features .track', (t) => t.offsetHeight);
      await page.evaluate(() => {
        window.__min = Infinity;
        const t0 = performance.now();
        const rec = () => {
          window.__min = Math.min(window.__min, document.querySelector('#features .track').offsetHeight);
          if (performance.now() - t0 < 800) requestAnimationFrame(rec);
        };
        requestAnimationFrame(rec);
      });
      await page.click(`#features ${sel}`);
      await sleep(1000);
      const min = await page.evaluate(() => window.__min);
      assert.ok(min >= before * 0.75, `track shrank from ${before}px to ${min}px`);
    }));
}

// ---------- Autoplay timing and a visible hover pause ----------
for (const path of PATHS) {
  test(`${path}: advances after about 3 seconds`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await page.mouse.move(0, 0);
      await sleep(3500);
      assert.equal((await current(page)).index, 1);
    }));

  test(`${path}: hovering pauses it, shows "Paused" and freezes the dot's progress; leaving resumes`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      await toGallery(page);
      await page.mouse.move(0, 0);
      await sleep(1500); // part way through the first countdown
      const box = await page.$eval('#features .viewport', (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      await page.mouse.move(box.x, box.y);
      await sleep(200);
      const paused = await page.evaluate(() => ({
        state: document.querySelector('[data-gallery]').dataset.state,
        chip: getComputedStyle(document.querySelector('#features .hover-note')).opacity,
        fill: getComputedStyle(document.querySelector('#features [data-dot][aria-current] .fill')).animationPlayState,
      }));
      assert.deepEqual(paused, { state: 'hover', chip: '1', fill: 'paused' });
      await sleep(3000);
      assert.equal((await current(page)).index, 0, 'no advance while hovered');
      await page.mouse.move(0, 0);
      // About 1.5s of the countdown was left: it should resume, not restart from 3s.
      await sleep(2000);
      assert.equal((await current(page)).index, 1, 'resumed with the remaining time');
      const playing = await page.evaluate(() => ({
        state: document.querySelector('[data-gallery]').dataset.state,
        chip: getComputedStyle(document.querySelector('#features .hover-note')).opacity,
      }));
      assert.deepEqual(playing, { state: 'playing', chip: '0' });
    }));
}

// ---------- Footer: slim closing strip (owner picked option A) ----------
const footerBox = (page) =>
  page.evaluate(() => {
    const f = document.querySelector('footer');
    const cs = getComputedStyle(f);
    const links = [...f.querySelectorAll('nav a')].map((a) => a.getBoundingClientRect());
    // The © line together with the Nomi mark beside it.
    const copy = f.querySelector('.copy').parentElement.getBoundingClientRect();
    const tops = [...new Set(links.map((r) => Math.round(r.top)))];
    const perRow = tops.map((t) => links.filter((r) => Math.round(r.top) === t).length);
    const panel = document.querySelector('#download .panel')?.getBoundingClientRect();
    const firstContent = Math.min(copy.top, ...links.map((r) => r.top));
    return {
      height: f.offsetHeight,
      borderTop: cs.borderTopWidth,
      bgSame: cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === getComputedStyle(document.body).backgroundColor,
      rows: tops.length,
      perRow,
      copyMidY: copy.top + copy.height / 2,
      linksMidY: links[0].top + links[0].height / 2,
      linksCenter: (Math.min(...links.map((r) => r.left)) + Math.max(...links.map((r) => r.right))) / 2,
      copyCenter: (copy.left + copy.right) / 2,
      gap: panel ? firstContent - panel.bottom : null,
      vw: innerWidth,
    };
  });

for (const path of [...PATHS, '/privacy']) {
  test(`${path} @1440: footer is one slim row with no divider or separate background`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      const f = await footerBox(page);
      assert.equal(f.borderTop, '0px');
      assert.ok(f.bgSame, 'footer has its own background');
      assert.ok(f.height <= 100, `footer ${f.height}px tall`);
      assert.equal(f.rows, 1, 'links on one row');
      assert.ok(Math.abs(f.copyMidY - f.linksMidY) <= 4, '© and links share the row');
      if (f.gap !== null) assert.ok(f.gap <= 90, `${f.gap}px between the download panel and the footer`);
    }));

  for (const width of [320, 390]) {
    test(`${path} @${width}: footer is centered, links on ≤2 rows, none alone`, () =>
      withPage({ path, width }, async (page) => {
        const f = await footerBox(page);
        assert.equal(f.borderTop, '0px');
        assert.ok(f.rows <= 2, `${f.rows} rows of links`);
        assert.ok(f.perRow.every((n) => n >= 2), `links per row: ${f.perRow}`);
        assert.ok(Math.abs(f.linksCenter - f.vw / 2) <= 4, 'links centered');
        assert.ok(Math.abs(f.copyCenter - f.vw / 2) <= 4, 'mark + © centered');
        assert.ok(f.height <= 170, `footer ${f.height}px tall`);
      }));
  }
}

// ---------- Header comes alive: blends in at the top, floats as a capsule once scrolled ----------
const headerState = (page) =>
  page.evaluate(() => {
    const h = document.querySelector('.header');
    const bar = h.querySelector('.header-inner');
    const hs = getComputedStyle(h);
    const bs = getComputedStyle(bar);
    const clear = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'transparent';
    return {
      height: h.offsetHeight,
      headerClear: clear(hs.backgroundColor) && hs.boxShadow === 'none',
      barClear: clear(bs.backgroundColor),
      radius: parseFloat(bs.borderTopLeftRadius),
      overflow: bar.scrollWidth > bar.clientWidth + 1,
      pageOverflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
const settle = () => sleep(600);

for (const [path, width] of [['/', 1440], ['/', 390], ['/km', 320], ['/privacy', 390]]) {
  test(`${path} @${width}: header is see-through at the top and a floating capsule once scrolled`, () =>
    withPage({ path, width }, async (page) => {
      await settle();
      const top = await headerState(page);
      assert.ok(top.headerClear && top.barClear, 'no background or line at the top');
      const below = await page.evaluate(() => document.querySelector('main').getBoundingClientRect().top + scrollY);
      await page.evaluate(() => scrollTo(0, 400));
      await settle();
      const s = await headerState(page);
      assert.ok(!s.barClear, 'capsule has a background');
      assert.ok(s.radius >= 20, `capsule radius ${s.radius}px`);
      assert.equal(s.height, top.height, 'header keeps its height, so nothing below moves');
      assert.equal(await page.evaluate(() => document.querySelector('main').getBoundingClientRect().top + scrollY), below);
      assert.ok(!s.overflow && !s.pageOverflow, 'capsule fits');
      await page.evaluate(() => scrollTo(0, 0));
      await settle();
      assert.ok((await headerState(page)).barClear, 'back to see-through at the top');
    }));
}

test('/ @390 no JS: header keeps a solid background so text never sits on content', () =>
  withPage({ path: '/', width: 390, js: false }, async (page) => {
    await page.evaluate(() => scrollTo(0, 800));
    const s = await headerState(page);
    assert.ok(!(s.headerClear && s.barClear));
  }));

for (const path of PATHS) {
  test(`${path} @1440: a pink pill marks the nav link for the section in view`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      const current = () =>
        page.evaluate(() => {
          const a = document.querySelector('.nav a[aria-current]');
          const pill = document.querySelector('.nav-pill');
          return {
            id: a ? a.hash.slice(1) : null,
            aligned: a ? Math.abs(a.getBoundingClientRect().left - pill.getBoundingClientRect().left) <= 2 : null,
            pillShown: getComputedStyle(pill).opacity === '1',
          };
        });
      await settle();
      assert.deepEqual(await current(), { id: null, aligned: null, pillShown: false });
      for (const id of ['features', 'safety', 'faq']) {
        await page.evaluate((id) => {
          document.documentElement.style.scrollBehavior = 'auto';
          document.getElementById(id).scrollIntoView();
        }, id);
        await settle();
        assert.deepEqual(await current(), { id, aligned: true, pillShown: true }, `at #${id}`);
      }
    }));
}

test('/ @1440: logo sparkle animates, but not with reduced motion', async () => {
  const name = (reducedMotion) =>
    withPage({ path: '/', width: 1440, reducedMotion }, (page) =>
      page.$eval('.header .wordmark .sparkle path', (p) => getComputedStyle(p).animationName),
    );
  assert.notEqual(await name(false), 'none');
  assert.equal(await name(true), 'none');
});

for (const width of [1440, 390]) {
  test(`/ @${width}: hero glow runs under the see-through header; capsule floats clear of the top edge`, () =>
    withPage({ path: '/', width }, async (page) => {
      assert.ok(await page.$eval('.hero', (h) => h.getBoundingClientRect().top <= 0), 'hero starts under the header');
      await page.evaluate(() => scrollTo(0, 400));
      await settle();
      const top = await page.$eval('.header-inner', (b) => b.getBoundingClientRect().top);
      assert.ok(top >= 4, `capsule top at ${top}px`);
    }));
}

// The Play badge used to be cropped by the link box (negative margins + overflow hidden), which
// shaved its grey outline. Its image must now fill its link exactly, uncropped.
for (const path of PATHS) {
  test(`${path}: Google Play badge image is not cropped`, () =>
    withPage({ path, width: 1440 }, async (page) => {
      const r = await page.$eval('.hero .badge-play', (a) => {
        const img = a.querySelector('img');
        const ra = a.getBoundingClientRect();
        const ri = img.getBoundingClientRect();
        return {
          overflow: getComputedStyle(a).overflow,
          sameBox: ['left', 'top', 'right', 'bottom'].every((k) => Math.abs(ra[k] - ri[k]) <= 0.5),
          aspect: Math.abs(ri.width / ri.height - img.naturalWidth / img.naturalHeight) < 0.02,
        };
      });
      assert.deepEqual(r, { overflow: 'visible', sameBox: true, aspect: true });
    }));
}

// ---------- Realistic phone frames ----------
const frameCheck = (sel) => `[...document.querySelectorAll('${sel}')].filter((p) => p.offsetParent).map((p) => {
  const img = p.querySelector('img');
  const screen = p.querySelector('.screen').getBoundingClientRect();
  const cam = p.querySelector('.island, .punch-hole').getBoundingClientRect();
  const r = img.getBoundingClientRect();
  return {
    model: p.dataset.model,
    aspect: Math.abs(r.width / r.height - img.naturalWidth / img.naturalHeight) < 0.01,
    camCentered: Math.abs((cam.left + cam.right) / 2 - (screen.left + screen.right) / 2) <= 1.5,
    camAtTop: cam.top > screen.top && cam.bottom < screen.top + screen.height * 0.07,
    buttons: p.querySelectorAll('.btn').length,
  };
})`;

for (const path of PATHS) {
  test(`${path} @1440: gallery Android phone has a centered punch-hole camera and right-side buttons`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      await page.click('#features [data-platform-button="android"]');
      await sleep(300);
      const phones = await page.evaluate(frameCheck('#features .track > .slide:not([inert]) .phone'));
      assert.equal(phones.length, 1);
      assert.deepEqual(phones[0], { model: 'android', aspect: true, camCentered: true, camAtTop: true, buttons: 2 });
    }));
}

// ---------- Hero: iPhone Duo, partly folded ----------
// Each half's fold angle, from its computed rotateY matrix (left half positive, right negative).
const foldAngles = () =>
  [...document.querySelectorAll('.hero .duo .half')].map((h) => {
    const m = new DOMMatrixReadOnly(getComputedStyle(h).transform);
    return Math.round((Math.atan2(-m.m13, m.m11) * 180) / Math.PI);
  });

for (const path of PATHS) {
  test(`${path} @1440: hero shows one partly folded Duo, one continuous screen with nothing marking the hinge`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      const r = await page.evaluate(() => {
        const duo = document.querySelector('.hero .duo');
        const [l, rt] = duo.querySelectorAll('.half');
        const imgs = [...duo.querySelectorAll('img')];
        const cs = (el) => getComputedStyle(el);
        return {
          duos: document.querySelectorAll('.hero .duo').length,
          phones: document.querySelectorAll('.hero .phone').length,
          halves: duo.querySelectorAll('.half').length,
          sameImage: imgs.length === 2 && imgs[0].currentSrc === imgs[1].currentSrc,
          oneAlt: imgs.filter((i) => i.alt).length,
          // Nothing at the hinge: no rim padding, bezel border, or decoration on the inner edges.
          hingeRim: [cs(l).paddingRight, cs(rt).paddingLeft],
          hingeBezel: [cs(l.querySelector('.screen')).borderRightWidth, cs(rt.querySelector('.screen')).borderLeftWidth],
          hingeDeco: [...duo.querySelectorAll('*')].concat(duo).flatMap((el) => [':before', ':after'].map((ps) => getComputedStyle(el, ps).content)).filter((c) => c !== 'none' && c !== 'normal'),
        };
      });
      assert.deepEqual(r, {
        duos: 1, phones: 1, halves: 2, sameImage: true, oneAlt: 1,
        hingeRim: ['0px', '0px'], hingeBezel: ['0px', '0px'], hingeDeco: [],
      });
      assert.deepEqual(await page.evaluate(foldAngles), [32, -32], 'resting fold');
    }));

  test(`${path} @1440: a chat iPhone stands in front of the Duo's right half, island centered, five side buttons`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      const r = await page.evaluate(() => {
        const phone = document.querySelector('.hero .phone').getBoundingClientRect();
        const [, right] = [...document.querySelectorAll('.hero .duo .half')].map((h) => h.getBoundingClientRect());
        const cx = (phone.left + phone.right) / 2;
        const z = (sel) => +getComputedStyle(document.querySelector(sel).closest('.slot')).zIndex;
        return { overRightHalf: cx > right.left && cx < right.right + phone.width / 2, inFront: z('.hero .phone') > z('.hero .duo') };
      });
      assert.deepEqual(r, { overRightHalf: true, inFront: true });
      await page.addStyleTag({ content: '.hero .phone { transform: none !important; }' });
      const phones = await page.evaluate(frameCheck('.hero .phone'));
      assert.deepEqual(phones, [{ model: 'iphone', aspect: true, camCentered: true, camAtTop: true, buttons: 5 }]);
    }));

  test(`${path} @1440: unfolded and side by side, the halves rebuild the whole screenshot`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      await page.addStyleTag({ content: '.hero .duo .half { transform: none !important; }' });
      const r = await page.evaluate(() => {
        const [l, rt] = [...document.querySelectorAll('.hero .duo .screen')].map((s) => s.getBoundingClientRect());
        const img = document.querySelector('.hero .duo img');
        return {
          noGap: Math.abs(l.right - rt.left) <= 0.5,
          equal: Math.abs(l.width - rt.width) <= 0.5,
          aspect: Math.abs((l.width + rt.width) / l.height - img.naturalWidth / img.naturalHeight) < 0.01,
        };
      });
      assert.deepEqual(r, { noGap: true, equal: true, aspect: true });
    }));
}

test('/ @1440: the Duo opens from more folded to its resting fold on load', () =>
  withPage({
    path: '/', width: 1440,
    before: (page) => page.evaluateOnNewDocument(() => {
      window.__anims = [];
      document.addEventListener('animationstart', (e) => window.__anims.push(e.animationName), true);
    }),
  }, async (page) => {
    await sleep(3000);
    const names = await page.evaluate(() => window.__anims);
    assert.ok(names.some((n) => n.startsWith('duo-open')), `animations: ${names}`);
    assert.deepEqual(await page.evaluate(foldAngles), [32, -32]);
  }));

// ---------- Hero animation ----------
const recordBubbleStates = (page) =>
  page.evaluateOnNewDocument(() => {
    window.__bubbleStates = [];
    new MutationObserver((ms) => {
      for (const m of ms) if (m.target.matches?.('[data-bubble]')) window.__bubbleStates.push(`${m.target.className.includes('bubble-in') ? 'in' : 'out'}:${m.target.dataset.state}`);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-state'] });
  });
const bubbleFinal = () =>
  [...document.querySelectorAll('.hero [data-bubble]')].map((b) => {
    const r = b.getBoundingClientRect();
    return {
      state: b.dataset.state ?? null,
      shown: getComputedStyle(b).opacity === '1',
      text: getComputedStyle(b.querySelector('.text')).opacity === '1',
      dots: getComputedStyle(b.querySelector('.typing')).opacity === '0' || getComputedStyle(b.querySelector('.typing')).display === 'none',
      fits: b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1,
      inView: r.left >= 0 && r.right <= innerWidth,
    };
  });
const heroRunning = () =>
  document
    .getAnimations()
    .filter((a) => document.querySelector('.hero').contains(a.effect?.target) && a.playState === 'running')
    .map((a) => ({ name: a.animationName ?? a.transitionProperty, infinite: a.effect.getTiming().iterations === Infinity }));

for (const path of PATHS) {
  for (const width of [1440, 320]) {
    test(`${path} @${width}: hero plays in, bubbles type then send, then only gentle loops remain`, () =>
      withPage({ path, width, before: recordBubbleStates }, async (page) => {
        await sleep(6000);
        assert.deepEqual(
          await page.evaluate(() => [...new Set(window.__bubbleStates)]),
          ['in:typing', 'in:sent', 'out:typing', 'out:sent'],
        );
        const bubbles = await page.evaluate(bubbleFinal);
        for (const b of bubbles) assert.deepEqual(b, { state: 'sent', shown: true, text: true, dots: true, fits: true, inView: true });
        const running = await page.evaluate(heroRunning);
        assert.ok(running.length > 0, 'float / live dot keep going');
        assert.deepEqual(running.filter((a) => !a.infinite), [], 'entrance animations finished');
        const opacities = await page.$$eval('.hero [data-hero]', (els) => els.map((e) => getComputedStyle(e).opacity));
        assert.ok(opacities.length >= 5 && opacities.every((o) => o === '1'), `hero copy opacities ${opacities}`);
      }));
  }

  test(`${path} reduced motion: hero is still, messages already sent, no mouse drift`, () =>
    withPage({ path, width: 1440, reducedMotion: true }, async (page) => {
      await page.mouse.move(50, 50);
      await sleep(500);
      assert.deepEqual(await page.evaluate(heroRunning), []);
      const bubbles = await page.evaluate(bubbleFinal);
      for (const b of bubbles) assert.deepEqual(b, { state: null, shown: true, text: true, dots: true, fits: true, inView: true });
      const drift = await page.$$eval('.hero .slot', (els) => els.map((e) => getComputedStyle(e).translate));
      assert.ok(drift.every((t) => t === 'none' || t === '0px'), `slots moved: ${drift}`);
    }));

  test(`${path} no JS: bubbles show their message, not typing dots`, () =>
    withPage({ path, width: 1440, js: false }, async (page) => {
      const bubbles = await page.evaluate(bubbleFinal);
      assert.equal(bubbles.length, 2);
      for (const b of bubbles) assert.deepEqual(b, { state: null, shown: true, text: true, dots: true, fits: true, inView: true });
    }));
}

test('/ @1440: the Duo and bubbles drift a little toward the mouse, the bubbles further', () =>
  withPage({ path: '/', width: 1440 }, async (page) => {
    await sleep(2000);
    await page.mouse.move(40, 40);
    await page.mouse.move(60, 60);
    await sleep(900);
    const dx = (sel) => page.$eval(sel, (e) => Math.abs(parseFloat(getComputedStyle(e).translate) || 0));
    const duo = await dx('.hero .slot');
    const bubble = await dx('.hero [data-bubble]');
    assert.ok(duo > 0, `Duo did not move: ${duo}`);
    assert.ok(bubble > duo, `bubble ${bubble}px should move more than the Duo ${duo}px`);
  }));

// ---------- Wordmark: "Nomi" drawn in the N's style, so the header no longer reads "N Nomi" ----------
for (const path of PATHS) {
  for (const width of [320, 1440]) {
    test(`${path} @${width}: header shows one drawn wordmark, named "Nomi" for screen readers`, () =>
      withPage({ path, width }, async (page) => {
        const r = await page.$eval('.header .brand', (a) => ({
          label: a.getAttribute('aria-label'),
          marks: a.querySelectorAll('svg').length,
          wordmark: !!a.querySelector('svg.wordmark[aria-hidden="true"]'),
          text: a.textContent.trim(),
          w: a.querySelector('svg.wordmark').getBoundingClientRect().width,
        }));
        assert.equal(r.label, 'Nomi');
        assert.equal(r.marks, 1, 'only the wordmark, no separate N mark');
        assert.ok(r.wordmark);
        assert.equal(r.text, '', 'no separate "Nomi" text beside it');
        assert.ok(r.w >= 60, `wordmark ${r.w}px wide`);
      }));
  }
}
