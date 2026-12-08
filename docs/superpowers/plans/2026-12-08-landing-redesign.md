# Nomi Landing Redesign ("Cozy blush") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the Nomi landing page (`/`, `/km`) in the approved warm "Cozy blush" direction, mobile-first, with safety moved up, official store badges and gentle motion.

**Architecture:** Restyle the existing Astro page in place: tokens in `src/styles/global.css`, markup and scoped styles in `src/components/*.astro`, copy in `src/i18n/ui.ts`. Tests use `node:test` (no framework): structure tests read the built HTML in `dist/`, a contrast test parses tokens from `global.css`, and a layout test drives the system Chrome through `puppeteer-core` against `astro preview`.

**Tech Stack:** Astro 7, plain CSS, Kantumruy Pro Variable, `motion` (vanilla: `inView` + `motion/mini` `animate`), Node 26 `node:test`, `puppeteer-core` (dev only).

**Spec:** `docs/superpowers/specs/2026-12-08-landing-redesign-design.md`

## Global Constraints

- No React, no Tailwind, no UI framework. Plain CSS only.
- One font: Kantumruy Pro Variable. No other font files.
- Brand pink `#D42A57`; white text on any pink fill must be ≥ 4.5:1.
- All visible text comes from `src/i18n/ui.ts` in both `en` and `km` (`km` is typed `Record<keyof typeof en, string>`, so a missing key fails `astro check`).
- Imagery: only `src/assets/screens/*`, `src/assets/brand/*` and the official store badges. No people photos, no hearts, no swipe-card imagery.
- WCAG AA contrast; tap targets ≥ 44px tall on phones; body text ≥ 16px on phones, never < 14px anywhere; visible focus; `prefers-reduced-motion` respected; page fully readable with JS off.
- No horizontal scrolling at 320, 390, 768, 1024, 1440px, in both languages, light and dark.
- Do not change routes, SEO tags in `Base.astro`, `firebase.json`, or legal page content.
- Commits: plain messages, no AI attribution lines of any kind.
- New Khmer strings are drafts; list them in the final hand-off for native review.

## Review Focus

1. **Khmer at 320px**: long Khmer headings and bubbles must wrap, not widen the page → layout test runs `/km` at 320px (Task 1, re-run every task).
2. **JS disabled or motion script fails**: nothing may stay invisible → structure test asserts every hidden-initial CSS rule is scoped under `.motion-ready` (Task 7).
3. **Reduced motion on**: content shows instantly, bubbles do not animate → layout test with `prefers-reduced-motion: reduce` asserts all `[data-reveal]` elements have computed opacity 1 after load (Task 7).
4. **Dark mode contrast** of the new warm tokens and the pink download panel → contrast test covers dark tokens (Task 1) and panel text (Task 6).
5. **Badges on the pink panel and at 320px**: both badges same height, not stretched, no overflow → layout test checks badge heights equal and aspect ratio preserved (Task 2).

---

## File map

| File | Change |
|---|---|
| `package.json` | add `motion`, dev `puppeteer-core`; scripts `test`, `test:layout` |
| `tests/helpers.mjs` | create: `readDist(path)`, `startPreview()`, `CHROME_PATH` |
| `tests/contrast.test.mjs` | create: token contrast checks |
| `tests/structure.test.mjs` | create: built-HTML assertions (grows per task) |
| `tests/layout.test.mjs` | create: Chrome checks across widths/langs/schemes |
| `src/styles/global.css` | warm tokens (light + dark), shared card/section utilities |
| `src/assets/badges/*` | create: official badge files |
| `src/components/StoreBadges.astro` | rewrite to official artwork |
| `src/i18n/ui.ts` | new keys `hero.title.lead`, `hero.title.accent`, `hero.bubble.in`, `hero.bubble.out`, `hero.safetyLink`, `store.appStore.alt`, `store.play.alt`; drop `store.*.small/big` |
| `src/components/Header.astro` | link order Safety, Features, FAQ; mobile: logo + lang + "Get the app" pill |
| `src/components/PhoneFrame.astro` | add `tilt?: number` (degrees) and `class?: string` props |
| `src/components/HeroVisual.astro` | create: two tilted phones + two bubbles |
| `src/components/Landing.astro` | new hero, new order, restyled sections |
| `src/scripts/reveal.ts` | create: motion entry |
| `src/components/ScreenGallery.astro`, `src/scripts/gallery.ts` | create: screen tabs + device switch (Task 6) |
| `src/components/Footer.astro` | restyle only |
| `README.md` | note tests, badges, review-needed Khmer |

---

### Task 1: Test harness and warm tokens

**Files:**
- Modify: `package.json`, `src/styles/global.css:4-37`
- Create: `tests/helpers.mjs`, `tests/contrast.test.mjs`, `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- Produces: `readDist(relPath: string): string` (reads `dist/<relPath>`; `index.html`, `km.html`); `startPreview(): Promise<{ url: string, stop(): Promise<void> }>` (runs `astro preview --port 4329`, resolves when it responds); `CHROME_PATH` (env `CHROME_PATH` or `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`); `tokens(scheme: 'light'|'dark'): Record<string,string>` parsed from `global.css` (`:root` block, then the `prefers-color-scheme: dark` `:root` block overriding it).
- Produces CSS custom properties used by all later tasks: `--surface` (cream `~#FFFAF6`), `--surface-2` (warm off-white `~#FFF4EE`), `--card` (`#fff` light), `--blush` (`~#FFD9E3`), `--ink` (`~#3A1F27`), `--ink-2`, `--ink-3`, `--line`, `--pink`, `--pink-soft`, `--pink-strong`, `--pink-solid`, `--shadow-soft` (pink-tinted), `--radius` (20px), `--radius-sm` (14px). Dark: warm dark (`--surface ~#1A1214`), lifted pink.

- [ ] **Step 1: Install dev tooling.** `npm i -D puppeteer-core` and add scripts: `"test": "astro build && node --test tests/"`, `"test:layout": "node --test tests/layout.test.mjs"`.
- [ ] **Step 2: Write `tests/contrast.test.mjs`** with a WCAG relative-luminance `ratio(a, b)` helper and, for both schemes:
  - `ink on surface ≥ 7`, `ink on surface-2 ≥ 7`, `ink-2 on surface ≥ 4.5`, `ink-3 on surface ≥ 4.5`, `pink-strong on pink-soft ≥ 4.5`, `#ffffff on pink-solid ≥ 4.5`, `pink on surface ≥ 3` (large text / UI).
- [ ] **Step 3: Write `tests/structure.test.mjs`** starting with: `index.html` and `km.html` exist; `<html lang="en">` / `<html lang="km">`.
- [ ] **Step 4: Write `tests/layout.test.mjs`**: build once is assumed (run after `npm test` or `astro build`); start preview; for each width in `[320, 390, 768, 1024, 1440]`, path in `['/', '/km']`, scheme in `['light','dark']` (`page.emulateMediaFeatures`): assert `document.documentElement.scrollWidth <= innerWidth`; at widths ≤ 390, every visible `a, button, summary` has `getBoundingClientRect().height >= 44` **or** is inline text inside a paragraph (skip `p a`); every visible text node's computed `font-size >= 14px`.
- [ ] **Step 5: Run `npm test` and `npm run test:layout`.** Expected: the harness runs; contrast may already pass on the current tokens, and layout likely fails on current tap targets. Note which fail: those are the baseline the later tasks fix (layout failures do not block this task).
- [ ] **Step 6: Replace tokens** in `global.css` `:root` and dark `:root` with the warm set above (tune values until Step 2 passes). Keep `--pink-solid: #d42a57` in both schemes. Add `--card`, `--blush`, `--shadow-soft`, `--radius-sm`.
- [ ] **Step 7: Run `npm test`.** Expected: contrast PASS, structure PASS.
- [ ] **Step 8: Commit** `git commit -m "Add test harness and warm color tokens"`.

---

### Task 2: Official store badges

**Files:**
- Create: `src/assets/badges/app-store-en.svg`, `app-store-km.svg` (if Apple offers Khmer), `google-play-en.png`, `google-play-km.png` (if Google offers Khmer)
- Modify: `src/components/StoreBadges.astro`, `src/i18n/ui.ts`
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- Produces: `<StoreBadges lang={lang} />` (the `inverted` prop is removed). Renders `<div class="badges">` with two `<a class="badge">` each containing one `<img>`; badges render 44px tall on phones, 48px from 720px up, `width: auto`.
- Produces keys: `store.appStore.alt` ("Download on the App Store"), `store.play.alt` ("Get it on Google Play"), Khmer equivalents.

- [ ] **Step 1: Write failing structure tests**: in both pages, `a[href="https://apps.apple.com/app/id6835554197"] img[alt]` and `a[href="https://play.google.com/store/apps/details?id=com.nomi.chat"] img[alt]` exist (regex on HTML is fine); the old `<small>` badge markup is gone.
- [ ] **Step 2: Write failing layout test**: on `/` and `/km` at 320 and 1440, inside every `.badges`, both `img` heights are equal (±1px) and each `naturalWidth/naturalHeight` equals rendered `width/height` (±2%).
- [ ] **Step 3: Run tests**: expect FAIL.
- [ ] **Step 4: Download artwork.** Apple: `https://tools.applemarketingtools.com/api/badges/download-on-the-app-store/black/en-us` (SVG) and try `.../black/km-kh`; Google: `https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png` and try `km_badge_web_generic.png`. Open each file and confirm it is the real badge. If a Khmer version does not exist, use English for that store and note it in the README. Google's PNG includes built-in padding; per Google's guidelines, size it so the visible badge matches Apple's height (CSS `margin` compensation of the transparent padding, not cropping the file).
- [ ] **Step 5: Rewrite `StoreBadges.astro`** using `astro:assets` `Image` for PNG and a plain `<img>` for SVG, choosing the file by `lang`. Remove `store.*.small/big` keys from both languages in `ui.ts` after `grep -r "store\.\(appStore\|play\)\.\(small\|big\)" src` shows no other users; add the two `alt` keys.
- [ ] **Step 6: Run `npm test && npm run test:layout`**: expect PASS. `npx astro check`: 0 errors.
- [ ] **Step 7: Commit** `"Use official App Store and Google Play badges"`.

---

### Task 3: Copy keys and header

**Files:**
- Modify: `src/i18n/ui.ts`, `src/components/Header.astro`
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- Produces keys (en / km draft):
  - `hero.title.lead`: "Meet real people" / "ជួបមនុស្សពិតៗ"
  - `hero.title.accent`: "near you" / "នៅក្បែរអ្នក"
  - `hero.bubble.in`: "Hi! Coffee near RUPP? ☕" / Khmer draft
  - `hero.bubble.out`: "Sure, Saturday works 😊" / Khmer draft
  - `hero.safetyLink`: "How Nomi keeps you safe" / Khmer draft
- Header markup: `<nav>` links in order `#safety`, `#features`, `#faq`; actions: language link, `.cta` pill to `#download`.

- [ ] **Step 1: Failing structure test**: header nav hrefs appear in order `#safety`, `#features`, `#faq` on both pages.
- [ ] **Step 2: Failing layout test**: at 390px, `.header nav` is not displayed; `.header .lang` and `.header .cta` are visible and ≥ 44px tall; header height ≤ 64px.
- [ ] **Step 3: Run**: expect FAIL.
- [ ] **Step 4: Add the keys to `en` and `km`; reorder nav; restyle header** to cream translucent (`color-mix` of `--surface`), warm divider, pill CTA in `--pink-solid`. Keep the existing 720px breakpoint.
- [ ] **Step 5: Run `npm test && npm run test:layout && npx astro check`**: PASS.
- [ ] **Step 6: Commit** `"Add hero copy keys and restyle header"`.

---

### Task 4: Hero

**Files:**
- Create: `src/components/HeroVisual.astro`
- Modify: `src/components/PhoneFrame.astro`, `src/components/Landing.astro` (hero block and its styles)
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- Consumes: keys from Task 3; `StoreBadges` from Task 2; tokens from Task 1.
- Produces: `PhoneFrame` props `tilt?: number` (degrees, applied as `rotate()`), `class?: string`. `<HeroVisual lang={lang} />` renders two `PhoneFrame`s (`discovery` eager at tilt -5, `chat` lazy at tilt 4, overlapping) and two `<div class="bubble" data-bubble aria-hidden="true">` (in: white card; out: `--pink-solid` with white text).
- Hero markup: `<section class="hero" id="top">`, eyebrow, `<h1>{lead} <span class="accent">{accent}</span></h1>`, subtitle, `<StoreBadges>`, `<a class="safety-link" href="#safety">`.

- [ ] **Step 1: Failing structure tests**: `/` h1 contains `<span class="accent">near you</span>`; `/km` h1 contains `<span class="accent">នៅក្បែរអ្នក</span>`; two `[data-bubble]` elements, each with `aria-hidden="true"`; a link to `#safety` inside `.hero`; discovery image has `fetchpriority="high"`.
- [ ] **Step 2: Failing layout tests**: at 390px the hero order is h1 → badges → visual (visual's top ≥ badges' bottom); at 1024px+ copy and visual sit side by side (visual's left > h1's right); no bubble extends beyond the viewport at 320px.
- [ ] **Step 3: Run**: FAIL.
- [ ] **Step 4: Implement.** Background: radial gradient from `--blush` at top-right to `--surface`. Accent color `--pink` (check it is ≥ 3:1 on the gradient's lightest and darkest stops in both schemes; the contrast test from Task 1 covers `pink on surface`, add `pink on blush`). Desktop two columns, mobile one column; phones scale with `min()` so both fit at 320px.
- [ ] **Step 5: Run `npm test && npm run test:layout && npx astro check`**: PASS.
- [ ] **Step 6: Commit** `"Build Cozy blush hero"`.

---

### Task 5: Section order and safety cards

**Files:**
- Modify: `src/components/Landing.astro`
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- Section ids, in this order: `top` (hero), `safety`, `how`, `features`, `faq`, `download`.
- Safety: `<section id="safety" class="section safety">` on `--surface-2`; title, subtitle, `<ul class="safety-cards">` of five `<li class="card">` each with a 40px `--pink-soft` icon tile (inline SVG, `aria-hidden`), `<h3>` and `<p>`. `privacy` screenshot shown at ≥ 1024px only.

- [ ] **Step 1: Failing structure test**: the order of `id="..."` for those six sections in `index.html` and `km.html` matches exactly; `#safety` contains five `li.card`.
- [ ] **Step 2: Failing layout test**: `.safety-cards` column count (distinct `left` values of cards) is 1 at 390, 2 at 768, 3 at 1440.
- [ ] **Step 3: Run**: FAIL.
- [ ] **Step 4: Move the safety section after the hero and restyle as cards** (`--card` background, `--radius`, `--shadow-soft`, padding ≥ 16px).
- [ ] **Step 5: Run tests and `astro check`**: PASS.
- [ ] **Step 6: Commit** `"Move safety up and restyle as cards"`.

---

### Task 6: Screen gallery (replaces the features section)

Added 2026-12-08 at the owner's request; see spec "Features as a screen gallery".

**Files:**
- Create: `src/components/ScreenGallery.astro`, `src/scripts/gallery.ts`, `src/assets/screens/tablet/*.png` (from `../design/screenshots/ipad/`), `src/assets/screens/foldable/*.png` (from `../design/screenshots/duo-outer/`) — five screens each: discovery, looking-for, chat, profile, privacy
- Modify: `src/components/Landing.astro` (features block → `<ScreenGallery lang={lang} />`), `src/i18n/ui.ts`
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- New keys (en/km): `gallery.title`, `gallery.tab.discover|lookingFor|chat|profile|privacy`, `gallery.device.label`, `gallery.device.phone|tablet|foldable`, `features.privacy.title`, `features.privacy.body`.
- Markup: `<section id="features" class="section gallery" data-gallery>`; `<div role="tablist">` of five `<button role="tab" aria-controls="panel-<key>" id="tab-<key>">`; five `<div role="tabpanel" id="panel-<key>" aria-labelledby="tab-<key>">` each with `<h3>`, `<p>` and three `<figure data-device="phone|tablet|foldable">` images (`loading="lazy"` except the first phone image); device switch `<div role="group" aria-label>` of three `<button aria-pressed>`.
- `gallery.ts`: adds `gallery-ready` to `[data-gallery]`; tab click/arrow keys set `aria-selected`, `tabindex`, `hidden` on panels; device buttons set `aria-pressed` and `data-active-device` on the section. CSS shows only `figure[data-device=<active>]` inside the selected panel when `.gallery-ready`; before that, panels are stacked and only phone figures show.

- [ ] **Step 1: Failing structure tests**: `#features` has 5 `role="tab"`, 5 `role="tabpanel"`, 15 `<figure data-device=`; device group with 3 `aria-pressed` buttons; the old `article class="feature` markup is gone.
- [ ] **Step 2: Failing layout tests** (390 and 1440, `/` and `/km`): with JS, exactly one visible panel and one visible image in `#features`; clicking tab "chat" shows the chat panel; pressing ArrowRight on the focused first tab moves focus and selection to the second; clicking "Tablet" shows the tablet image, and before that click no tablet image has been requested (`performance.getEntriesByType('resource')` has no `tablet` URL); with JS off, five panels are visible and no tab buttons are visible.
- [ ] **Step 3: Run**: FAIL.
- [ ] **Step 4: Copy assets, add keys, build `ScreenGallery.astro` + `gallery.ts`, swap it into `Landing.astro`.** Tablet/foldable images framed by a simple rounded device frame (no notch), sized so the gallery block fits one phone screen at 390px.
- [ ] **Step 5: Run all tests + `astro check`**: PASS.
- [ ] **Step 6: Commit** `"Replace features with a screen gallery"`.

---

### Task 6b: How it works, FAQ, download panel, footer

**Files:**
- Modify: `src/components/Landing.astro`, `src/components/Footer.astro`
- Test: `tests/layout.test.mjs`, `tests/contrast.test.mjs`

**Interfaces:**
- How: `<ol class="steps">` with pink numbered circles (`--pink-solid`, white number). Row from 768px, stacked below.
- FAQ: existing `<details>`; each a rounded `--card` row, padding ≥ 16px, `+`/`−` indicator via `summary::after` swapping on `[open]`.
- Download: `<section id="download">` with an inner rounded `--pink-solid` panel, white `h2`/`p`, `<StoreBadges>`.

- [ ] **Step 1: Failing layout tests**: at 390px, every `details summary` is ≥ 44px tall and its text starts ≥ 16px from the row's left edge; `.steps li` stacked (same `left`) at 390 and in a row (distinct `left`) at 1024; `#download` panel background is the `--pink-solid` color.
- [ ] **Step 2: Run**: FAIL.
- [ ] **Step 3: Implement** the three sections and footer restyle (footer: `--surface-2`, warm divider, existing links unchanged).
- [ ] **Step 4: Run all tests + `astro check`**; `/privacy` is in the overflow check already.
- [ ] **Step 5: Commit** `"Restyle how-it-works, FAQ, download and footer"`.

---

### Task 7: Motion

**Files:**
- Create: `src/scripts/reveal.ts`
- Modify: `package.json` (`npm i motion`), `src/components/Landing.astro` (script tag, `data-reveal` attributes), `src/styles/global.css`
- Test: `tests/structure.test.mjs`, `tests/layout.test.mjs`

**Interfaces:**
- `reveal.ts` (loaded via `<script>` in `Landing.astro`, so Astro bundles it): if `matchMedia('(prefers-reduced-motion: reduce)').matches`, return without doing anything. Otherwise add class `motion-ready` to `<html>`, then `inView('[data-reveal]', el => animate(el, { opacity: [0,1], transform: ['translateY(12px)','none'] }, { duration: 0.5, ease: 'easeOut' }), { amount: 0.2 })` once per element; hero bubbles: `animate` each `[data-bubble]` in sequence (delays 0.4s, 1.1s), opacity + small scale-up from 0.96.
- Imports only `inView` from `motion` and `animate` from `motion/mini`.
- CSS: `.motion-ready [data-reveal], .motion-ready [data-bubble] { opacity: 0 }`. No hidden state outside `.motion-ready`.
- `data-reveal` on: each section's title block and each card/step/feature (not the hero h1 or badges: the first screen must be visible immediately).

- [ ] **Step 1: Failing structure tests**: in the built CSS (read every `dist/_astro/*.css`), every rule that sets `opacity:0` and mentions `data-reveal` or `data-bubble` has a selector starting with `.motion-ready`; total size of JS files referenced by `index.html` is ≤ 10 KB gzipped (`zlib.gzipSync`).
- [ ] **Step 2: Failing layout tests**: (a) JS disabled (`page.setJavaScriptEnabled(false)`): every `[data-reveal]` and `[data-bubble]` has computed opacity 1; (b) `prefers-reduced-motion: reduce`: after load + 300ms, same assertion; (c) motion on: after scrolling to the bottom and waiting 1s, same assertion (nothing stuck invisible).
- [ ] **Step 3: Run**: FAIL.
- [ ] **Step 4: Implement** `reveal.ts`, attributes and CSS.
- [ ] **Step 5: Run all tests + `astro check`**: PASS.
- [ ] **Step 6: Commit** `"Add gentle reveal and chat-bubble motion"`.

---

### Task 8: Review, audit and hand-off

**Files:**
- Modify: `README.md`; whatever the reviews require
- Test: all

- [ ] **Step 1: Design review.** Run `/impeccable critique` on the landing page (dev server `astro dev --background`) and `npx impeccable detect http://localhost:4321/` and `/km`. Fix material findings; re-run tests after each fix.
- [ ] **Step 2: Lighthouse mobile** on the preview build for `/` and `/km`: `npx lighthouse http://localhost:4329/ --form-factor=mobile --only-categories=performance,accessibility --chrome-path="$CHROME_PATH" --output=json --quiet`. Expected: Accessibility ≥ 95, Performance ≥ 90. Fix and re-run until met.
- [ ] **Step 3: Visual pass.** Screenshot `/` and `/km` at 320, 390, 768, 1024, 1440 in light and dark (puppeteer) into the scratchpad and look at every image: Khmer diacritics not clipped, bubbles not covering phone content awkwardly, nothing looks like a dating app.
- [ ] **Step 4: Update `README.md`**: the `npm test` / `npm run test:layout` commands (needs Chrome; `CHROME_PATH` override); badge files and which Khmer badges fell back to English; the list of new Khmer strings needing native review (`hero.title.lead`, `hero.title.accent`, `hero.bubble.in`, `hero.bubble.out`, `hero.safetyLink`, `store.*.alt`).
- [ ] **Step 5: Final run**: `npm test && npm run test:layout && npx astro check`: all PASS.
- [ ] **Step 6: Commit** `"Polish redesign and document tests"`.
