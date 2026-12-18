/**
 * VetLab Research Areas Page Enhancements (ES6)
 * Keeps fixed floating navigation panel state in sync with page scroll.
 */
(() => {
  'use strict';

  const initFloatingNav = () => {
    const navPanel = document.querySelector('.sapho-nav-panel');
    if (!navPanel) return;
    const sync = () => {
      navPanel.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', sync, { passive: true });
    sync();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFloatingNav);
  } else {
    initFloatingNav();
  }
})();
