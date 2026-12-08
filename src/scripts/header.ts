// Header life: a floating capsule once the page is scrolled, a pill that follows the section being
// read (desktop nav), and the logo sparkle replaying on hover. All of it is decoration: without
// this script the header is a plain solid bar.

const header = document.querySelector<HTMLElement>('.header');

if (header) {
  // Floating capsule: data-scrolled drives the CSS.
  let queued = false;
  const update = () => {
    queued = false;
    header.toggleAttribute('data-scrolled', window.scrollY > 8);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  // Nav pill: marks the link whose section crosses the middle of the screen.
  const nav = header.querySelector<HTMLElement>('.nav');
  const pill = nav?.querySelector<HTMLElement>('.nav-pill');
  const links = [...(nav?.querySelectorAll<HTMLAnchorElement>('a') ?? [])];
  const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')];
  if (nav && pill && links.length && sections.some((s) => links.some((a) => a.hash === `#${s.id}`))) {
    let active: HTMLAnchorElement | undefined;
    const place = () => {
      if (!active) {
        pill.style.opacity = '0';
        return;
      }
      // Appearing from nothing: jump into place instead of sliding in from the left edge.
      const appearing = pill.style.opacity !== '1';
      if (appearing) pill.style.transition = 'opacity 0.25s ease';
      pill.style.left = `${active.offsetLeft}px`;
      pill.style.width = `${active.offsetWidth}px`;
      pill.style.opacity = '1';
      if (appearing) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    };
    const setActive = (id: string | null) => {
      active = links.find((a) => a.hash === `#${id}`);
      links.forEach((a) => (a === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      place();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    // Back above the first section (the hero): nothing is current.
    window.addEventListener('scroll', () => {
      if (sections[0].getBoundingClientRect().top > window.innerHeight * 0.5 && active) setActive(null);
    }, { passive: true });
    new ResizeObserver(place).observe(nav);
  }

  // Logo sparkle: replay the draw-in on hover.
  const brand = header.querySelector<HTMLElement>('.brand');
  brand?.addEventListener('pointerenter', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    brand.querySelectorAll<SVGPathElement>('.sparkle path').forEach((path) => {
      path.style.animation = 'none';
      void path.getBoundingClientRect();
      path.style.animation = '';
    });
  });
}
