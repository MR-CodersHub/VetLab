/**
 * VetLab Reusable Accessible UI Patterns (Accordions, Tabs, Modals) (ES6)
 */
(() => {
  'use strict';

  const initAccordions = () => {
    document.querySelectorAll('[data-accordion]').forEach((root) => {
      const triggers = root.querySelectorAll('.accordion-trigger');
      triggers.forEach((btn) => {
        btn.addEventListener('click', () => {
          const expanded = btn.getAttribute('aria-expanded') === 'true';
          const panelId = btn.getAttribute('aria-controls');
          const panel = panelId ? document.getElementById(panelId) : btn.nextElementSibling;
          if (!panel) return;

          // Close sibling items inside single-open groups
          if (root.hasAttribute('data-accordion-single') && !expanded) {
            triggers.forEach((other) => {
              if (other === btn) return;
              other.setAttribute('aria-expanded', 'false');
              const otherPanelId = other.getAttribute('aria-controls');
              const otherPanel = otherPanelId
                ? document.getElementById(otherPanelId)
                : other.nextElementSibling;
              if (otherPanel) {
                otherPanel.classList.remove('is-open');
                otherPanel.style.maxHeight = '0px';
              }
            });
          }

          btn.setAttribute('aria-expanded', String(!expanded));
          if (!expanded) {
            panel.classList.add('is-open');
            panel.style.maxHeight = `${panel.scrollHeight + 24}px`;
          } else {
            panel.classList.remove('is-open');
            panel.style.maxHeight = '0px';
          }
        });
      });
    });
  };

  const initTabs = () => {
    document.querySelectorAll('[data-tabs]').forEach((container) => {
      const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
      const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

      const activate = (targetTab) => {
        const targetId = targetTab.getAttribute('aria-controls');
        tabs.forEach((t) => {
          const isMatch = t === targetTab;
          t.setAttribute('aria-selected', String(isMatch));
          t.tabIndex = isMatch ? 0 : -1;
        });
        panels.forEach((p) => {
          const show = p.id === targetId;
          p.hidden = !show;
        });
      };

      tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => activate(tab));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = tabs[(idx + 1) % tabs.length];
            next.focus();
            activate(next);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
            prev.focus();
            activate(prev);
          }
        });
      });
    });
  };

  const initModals = () => {
    let lastFocused = null;
    const backdrop = document.getElementById('vetlab-modal-backdrop');
    if (!backdrop) return;

    const closeModal = () => {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-modal-close]')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    window.VetLab = window.VetLab || {};
    window.VetLab.Modal = {
      open(title, bodyHtml) {
        lastFocused = document.activeElement;
        const titleEl = backdrop.querySelector('[data-modal-title]');
        const bodyEl = backdrop.querySelector('[data-modal-body]');
        if (titleEl) titleEl.textContent = title;
        if (bodyEl) bodyEl.innerHTML = bodyHtml;
        backdrop.classList.add('is-open');
        backdrop.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const closeBtn = backdrop.querySelector('[data-modal-close]');
        if (closeBtn) closeBtn.focus();
      },
      close: closeModal
    };
  };

  const initAll = () => {
    initAccordions();
    initTabs();
    initModals();
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Components = { init: initAll };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
