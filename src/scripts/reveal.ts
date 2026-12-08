// Gentle entrance motion. The inline script in Base.astro adds `motion-ready` to <html> (only when
// reduced motion is off), which hides [data-reveal] and [data-bubble] until this script shows them.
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

  // Hero chat bubbles arrive one after the other, like messages.
  document.querySelectorAll<HTMLElement>('[data-bubble]').forEach((el, i) => {
    animate(el, { opacity: [0, 1], transform: ['translateY(6px) scale(0.96)', 'translateY(0) scale(1)'] }, { duration: 0.4, delay: 0.4 + i * 0.7, ease: 'easeOut' });
  });
}
