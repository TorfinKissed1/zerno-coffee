/* ============================================================
   nav.js — header behaviour for «Зерно»
     • frosted header on scroll (toggles [data-scrolled] on the header)
     • mobile burger drawer:
         - state derived from aria-expanded on EVERY click (no desync)
         - drawer visibility driven by the [hidden] attribute
         - burger morphs to ✕ via aria-expanded (CSS owns the visuals)
     • closes on: link click, Escape (returns focus to burger),
       outside click, and resize up to the desktop breakpoint
     • accessible + reduced-motion aware (no scripted animation; CSS
       respects prefers-reduced-motion on its own)

   Markup hooks (index.html):
     [data-header] [data-nav-toggle] [data-nav-drawer] [data-nav-link]
   ============================================================ */

export function initNav() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-nav-drawer]');
  const links = [...document.querySelectorAll('[data-nav-link]')];

  /* ---- frosted-on-scroll ---------------------------------- */
  if (header) {
    let ticking = false;
    const apply = () => {
      ticking = false;
      header.toggleAttribute('data-scrolled', window.scrollY > 24);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- mobile drawer -------------------------------------- */
  // Nothing to wire up if either control is missing.
  if (!toggle || !drawer) return;

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    drawer.toggleAttribute('hidden', !open);
    header?.toggleAttribute('data-nav-open', open);
    // lock body scroll only while the drawer covers the page
    document.body.style.overflow = open ? 'hidden' : '';
  };

  // Always sync DOM to a known-closed baseline on init.
  setOpen(false);

  // Derive the next state from the live attribute each click — no desync.
  toggle.addEventListener('click', () => setOpen(!isOpen()));

  // Tapping any drawer link navigates and closes the drawer.
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));

  // Escape closes and restores focus to the burger.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Click/tap outside the drawer (and not on the toggle) closes it.
  document.addEventListener('pointerdown', (e) => {
    if (!isOpen()) return;
    if (drawer.contains(e.target) || toggle.contains(e.target)) return;
    setOpen(false);
  });

  // Crossing up to the desktop layout resets the drawer to closed.
  const mq = window.matchMedia('(min-width: 861px)');
  const onChange = () => { if (mq.matches) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange); // older Safari
}
