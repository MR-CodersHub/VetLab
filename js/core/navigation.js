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

    const ICON_HAMBURGER =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    const ICON_CLOSE =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    // Enhance mobile drawer contents to match VetLab visual identity across all pages
    const enhanceMobileDrawer = () => {
      if (!mobileDrawer || typeof document.createElement !== 'function') return;
      if (mobileDrawer.querySelector('.mobile-drawer__head')) return;

      const navEl = mobileDrawer.querySelector('nav');
      const footNote = mobileDrawer.querySelector('.mono-code');
      const links = Array.from(mobileDrawer.querySelectorAll('.mobile-nav-link'));
      const findHref = (target) => {
        const match = links.find((a) => getHrefFilename(a.getAttribute('href')) === target);
        return match ? match.getAttribute('href') : null;
      };

      const homeHref = findHref('index.html') || 'index.html';
      const servicesHref = findHref('laboratory-services.html');
      const contactHref = findHref('contact.html');

      const head = document.createElement('div');
      head.className = 'mobile-drawer__head';
      head.innerHTML =
        `<a class="mobile-drawer__brand" href="${homeHref}" aria-label="VetLab Home">` +
        `<span class="mobile-drawer__brand-mark" aria-hidden="true">` +
        `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>` +
        `<circle cx="12" cy="15.5" r="1.4" fill="currentColor"/>` +
        `</svg></span>` +
        `<span class="mobile-drawer__brand-text">` +
        `<span class="mobile-drawer__brand-name">VetLab</span>` +
        `<span class="mobile-drawer__brand-tag">Research Systems</span>` +
        `</span></a>`;

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'mobile-drawer__body';

      const eyebrow = document.createElement('span');
      eyebrow.className = 'mobile-drawer__eyebrow';
      eyebrow.textContent = 'Navigation Directory';
      bodyWrap.appendChild(eyebrow);

      if (navEl) bodyWrap.appendChild(navEl);

      if (contactHref || servicesHref) {
        const actions = document.createElement('div');
        actions.className = 'mobile-drawer__actions';
        if (contactHref) {
          actions.innerHTML += `<a class="sapho-btn sapho-btn--outline-dark" href="${contactHref}">Contact Studio</a>`;
        }
        if (servicesHref) {
          actions.innerHTML +=
            `<a class="sapho-btn sapho-btn--mint" href="${servicesHref}">` +
            `Lab Services` +
            `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10"/></svg>` +
            `</a>`;
        }
        bodyWrap.appendChild(actions);
      }

      const foot = document.createElement('div');
      foot.className = 'mobile-drawer__foot';
      if (footNote) {
        footNote.removeAttribute('style');
        foot.appendChild(footNote);
      }

      mobileDrawer.innerHTML = '';
      mobileDrawer.appendChild(head);
      mobileDrawer.appendChild(bodyWrap);
      mobileDrawer.appendChild(foot);
    };

    enhanceMobileDrawer();

    // Mobile drawer controls
    const setDrawerState = (open, restoreFocus = true) => {
      if (!mobileBtn || !mobileDrawer) return;
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileBtn.innerHTML = open ? ICON_CLOSE : ICON_HAMBURGER;
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      if (document.documentElement) {
        document.documentElement.style.overflow = open ? 'hidden' : '';
      }
      if (document.body) {
        document.body.style.overflow = open ? 'hidden' : '';
      }
      if (open) {
        const firstLink = mobileDrawer.querySelector('.mobile-nav-link') || mobileDrawer.querySelector('a');
        if (firstLink) firstLink.focus();
      } else if (restoreFocus) {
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
          setDrawerState(false, false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
        }
      });

      if (window.matchMedia) {
        const desktopMq = window.matchMedia('(min-width: 1024px)');
        const onDesktopEnter = (e) => {
          if (e.matches && mobileDrawer.classList.contains('is-open')) {
            setDrawerState(false, false);
          }
        };
        if (desktopMq.addEventListener) {
          desktopMq.addEventListener('change', onDesktopEnter);
        }
      }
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
