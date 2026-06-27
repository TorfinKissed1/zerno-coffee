/* ============================================================
   main.js — entry point. Wires up all ES modules.
   ============================================================ */

import { initReveal } from './modules/reveal.js';
import { initNav } from './modules/nav.js';
import { initBeanPath } from './modules/bean-path.js';

const boot = () => {
  initReveal();      // scroll reveals (canonical, bulletproof)
  initNav();         // header frost + burger drawer
  initBeanPath();    // «Путь зерна» horizontal scroll-snap
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
