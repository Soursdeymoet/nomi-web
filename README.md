# nomi-web

Static marketing site for Nomi: one landing page (English `/`, Khmer `/km`) plus the pages
the stores require. Built with [Astro](https://astro.build), hosted on Firebase Hosting.

## Pages

| Path | What | Status |
|---|---|---|
| `/`, `/km` | Landing page (hero, how it works, features, safety, FAQ, download) | Ready |
| `/support` | Support URL for App Store Connect | Ready (check email) |
| `/privacy` | Privacy policy (App Privacy + Play Data safety) | **Draft** |
| `/terms` | Terms of use | **Draft** |
| `/delete-account` | Web account deletion (required by Google Play) | **Draft** |
| `/child-safety` | CSAE standards (required by Google Play for social/dating apps) | **Draft** |

Draft pages show a yellow banner and are `noindex`. After reviewing the text against how the app
and backend really handle data, set `draft={false}` on `<Legal>` in that page.

## Develop

```sh
npm install
npm run dev        # http://localhost:4321
npx astro check    # type-check
npm run build      # -> dist/
npm run preview
npm test           # build, then contrast + built-HTML + real-browser layout tests
```

The layout tests drive your installed Google Chrome through `puppeteer-core` (no browser download).
Set `CHROME_PATH` if Chrome lives somewhere else. They check every page width from 320 to 1440px, in
both languages and both color schemes, plus the gallery, motion and reduced-motion behavior.

## Where things live

- `src/config/site.ts`: store links, support email, operator name, social links (TODOs here)
- `src/i18n/ui.ts`: all landing-page copy, English and Khmer
- `src/components/Landing.astro`: landing page sections (hero → safety → how it works → gallery → FAQ → download)
- `src/components/Header.astro` + `src/scripts/header.ts`: sticky header; see-through at the top,
  a floating capsule once scrolled, a pill marking the section in view (desktop), logo sparkle
- `src/components/Wordmark.astro`: the "Nomi" logo, drawn in the N mark's stroke (SVG, follows the
  color scheme)
- `src/components/HeroVisual.astro` + `src/scripts/hero.ts`: the hero picture, a partly folded iPhone
  Duo with a chat iPhone in front and two chat bubbles; entrance, fold and float are CSS, the
  typing-then-send bubbles and mouse drift are hero.ts
- `src/components/DuoFrame.astro`: CSS-drawn iPhone Duo, partly folded in 3D around the unfolded
  inner-screen screenshot; nothing marks the hinge, as on the real phone
- `src/components/PhoneFrame.astro`: CSS-drawn iPhone (`model="iphone"`) or Pixel-style Android
  (`model="android"`) around a screenshot, at the real device's proportions
- `src/components/ScreenGallery.astro` + `src/scripts/gallery.ts`: the auto-advancing screen carousel
  (screens slide, captions fade) with iOS | Android and Phone | Tablet | Foldable switches; pause
  button, dots (the active one fills over the 3 s each screen shows), pauses off screen / in
  background tabs / on hover / on keyboard focus (hover and focus show a "Paused" note and the
  countdown resumes where it stopped), no autoplay with reduced motion
- `src/scripts/reveal.ts`: gentle entrance motion (`motion` package, vanilla, ~3.6 KB gzipped)
- `src/assets/badges/`: official store badges. Apple has no Khmer badge, so `/km` uses Apple's English
  badge next to Google's Khmer one
- `src/pages/*.astro`: legal and support pages (English only)
- `src/assets/screens/<device>/`: one folder per gallery device (`ios`, `android`, `ipad`,
  `android-tablet`, `duo`, `android-foldable`), five screens each, from `nomi-app/store/raw/` via
  `../design/screenshots/`. `android-foldable/profile.png` and `privacy.png` were captured on
  8 Dec 2026 from the `Nomi_Fold11` emulator (unfolded 1:1, Dev build, demo status bar) because the
  store set only had them in other fold shapes; copy them to `nomi-app/store/raw/android-fold-square/`
  if the store listing should use them too
- `src/assets/screens/duo-open/nearby.png`: the Duo's inner screen, partly folded (2853x2007),
  captured 9 Dec 2026 from the `iPhone Duo` simulator (Dev build, status bar 09:41). Partly folded
  matters: the app splits its panes at the hinge only in that posture
- `src/assets/screens/hero/chat-jonas.png`: the hero iPhone's chat with Jonas Berg, captured 9 Dec 2026
  from the `iPhone 18 Pro Max` simulator (Dev build, status bar 09:41); the gallery keeps `ios/chat.png`
- `public/`: favicons and `og-image.png` (copied from `nomi-app/store`)

**Khmer strings that still need a native speaker's review:** `hero.title.lead`, `hero.title.accent`,
`hero.bubble.in`, `hero.bubble.out`, `hero.safetyLink`, `hero.duo.alt`, `hero.chat.alt`, `store.appStore.alt`, `store.play.alt`,
`features.privacy.*`, `gallery.*` (marked with a comment in `src/i18n/ui.ts`).

Colors come from `nomi-app/store/brand-kit` (Nomi Pink `#D42A57`); the font is Kantumruy Pro,
the same as the app, self-hosted (covers Latin and Khmer).

## Deploy (Firebase Hosting)

Firebase project `nomi-24db5`, hosting target `web` -> site `nomi-chat-web`. The site has to exist first:

```sh
firebase login
firebase hosting:sites:create nomi-chat-web --project nomi-24db5   # done (8 Dec 2026)
npm run build
firebase hosting:channel:deploy preview --only hosting:web    # temporary preview URL
firebase deploy --only hosting:web                             # https://nomi-chat-web.web.app
```

## Moving `nomi-chat.app` here later

Today the backend serves the apex `nomi-chat.app`, including files the apps depend on:

- `/.well-known/apple-app-site-association` (iOS universal links)
- `/.well-known/assetlinks.json` (Android App Links)
- `/u/<username>` (profile link fallback page)

Before pointing the apex at Firebase:

1. Copy both `.well-known` files into `public/.well-known/` (`firebase.json` already serves them
   as `application/json`, and `.well-known` is not ignored). They must return 200 with no redirect.
2. Decide who owns `/u/**`: build it here, or keep it on the backend (Firebase can only rewrite to
   Cloud Run/Functions, not to an external URL).
3. After the switch, re-check: `curl -sI https://nomi-chat.app/.well-known/assetlinks.json`, the
   Digital Asset Links API, and tapping a profile link on both platforms
   (see `nomi-app/docs/DEEP_LINKS_AND_USERNAMES.md`).

Until then, use `nomi-chat-web.web.app` or a subdomain such as `www.nomi-chat.app`.
