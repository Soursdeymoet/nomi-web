// Gentle entrance motion. The inline script in Base.astro adds `motion-ready` to <html> (only when
// reduced motion is off), which hides [data-reveal] until this script shows them (and the hero bubbles until hero.ts starts them).
// It also removes the class after a few seconds if this script never signals that it started.
import { inView } from 'motion';
import { animate } from 'motion/mini';

const root = document.documentElement;

if (root.classList.contains('motion-ready')) {
  root.dataset.motionStarted = '';

  inView(
    '[data-reveal]',
    (el) => {
      animate(el, { opacity: [0, 1], transform: ['translateY(12px)', 'translateY(0)'] }, { duration: 0.5, ease: 'easeOut' });
    },
    { amount: 0.15 },
  );

}
