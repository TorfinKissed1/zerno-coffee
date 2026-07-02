/* ============================================================
   bean-path.js — «Путь зерна» horizontal scroll-snap controller.
   The track scrolls INTERNALLY (overflow-x); the page stays 100% wide.
     • prev / next buttons scroll to the adjacent panel
     • progress dots reflect + drive the active panel
     • active dot derived from scroll position (rAF-throttled)
     • respects prefers-reduced-motion (instant jumps)
     • keyboard: track is focusable, ←/→ move between panels
   No GSAP, no pinning. Pure native scroll-snap underneath.
   ============================================================ */

export function initBeanPath() {
  const track = document.querySelector('[data-path-track]');
  if (!track) return;

  const panels = [...track.querySelectorAll('[data-path-panel]')];
  if (!panels.length) return;

  const prevBtn = document.querySelector('[data-path-prev]');
  const nextBtn = document.querySelector('[data-path-next]');
  const dotsWrap = document.querySelector('[data-path-dots]');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 0;

  /* ---- build dots ---- */
  const dots = [];
  if (dotsWrap) {
    panels.forEach((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'path__dot';
      d.setAttribute('aria-label', `Станция ${i + 1}`);
      d.addEventListener('click', () => scrollToPanel(i));
      dotsWrap.appendChild(d);
      dots.push(d);
    });
  }

  // While a programmatic scroll is in flight we hold `active` fixed, so the
  // scroll handler's position-derived index can't fight the index we just set
  // (e.g. when several trailing panels all clamp to the same max scroll).
  let lockActive = false;
  let lockTimer = 0;

  const scrollToPanel = (i) => {
    const idx = Math.max(0, Math.min(panels.length - 1, i));
    const el = panels[idx];
    // align the panel's start with the track's scroll-padding (matches
    // scroll-snap-align:start in CSS), then clamp into the scrollable range.
    const maxLeft = track.scrollWidth - track.clientWidth;
    const raw = el.offsetLeft - track.clientLeft - padStart();
    const left = Math.max(0, Math.min(maxLeft, raw));
    // Update state immediately: the scroll event won't fire when the target
    // position already equals the current one (e.g. first panels clamp to 0),
    // which would otherwise freeze the arrows.
    setActive(idx);
    lockActive = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { lockActive = false; }, reduce ? 60 : 650);
    track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  };

  // left scroll-padding of the track (var(--pad-x)), so start-aligned panels
  // sit at the same inset the CSS scroll-snap uses.
  const padStart = () => {
    const cs = getComputedStyle(track);
    return parseFloat(cs.scrollPaddingLeft) || parseFloat(cs.paddingLeft) || 0;
  };

  /* ---- find the leftmost (start-aligned) panel ----
     Matches scroll-snap-align:start and scrollToPanel's start alignment, so a
     next/prev step always moves by exactly one panel. At the far end of the
     track the scroll clamps, so we snap to the last panel explicitly. */
  const nearestIndex = () => {
    const maxLeft = track.scrollWidth - track.clientWidth;
    // within 2px of the end → last panel is the active one
    if (track.scrollLeft >= maxLeft - 2) return panels.length - 1;
    const anchor = track.scrollLeft + padStart();
    let best = 0, bestDist = Infinity;
    panels.forEach((p, i) => {
      const dist = Math.abs((p.offsetLeft - track.clientLeft) - anchor);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return best;
  };

  const setActive = (i) => {
    active = i;
    dots.forEach((d, di) => {
      const on = di === i;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (prevBtn) prevBtn.disabled = i === 0;
    if (nextBtn) nextBtn.disabled = i === panels.length - 1;
  };

  /* ---- scroll → active (rAF-throttled) ---- */
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (lockActive) return;          // programmatic scroll owns `active`
      const i = nearestIndex();
      if (i !== active) setActive(i);
    });
  }, { passive: true });

  // Step from the current `active` index. scrollToPanel updates `active`
  // synchronously (even when the target scroll position clamps to a no-op),
  // so the arrows always advance by one panel instead of freezing.
  prevBtn?.addEventListener('click', () => scrollToPanel(active - 1));
  nextBtn?.addEventListener('click', () => scrollToPanel(active + 1));

  /* ---- keyboard on the track ---- */
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollToPanel(active + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToPanel(active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); scrollToPanel(0); }
    else if (e.key === 'End') { e.preventDefault(); scrollToPanel(panels.length - 1); }
  });

  window.addEventListener('resize', () => setActive(nearestIndex()), { passive: true });

  setActive(0);
}
