/**
 * VetLab Animal Research & Welfare Page Enhancements (ES6)
 * Keeps fixed floating navigation panel scrolled state and 3Rs vertex highlights synced.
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

  const initTriadNodes = () => {
    const buttons = document.querySelectorAll('[data-triad-key]');
    const nodes = document.querySelectorAll('[data-triad-node]');
    if (!buttons.length || !nodes.length) return;

    const highlight = (activeKey) => {
      nodes.forEach((node) => {
        const isMatch = node.getAttribute('data-triad-node') === activeKey;
        node.setAttribute('r', isMatch ? '15' : '10');
        node.setAttribute('fill', isMatch ? '#c4ecc7' : '#335258');
        node.setAttribute('stroke', isMatch ? '#ffffff' : 'rgba(255,255,255,0.35)');
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        highlight(btn.getAttribute('data-triad-key'));
      });
    });

    highlight('replacement');
  };

  const boot = () => {
    initFloatingNav();
    initTriadNodes();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
