/* ==========================================================================
   FalseNow — Page motion helpers
   Minimal scroll state only. All animation lives in CSS and respects
   the user's reduced-motion preference.
   ========================================================================== */

(function () {
  'use strict';

  const FN = window.FN;
  const motion = (FN.motion = FN.motion || {});

  motion.initScroll = function () {
    const header = document.getElementById('site-header');
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('scrolled', y > 8);
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  };

  motion.updateScroll = function () {
    window.dispatchEvent(new Event('scroll'));
  };

  motion.initPointer = function () {};
  motion.initHome = function () {};
  motion.destroyHome = function () {};
})();
