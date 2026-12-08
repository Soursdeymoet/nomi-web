# Nomi landing page redesign: "Cozy blush"

Date: 2026-12-08
Status: draft, awaiting owner approval
Mockups: `.superpowers/brainstorm/5299-1796731444/content/directions.html` (option A) and `a-mobile.html` (git-ignored, local only)

## Intent and the why

The landing page (`/` English, `/km` Khmer) works but looks generic. It should feel **warm and safe**, so
the first audience, Phnom Penh university students aged 18+ (persona "Srey Leak" in
`../marketing/02-positioning-and-audience.md`), reads Nomi as a friendly place to make friends, not a
pushy dating app. Her fears are pushy strangers, fake accounts, and family seeing her on a "dating
app"; the page answers those fears early.

Success: someone landing from a TikTok or Facebook link on their phone understands in one screen
what Nomi is, feels it is safe and friendly, and taps a store badge.

## Goals

- New visual direction "A · Cozy blush" (picked by the owner from three mockups).
- Fully responsive. Phones are the main target: 320px, 390px, 768px and desktop all look intentional.
- Safety moves up to the second section.
- Both languages keep working with the same layout.

## Non-goals

- No new pages. Legal, support, delete-account and child-safety pages keep their content; they only
  inherit the new tokens (color, radius) through `global.css` and the shared header/footer.
- No copy rewrite beyond the few new strings listed below. Existing `ui.ts` copy stays.
- No change to hosting, Firebase config, routes, SEO tags, or the `.well-known` plan in the README.
- No React, no Tailwind, no UI framework.

## Anti-goals (failure even if it works)

- Looks like a dating app: no hearts, no swipe cards, no couples imagery, no "find your match" hero.
- Stock photos of people. The owner has no real photos; fake ones would break the "real people" promise.
- Heavy or showy motion (parallax, scroll-jacking, things that move while you read). It should feel calm.
- Khmer that looks broken: clipped diacritics, cramped line height, or text set too small.
- A slow page on a mid-range Android phone over mobile data.

## Constraints

- Stack stays: Astro 7, plain CSS (scoped `<style>` in components + `src/styles/global.css`), static
  build to Firebase Hosting.
- One font: Kantumruy Pro Variable (already self-hosted via Fontsource), covering Latin and Khmer.
- Brand pink `#D42A57` (from the app's brand kit). White text on it must keep 4.5:1 contrast.
- Imagery: only the real iOS screenshots in `src/assets/screens/` and the brand marks in
  `src/assets/brand/`. The app's illustrated avatars appear inside those screenshots.
- All visible text comes from `src/i18n/ui.ts`, in both `en` and `km`. New Khmer strings need a native
  speaker review before release (existing rule in `ui.ts`).
- Accessibility: WCAG AA contrast, tap targets at least 44px, body text at least 16px on mobile
  (never below 14px anywhere), visible focus, `prefers-reduced-motion` respected, works without JS.

## Approaches considered

1. **Restyle the existing Astro page in place (chosen).** Keep `Landing.astro` structure, i18n, store
   badges and other pages; rewrite markup where needed and the styles. Smallest change, keeps Khmer
   and the store-required pages working. Git (initialized today, commit `51fb6c3`) is the undo.
2. Build a second landing at a hidden URL and swap later. Safer without git, but two copies to keep
   in sync. Not needed now that git exists.
3. Move to React + Tailwind to use 21st.dev / v0 output. Rejected: heavier page and a rewrite of
   working code to get components we would restyle anyway.

The owner picked approach 1.

## Design

### Look and feel ("Cozy blush")

- Background: warm cream page (`~#FFFAF6`), hero with a soft radial glow from blush pink
  (`~#FFD9E3`) in the top-right to cream. Alternate sections use a warm off-white (`~#FFF4EE`).
- Text: warm near-black (`~#3A1F27`), secondary warm gray. Pink `#D42A57` for primary buttons,
  highlighted words and small labels only, not large fills (except the final download panel).
- Shapes: generous rounding (cards ~18–20px, buttons fully round), soft pink-tinted shadows, no hard
  borders except thin warm dividers.
- Dark mode (the current site supports it; keep it): warm dark rather than cold black, e.g.
  background `~#1A1214`, surfaces a step lighter, pink lifted to stay readable (current dark tokens are
  a starting point). The builder picks exact values and checks AA contrast.
- Exact hex values above are starting points; the builder may tune them for contrast.

### Page structure (new order)

1. **Header** (sticky, translucent cream). Logo + "Nomi". Desktop: Safety, Features, FAQ links,
   language switch, "Get the app" button. Mobile (< ~720px): logo, language switch, "Get the app"
   only; no hamburger menu.
2. **Hero.** Desktop: two columns, copy left, visual right. Mobile: copy, then full-width buttons,
   then the visual below.
   - Eyebrow "Now in Phnom Penh", H1 built from two new keys, `hero.title.lead` + `hero.title.accent`,
     with the accent part in pink (EN: "Meet real people" + "near you", no trailing period;
     KM: "ជួបមនុស្សពិតៗ" + "នៅក្បែរអ្នក"). Khmer has no word spaces, so the split must be in the
     strings, not computed. `hero.title` stays as is for `meta`/other uses. Subtitle, store badges (existing `StoreBadges`), and a secondary text link to `#safety`
     ("How Nomi keeps you safe").
   - Visual: two tilted phone frames (`discovery` and `chat` screenshots) overlapping, plus two chat
     bubbles (one incoming white, one outgoing pink) floating beside them. The bubbles are decorative
     (`aria-hidden`), their text comes from `ui.ts` so they show in Khmer on `/km`.
3. **Safety** (`#safety`), moved up from fourth place. Warm off-white band. Title + subtitle, the five
   existing safety items as cards with a small pink-soft icon tile each. Grid: 1 column on phones,
   2 on tablet, 3 on desktop (5 cards; the builder decides how the last row sits). The `privacy`
   screenshot may sit beside the cards on desktop and be dropped on phones.
4. **How it works.** The three existing steps with pink numbered circles. Row on desktop, stacked on
   phones.
5. **Features as a screen gallery** (`#features`). Changed by the owner on 2026-12-08 (replaces the
   four alternating phone sections, which repeated a screenshot on every scroll):
   - **Auto-advancing carousel (owner change, 2026-12-08, replaces screen tabs):** screens slide
     horizontally on their own, about every 4s, Nearby → Looking for → Chat → Profile → Privacy →
     Nearby, looping forward forever. The feature title and text travel with each slide (existing
     `features.*` copy; Privacy gets new keys). Switching device moves to the *next* screen on the new
     device and the loop carries on from there (e.g. on Looking for, switch to Foldable → Chat on
     Foldable). Required for accessibility (WCAG 2.2.2): a pause/play button; autoplay pauses while
     the pointer or keyboard focus is inside; no autoplay with reduced motion; five small dots show
     progress and jump to a screen. Autoplay only runs while the gallery is on screen.
   - **Six device variants (owner change, 2026-12-08):** iPhone, Android phone, iPad, Android tablet,
     iPhone Duo (folded) and Android foldable. Chosen with two small switches, **iOS | Android** and
     **Phone | Tablet | Foldable**, so it fits at 320px. Changing either switch counts as a device
     switch (next screen, loop continues). Sources: `src/assets/screens/` (iPhone),
     `../design/screenshots/{android,ipad,android-tablet,duo-outer}/`, and for the Android foldable
     `android-fold-square/` (1:1 unfolded) — Profile and Privacy were missing there and are captured fresh
     from the `Nomi_Fold11` emulator if possible, otherwise taken from `android-fold-inner`/`-outer`.
   - **Only the screens slide; the text cross-fades in place** (owner change, 2026-12-08). Each slide
     keeps its own text for screen readers; the visible caption is a separate decorative stack that
     fades between screens.
   - Only the visible device/screen image loads; others load when chosen.
   - Without JS: no tabs or switch; the five screens show as a simple stacked list (text + phone
     screenshot), so nothing is lost.
   - Carousel semantics: `aria-roledescription="carousel"` region, slides as `role="group"`
     `aria-roledescription="slide"`, off-screen slides `inert`; 44px targets; the device switch is a
     group of toggle buttons with `aria-pressed`.
6. **FAQ** (`#faq`). The existing `<details>` list, restyled as soft rounded rows with comfortable
   padding and a +/− indicator.
7. **Download** (`#download`). Rounded pink panel with `cta.title`, `cta.subtitle` and the official
   store badges (black versions read fine on pink; check contrast of the badge outline).
8. **Footer.** Restyle only.

### Store badges (decided by the owner: swap now)

- Replace the text-drawn buttons in `StoreBadges.astro` with the official artwork: Apple's "Download
  on the App Store" badge (https://developer.apple.com/app-store/marketing/guidelines/) and Google's
  "Get it on Google Play" badge (https://play.google.com/intl/en_us/badges/), each in English and
  Khmer when the store offers a Khmer version (fall back to English if not, and note it).
- Store the files in `src/assets/badges/` (SVG preferred). Follow each store's rules: no stretching,
  recoloring or cropping; keep the required clear space; Apple and Google badges shown at the same
  height (about 40–48px tall), side by side, wrapping to two rows only if needed at 320px.
- Links stay in `src/config/site.ts`. Each badge image gets an `alt` like "Download on the App
  Store". Remove the now-unused `store.*.small/big` strings only if nothing else uses them.
- The `inverted` prop goes away unless a badge variant genuinely needs it.

### Motion

- Library: `motion` (vanilla, no React), using only `inView` and the mini `animate`
  (`motion/mini`), roughly 4 KB total. Loaded as a module script on the landing page only.
- Effects: section content fades and rises a few pixels once when it enters view; in the hero, the two
  chat bubbles appear one after the other like messages arriving, then stay still.
- Content is visible without JS: hidden-initial states are only applied after the script runs (for
  example a class on `<html>` set by the script).
- `prefers-reduced-motion: reduce`: no motion at all, everything shown immediately.

### Responsive

- Mobile-first CSS. Check at 320, 390, 768, 1024 and 1440px wide, in both languages, light and dark.
- No horizontal scrolling at any width. Hero phones scale down and stay inside the viewport.
- Khmer keeps the larger line height already set in `global.css`; Khmer headings may need a slightly
  smaller size so long words do not overflow at 320px.

### New strings (`ui.ts`, `en` and `km`)

- `hero.bubble.in`: e.g. "Hi! Coffee near RUPP? ☕"
- `hero.bubble.out`: e.g. "Sure, Saturday works 😊"
- `hero.safetyLink`: e.g. "How Nomi keeps you safe"
- `hero.title.lead` / `hero.title.accent`: the H1 split for the pink highlight (values above)

Khmer versions are drafts; flag them for native review in the hand-off.

## Decided by the owner

- Direction A "Cozy blush" over "Golden hour" and "Friendly faces".
- Screenshots + soft shapes, no people photos (none available).
- Must work well on phones; the phone mockup (`a-mobile.html`) was approved, including the new section
  order.
- Approach 1: restyle in place.
- Swap to the official App Store / Google Play badges as part of this work.
- Features become one screen gallery with a small Phone / Tablet / Foldable switch; screens auto-advance
  in a loop instead of tabs, and a device switch continues with the next screen.
- Footer option A "slim closing strip" (mock compared Now / A / B, owner picked A): no divider and no
  separate background, so it reads as the end of the page; less space between the download panel and
  it. Desktop: one row, Nomi mark + © on the left, legal links on the right. Phone: centered, links
  on at most two rows with no link left alone on a row, © under them. Same footer on the legal pages.
- Header comes alive (mock approved, all three): see-through at the top with the hero glow under it,
  a floating rounded capsule once scrolled (same 64px, nothing below moves); on desktop a soft pink
  pill slides to the nav link of the section in view; the logo's sparkle lines draw in on load and on
  hover; "Get the app" lifts slightly on hover. Reduced motion: end states, no animation. No JS: the
  old solid bar.
- Phones look real (owner picked frame B from a three-way mock): iPhone 16 Pro Max proportions with a
  titanium rim, Dynamic Island and side buttons; Android phones in the gallery get a Pixel-style frame
  with a punch-hole camera. Kept flat-tilted, no 3D turn.
- Hero comes alive (owner: "I see the vision"): copy rises in line by line, a hand-drawn underline
  draws under the accent, phones rise and settle into their tilt then float slowly, the two bubbles
  type ("…") then send one after the other, the safety arrow
  nudges, phones drift toward the mouse on desktop. Reduced motion / no JS: final state, still.
- No "Now in Phnom Penh" badge above the headline (owner removed it; the FAQ still says Nomi is
  starting in Phnom Penh).
- Logo is a drawn wordmark (owner picked option 1 of three, after viewers read "N Nomi" as
  "nnomi"): "Nomi" in the N mark's 128-unit round stroke, the pink N keeping its tail and sparkle,
  "omi" in ink. The bare N mark stays for the favicon and app icon.
- Hero shows an iPhone Duo held partly folded (owner chose partly folded over fully unfolded, then
  the 32° fold over 20°): Nearby on one half, Aliza's profile on the other, captured from the Duo
  simulator in its partly folded posture. One continuous screen: no rim, seam, shading or notch at
  the hinge (owner: the real phone shows none). It opens from 55° to 32° on load. A tilted iPhone
  with a chat with Jonas Berg stands in front of its right half (owner picked right over left, and
  Jonas over Dara Sok).

## My calls (owner can override)

- Keep dark mode, made warm.
- Mobile header drops the section links instead of adding a hamburger menu.
- Keep all existing copy, including all five safety items (the mockup used placeholder wording).
- Hero bubble text is new copy, written by me.
- Where the build differs from the phone mockup: the hero uses the real store badges (two stores,
  two links) instead of one "Download free" button, plus a "How Nomi keeps you safe" text link; the
  mobile header keeps a small "Get the app" pill next to the language switch (it jumps to
  `#download`). The mockup's safety wording was placeholder; real copy is used.
- H1 highlight split into two keys (see Hero); Khmer split flagged for native review.

## Left to the builder

- Exact color values, shadows, spacing scale and type sizes within the direction above.
- Component split (e.g. a `SafetyCard` or `ChatBubble` component) and whether `PhoneFrame` gets a
  `tilt` prop.
- Whether to run `/impeccable init` to record PRODUCT.md and DESIGN.md first, and to run
  `/impeccable critique` / `audit` / `polish` on the result (recommended).

## Done means

- `npx astro check` and `npm run build` pass.
- Both `/` and `/km` reviewed in a real browser at the widths above, light and dark, with reduced
  motion on and off, and with JS disabled.
- Lighthouse mobile: Accessibility ≥ 95, Performance ≥ 90.
- Legal/support pages still render correctly with the shared header and footer.
