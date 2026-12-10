// Hero life: the two chat bubbles play out a tiny conversation (typing dots, then the message,
// one after the other), and on desktop the Duo and bubbles drift a few px toward the mouse.
// Only when motion is allowed: with reduced motion (or no JS) the bubbles simply show their
// messages and nothing moves. The Duo's entrance, fold and float are pure CSS (HeroVisual, DuoFrame).

const stage = document.querySelector<HTMLElement>('.hero-visual .stage');
const motion = document.documentElement.classList.contains('motion-ready');

// [start typing, send] in ms after load, per bubble.
const SCRIPT: [number, number][] = [
  [1300, 2400],
  [3000, 4000],
];

if (stage && motion) {
  const bubbles = [...stage.querySelectorAll<HTMLElement>('[data-bubble]')];

  bubbles.forEach((bubble, i) => {
    const text = bubble.querySelector<HTMLElement>('.text')!;
    const [typeAt, sendAt] = SCRIPT[i] ?? SCRIPT[SCRIPT.length - 1];

    // The finished message's size, measured on an invisible copy so the real bubble never
    // flashes its message early.
    const measure = () => {
      const copy = bubble.cloneNode(true) as HTMLElement;
      copy.removeAttribute('data-state');
      copy.style.cssText = 'visibility:hidden;transition:none;scale:none;translate:none';
      stage.append(copy);
      // Round up, not down (as offsetWidth does): a locked width a fraction too narrow wraps the
      // message's last word onto a second line while the bubble grows.
      const box = copy.getBoundingClientRect();
      const textW = copy.querySelector<HTMLElement>('.text')!.getBoundingClientRect().width;
      const size = { w: Math.ceil(box.width), h: Math.ceil(box.height), text: Math.ceil(textW) };
      copy.remove();
      return size;
    };
    const DOTS_W = 64;

    window.setTimeout(() => {
      const size = measure();
      bubble.style.width = `${DOTS_W}px`;
      bubble.style.height = `${Math.min(size.h, 39)}px`;
      bubble.dataset.state = 'typing';
    }, typeAt);

    window.setTimeout(() => {
      const size = measure();
      text.style.setProperty('--text-w', `${size.text}px`);
      bubble.dataset.state = 'sent';
      bubble.style.width = `${size.w}px`;
      bubble.style.height = `${size.h}px`;
      // Afterwards let it size itself again (e.g. when the window is resized).
      window.setTimeout(() => {
        bubble.style.width = bubble.style.height = '';
        text.style.removeProperty('--text-w');
      }, 600);
    }, sendAt);
  });

  // Mouse drift, desktop only.
  if (matchMedia('(pointer: fine)').matches) {
    let queued = false;
    let x = 0;
    let y = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        x = e.clientX / window.innerWidth - 0.5;
        y = e.clientY / window.innerHeight - 0.5;
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          stage.style.setProperty('--mx', x.toFixed(3));
          stage.style.setProperty('--my', y.toFixed(3));
        });
      },
      { passive: true },
    );
  }
}
