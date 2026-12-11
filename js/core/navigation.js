/**
 * VetLab Multi-Page Navigation, Mobile Drawer & Cinematic Page Transitions (ES6)
 */
(() => {
  'use strict';

  const PAGES = [
    { href: 'index.html', label: 'Home' },
    { href: 'about.html', label: 'About' },
    { href: 'research-areas.html', label: 'Research Areas' },
    { href: 'laboratory-services.html', label: 'Laboratory Services' },
    { href: 'animal-research.html', label: 'Animal Research' },
    { href: 'research-publications.html', label: 'Publications' },
    { href: 'facilities.html', label: 'Facilities' },
    { href: 'contact.html', label: 'Contact' }
  ];

  const getCurrentFilename = () => {
    const path = window.location.pathname;
    const file = path.substring(path.lastIndexOf('/') + 1);
    return file || 'index.html';
  };

  const getHrefFilename = (href) => {
    if (!href) return '';
    const clean = href.split('#')[0].split('?')[0];
    return clean.substring(clean.lastIndexOf('/') + 1) || 'index.html';
  };

  const initNavigation = () => {
    const header = document.querySelector('.site-header');
    const curtain = document.querySelector('.page-transition-curtain');
    const mobileBtn = document.querySelector('[data-mobile-menu-toggle]');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    const currentFile = getCurrentFilename();

    // Sync active state across desktop and mobile navigation
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
      const hrefFile = getHrefFilename(link.getAttribute('href'));
      if (hrefFile === currentFile) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Header scroll shadow
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile drawer controls
    const setDrawerState = (open) => {
      if (!mobileBtn || !mobileDrawer) return;
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        const firstLink = mobileDrawer.querySelector('a');
        if (firstLink) firstLink.focus();
      } else {
        mobileBtn.focus();
      }
    };

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const isOpen = mobileBtn.getAttribute('aria-expanded') === 'true';
        setDrawerState(!isOpen);
      });

      mobileDrawer.addEventListener('click', (e) => {
        if (e.target.closest('a')) {
          setDrawerState(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
        }
      });
    }

    // Cinematic page transition curtain
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (curtain) {
      // Ensure curtain clears when arriving via back/forward cache
      window.addEventListener('pageshow', () => {
        curtain.classList.remove('is-active');
      });

      if (!prefersReducedMotion) {
        document.addEventListener('click', (e) => {
          const anchor = e.target.closest('a[href]');
          if (!anchor) return;
          if (
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey ||
            anchor.target === '_blank' ||
            anchor.hasAttribute('download')
          ) {
            return;
          }

          const href = anchor.getAttribute('href');
          if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            return;
          }

          const isExternal = /^https?:\/\//i.test(href) && !href.includes(window.location.host);
          if (isExternal) return;

          // Only animate page-to-page navigation
          const targetFile = getHrefFilename(href);
          if (targetFile === currentFile) return;

          e.preventDefault();
          curtain.classList.add('is-active');
          window.setTimeout(() => {
            window.location.href = href;
          }, 260);
        });
      }
    }
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Navigation = {
    PAGES,
    init: initNavigation
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();
