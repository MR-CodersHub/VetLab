/**
 * VetLab Scroll Reveals, Parallax Layers, Magnetic Buttons & Back-to-Top (ES6)
 */
(() => {
  'use strict';

  const initMotion = () => {
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scroll-triggered section & element reveals
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
    if (reduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealNode = (el) => {
        const delay = el.getAttribute('data-reveal-delay');
        if (delay && !el.style.transitionDelay) {
          el.style.transitionDelay = `${delay}ms`;
        }
        el.classList.add('is-visible');
      };

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealNode(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px -8px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));

      // Fallback sweep ensures tall mobile cards or hash jumps never stay unrevealed
      const sweepVisibleOrPassed = () => {
        const vh = window.innerHeight || 640;
        revealEls.forEach((el) => {
          if (el.classList.contains('is-visible')) return;
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 0.96) {
            revealNode(el);
            observer.unobserve(el);
          }
        });
      };
      window.addEventListener('scroll', sweepVisibleOrPassed, { passive: true });
      window.addEventListener('resize', sweepVisibleOrPassed, { passive: true });
      window.setTimeout(sweepVisibleOrPassed, 60);
    }

    // 2. Smooth scroll-linked parallax on layered elements
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!reduced && parallaxEls.length > 0) {
      let ticking = false;
      const updateParallax = () => {
        ticking = false;
        const vh = window.innerHeight || 800;
        parallaxEls.forEach((el) => {
          const speed = parseFloat(el.getAttribute('data-parallax')) || 0.12;
          const rect = el.getBoundingClientRect();
          const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
          const shift = Math.max(-45, Math.min(45, -centerOffset * speed));
          el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        });
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateParallax);
          }
        },
        { passive: true }
      );
      updateParallax();
    }

    // 3. Subtle magnetic hover on desktop buttons
    const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (!reduced && canHover) {
      document.querySelectorAll('[data-magnetic]').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }

    // 4. Back-to-top button
    const topBtn = document.querySelector('[data-back-to-top]');
    if (topBtn) {
      const toggleTopBtn = () => {
        topBtn.classList.toggle('is-visible', window.scrollY > 420);
      };
      window.addEventListener('scroll', toggleTopBtn, { passive: true });
      toggleTopBtn();
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Motion = { init: initMotion };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotion);
  } else {
    initMotion();
  }
})();
