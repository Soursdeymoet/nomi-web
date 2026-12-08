// Screen gallery: WAI-ARIA tabs (screens) plus a toggle group (devices).
// The server renders the first tab selected; CSS under `.js` already hides the other panels,
// so this only wires up interaction and keeps `hidden` in step for assistive tech.

export function initGallery(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((tab) => root.querySelector<HTMLElement>(`#${tab.getAttribute('aria-controls')}`)!);
  const deviceButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-device-button]')];

  function select(index: number, focus = false) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      panels[i].toggleAttribute('data-active', on);
    });
    if (focus) tabs[index].focus();
  }

  // On narrow screens the tab row scrolls sideways; keep the chosen tab in view without moving the page.
  function reveal(tab: HTMLElement) {
    const row = tab.parentElement!;
    const left = tab.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - 24, behavior: 'smooth' });
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      select(i);
      reveal(tab);
    });
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, true);
      reveal(tabs[next]);
    });
  });

  deviceButtons.forEach((button) => {
    button.addEventListener('click', () => {
      deviceButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      root.dataset.activeDevice = button.dataset.deviceButton;
    });
  });

  select(0);
}
