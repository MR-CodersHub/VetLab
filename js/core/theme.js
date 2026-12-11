/**
 * VetLab Theme Persistence & Color Coordination Module (ES6)
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'vetlab-theme';
  const root = document.documentElement;

  const getPreferredTheme = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {
      // Storage restricted; ignore cleanly
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  };

  const applyTheme = (theme, persist = false) => {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, resolved);
      } catch (_) {
        // Ignore storage errors in restricted contexts
      }
    }

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', resolved === 'dark' ? 'true' : 'false');
      const label = btn.querySelector('.theme-label-text');
      if (label) {
        label.textContent = resolved === 'dark' ? 'Light Mode' : 'Dark Mode';
      }
    });

    window.dispatchEvent(
      new CustomEvent('vetlab:themechange', {
        detail: { theme: resolved }
      })
    );
  };

  const initTheme = () => {
    const initial = getPreferredTheme();
    applyTheme(initial, false);

    document.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-theme-toggle]');
      if (!toggle) return;
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Theme = {
    init: initTheme,
    apply: applyTheme,
    current: () => (root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
  } else {
    initTheme();
  }
})();
