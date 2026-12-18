/**
 * VetLab Contact Page Enhancements (ES6)
 * Keeps fixed floating navigation panel state in sync with scroll and reflects
 * active preset topic button state when selected.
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

  const initPresetState = () => {
    const topicSelect = document.getElementById('contact-topic');
    const presetButtons = document.querySelectorAll('[data-preset-topic]');
    if (!topicSelect || !presetButtons.length) return;

    const syncButtons = () => {
      const val = topicSelect.value;
      presetButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-preset-topic') === val);
      });
    };

    presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(syncButtons, 0);
      });
    });

    topicSelect.addEventListener('change', syncButtons);
    syncButtons();
  };

  const boot = () => {
    initFloatingNav();
    initPresetState();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
