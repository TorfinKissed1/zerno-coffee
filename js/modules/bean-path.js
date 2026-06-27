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

  const scrollToPanel = (i) => {
    const idx = Math.max(0, Math.min(panels.length - 1, i));
    const el = panels[idx];
    // center the panel within the track's viewport
    const left = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
    track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---- find the panel nearest the track centre ---- */
  const nearestIndex = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    panels.forEach((p, i) => {
      const pc = p.offsetLeft + p.clientWidth / 2;
      const dist = Math.abs(pc - center);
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
      const i = nearestIndex();
      if (i !== active) setActive(i);
    });
  }, { passive: true });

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
