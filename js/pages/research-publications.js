/**
 * VetLab Research Publications Page Enhancements (ES6)
 * Keeps fixed floating navigation panel synced on scroll and connects taxonomy jump buttons
 * to the repository discipline filter buttons without altering shared scripts.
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

  const initTaxonomyJumps = () => {
    const jumps = document.querySelectorAll('[data-jump-filter]');
    const repo = document.getElementById('repository');
    if (!jumps.length || !repo) return;

    jumps.forEach((jumpBtn) => {
      jumpBtn.addEventListener('click', () => {
        const category = jumpBtn.getAttribute('data-jump-filter');
        const targetFilter = document.querySelector(`[data-pub-filter="${category}"]`);
        if (targetFilter) targetFilter.click();
        repo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const boot = () => {
    initFloatingNav();
    initTaxonomyJumps();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
