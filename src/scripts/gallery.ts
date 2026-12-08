// Screen gallery: an auto-advancing carousel that loops forward forever
// (Nearby → Looking for → Chat → Profile → Privacy → Nearby …). Only the screens slide; the
// caption beside them cross-fades in place. Two switches pick the device: iOS | Android and
// Phone | Tablet | Foldable.
//
// - Changing either switch moves to the NEXT screen on the new device, and the loop carries on.
// - A pause button stops it (WCAG 2.2.2). It also waits while the pointer is over it, while
//   keyboard focus is inside it, while it is mostly off screen, and while the tab is hidden;
//   when it resumes it finishes the current countdown rather than starting a new one.
//   Reduced motion: no autoplay.
// - root.dataset.state says why it is (not) moving: playing | hover | focus | waiting | stopped.
//   The CSS uses it to freeze the active dot's progress fill and show the "Paused" note.
// - The loop is seamless: a copy of the first slide sits after the last; after sliding onto the
//   copy, the track jumps back to the real first slide without animation.

const INTERVAL = 3000;
const ON_SCREEN_RATIO = 0.35;

export function initGallery(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.track')!;
  const slides = [...track.querySelectorAll<HTMLElement>('.slide')];
  const count = slides.length;
  const captions = [...root.querySelectorAll<HTMLElement>('.caption')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
  const platformButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-platform-button]')];
  const formButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-form-button]')];
  const pauseButton = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const carousel = root.querySelector<HTMLElement>('.carousel')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Parse the copy from HTML rather than cloneNode: cloned <img>s can start loading before their
  // loading="lazy" attribute applies, which would fetch every device's images up front.
  const loopCopy = document.createRange().createContextualFragment(slides[0].outerHTML).firstElementChild as HTMLElement;
  loopCopy.setAttribute('aria-hidden', 'true');
  for (const attr of ['aria-roledescription', 'role', 'aria-label', 'data-key']) loopCopy.removeAttribute(attr);
  loopCopy.inert = true;
  track.append(loopCopy);
  const allSlides = [...slides, loopCopy];

  let position = 0; // 0..count; `count` is the loop copy
  let paused = reduced;
  let hovering = false;
  let keyboardFocus = false;
  let onScreen = false;
  let timer: number | undefined;
  let remaining = INTERVAL; // time left on the current slide's countdown
  let startedAt = 0; // when the running countdown last started or resumed
  root.style.setProperty('--interval', `${INTERVAL}ms`);

  const device = () => `${root.dataset.platform}-${root.dataset.form}`;
  const activeImage = (slide: HTMLElement) => slide.querySelector<HTMLImageElement>(`figure[data-device="${device()}"] img`);

  // Lazy images in off-screen slides may not have loaded yet: ask for the current and next one now.
  function warm(...indexes: number[]) {
    for (const i of indexes) {
      const img = activeImage(allSlides[i]);
      if (img) img.loading = 'eager';
    }
  }

  function show(target: number, animate = true) {
    // Clicked while sliding onto the loop copy: settle on the real first slide first, so the
    // track never sweeps backwards across every slide.
    if (position === count && target !== count) jumpToStart();
    position = target;
    const index = target % count;
    track.style.transition = animate && !reduced ? '' : 'none';
    track.style.transform = `translateX(${-target * 100}%)`;
    root.dataset.current = String(index);
    slides.forEach((slide, i) => (slide.inert = i !== index || target === count));
    captions.forEach((caption, i) => caption.toggleAttribute('data-active', i === index));
    dots.forEach((dot, i) => (i === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    // A new slide gets a full countdown, and its dot's fill starts again from empty.
    remaining = INTERVAL;
    const fill = dots[index]?.querySelector<HTMLElement>('.fill');
    if (fill) {
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = '';
    }
    warm(target, Math.min(target + 1, count));
    if (target === count && (!animate || reduced)) jumpToStart();
  }

  function jumpToStart() {
    position = 0;
    track.style.transition = 'none';
    track.style.transform = 'translateX(0)';
    void track.offsetWidth; // apply the jump before transitions come back
    track.style.transition = '';
  }

  track.addEventListener('transitionend', (e) => {
    if (e.target === track && position === count) jumpToStart();
  });

  function next() {
    show((position % count) + 1);
  }

  function state() {
    if (paused) return 'stopped';
    if (hovering) return 'hover';
    if (keyboardFocus) return 'focus';
    if (!onScreen || document.hidden) return 'waiting';
    return 'playing';
  }

  // Called after anything that may start or hold the slideshow. A hold banks the time left, so
  // the countdown resumes where it stopped; show() resets it for a new slide.
  function schedule() {
    if (timer !== undefined) {
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
      window.clearTimeout(timer);
      timer = undefined;
    }
    const now = state();
    root.dataset.state = now;
    track.setAttribute('aria-live', now === 'playing' ? 'off' : 'polite');
    if (now === 'playing') {
      startedAt = performance.now();
      timer = window.setTimeout(() => {
        timer = undefined;
        next();
        schedule();
      }, remaining);
    }
  }

  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {
      show(i);
      schedule();
    }),
  );

  // A device switch: press the button, set the device, move to the next screen.
  function bindSwitch(buttons: HTMLButtonElement[], key: 'platform' | 'form', attr: string) {
    buttons.forEach((button) =>
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        root.dataset[key] = button.getAttribute(attr)!;
        next();
        schedule();
      }),
    );
  }
  bindSwitch(platformButtons, 'platform', 'data-platform-button');
  bindSwitch(formButtons, 'form', 'data-form-button');

  // One constant label ("Pause slideshow"); aria-pressed says whether it is paused.
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.setAttribute('aria-pressed', String(paused));
    schedule();
  });
  if (reduced) pauseButton.setAttribute('aria-pressed', 'true');

  carousel.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      hovering = true;
      schedule();
    }
  });
  carousel.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  // Only keyboard focus pauses it; a mouse click on a dot or switch should not.
  carousel.addEventListener('focusin', (e) => {
    keyboardFocus = (e.target as HTMLElement).matches(':focus-visible');
    schedule();
  });
  carousel.addEventListener('focusout', () => {
    keyboardFocus = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);

  new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.intersectionRatio >= ON_SCREEN_RATIO;
      schedule();
    },
    { threshold: [0, ON_SCREEN_RATIO, 1] },
  ).observe(carousel);

  show(0, false);
}
