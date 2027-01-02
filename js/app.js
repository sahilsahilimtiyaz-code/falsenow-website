/* ==========================================================================
   FalseNow Observatory — Shell, router & global interactions
   ========================================================================== */

(function () {
  'use strict';

  const FN = window.FN;
  const esc = FN.esc;

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  function setMenu(open) {
    const menu = document.getElementById('mobile-menu');
    const toggle = document.getElementById('menu-toggle');
    if (!menu || !toggle) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      setTimeout(function () {
        const first = menu.querySelector('.mobile-nav-link');
        if (first) first.focus({ preventScroll: true });
      }, 250);
    }
  }

  function initMenu() {
    const menu = document.getElementById('mobile-menu');
    const toggle = document.getElementById('menu-toggle');
    if (!menu || !toggle) return;

    toggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('open'));
    });

    FN.qa('a', menu).forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        toggle.focus({ preventScroll: true });
      }
      if (e.key === 'Tab' && menu.classList.contains('open')) {
        const items = FN.getFocusable(menu).concat([toggle]);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === toggle)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('hashchange', function () {
      if (menu.classList.contains('open')) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     Notify modal
     ------------------------------------------------------------------------ */

  function initNotifyModal() {
    const modal = document.getElementById('notify-modal');
    const form = document.getElementById('notify-form');
    const composeHost = document.getElementById('notify-compose-fallback');
    if (!modal || !form) return;

    const closeModal = function () {
      FN.closeDialog(modal);
      if (composeHost) composeHost.innerHTML = '';
      form.reset();
      FN.qa('.field-error', form).forEach(function (el) { el.textContent = ''; });
      FN.qa('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    };

    FN.qa('[data-close-modal]', modal).forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });

    FN.attachLiveValidation(form);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!FN.validateForm(form)) return;
      const emailInput = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button[type="submit"]');
      const email = emailInput ? emailInput.value.trim() : '';
      if (!email) return;

      const original = btn.innerHTML;
      const subject = 'New @FalseNow Premiere Alert Subscriber: ' + email;
      const payload = {
        _subject: subject,
        form_type: 'Premiere Drop Alert',
        subscriber_email: email,
        email: email
      };

      btn.disabled = true;
      btn.textContent = 'Preparing…';
      if (composeHost) composeHost.innerHTML = '';

      const result = await FN.sendToOwnerEmail(payload);
      btn.disabled = false;
      btn.innerHTML = original;

      if (result.status === 'sent') {
        const opener = modal._opener;
        FN.closeDialog(modal);
        form.reset();
        if (composeHost) composeHost.innerHTML = '';
        FN.toast('Premiere alert registered for ' + email + '.');
        if (opener && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
      } else {
        FN.renderCompose(
          composeHost,
          subject,
          payload,
          'Ready to register ' + email,
          'Tap "Send via Gmail" or "Open Mail App" to send your alert request to ' + FN.D().config.contactEmail + '.'
        );
        FN.toast('Tap Gmail or Mail App below to send your alert.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Lightbox keyboard navigation
     ------------------------------------------------------------------------ */

  function initGlobalKeys() {
    document.addEventListener('keydown', function (e) {
      const lightbox = document.getElementById('lightbox');
      if (!lightbox || !lightbox.classList.contains('open')) return;
      if (e.key === 'ArrowLeft' && typeof FN.lightboxStep === 'function') {
        e.preventDefault();
        FN.lightboxStep(-1);
      } else if (e.key === 'ArrowRight' && typeof FN.lightboxStep === 'function') {
        e.preventDefault();
        FN.lightboxStep(1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */

  function parseRoute() {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    const parts = raw.split('/');
    return { route: parts[0] || 'home', param: parts.slice(1).join('/') || '' };
  }

  function updateActiveNav(routeBase) {
    FN.qa('[data-route]').forEach(function (el) {
      const active = el.dataset.route === routeBase;
      el.classList.toggle('active', active);
      if (active) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }

  function scrollTop() {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    // CSS scroll-behavior is smooth for in-page anchors. Route changes must jump
    // instantly, otherwise ScrollTrigger.refresh() can pull the old offset back.
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  function renderRoute() {
    const view = FN.views;
    const { route, param } = parseRoute();
    const root = document.getElementById('app-stage');
    if (!root) return;

    // Close any open lightbox when changing views.
    const lightbox = document.getElementById('lightbox');
    if (lightbox && lightbox.classList.contains('open')) FN.closeDialog(lightbox);

    FN.motion.destroyHome();

    let navKey = '';
    let isHome = false;

    if (route === 'episodes') {
      view.renderEpisodes();
      navKey = 'episodes';
    } else if (route === 'episode' && param) {
      view.renderEpisodeReader(param);
      navKey = 'episodes';
    } else if (route === 'codex') {
      view.renderCodex();
      navKey = 'codex';
    } else if (route === 'vault') {
      view.renderVault();
      navKey = 'vault';
    } else if (route === 'stack') {
      view.renderStack();
      navKey = 'stack';
    } else if (route === 'partners') {
      view.renderPartners();
      navKey = 'partners';
    } else if (['about', 'contact', 'privacy', 'terms', 'cookies'].indexOf(route) !== -1) {
      view.renderPolicyPage(route);
      navKey = '';
    } else {
      view.renderHome();
      navKey = 'home';
      isHome = true;
    }

    // Shared bindings for the freshly rendered view.
    FN.bindFacades(root);
    FN.bindAllForms(root);
    FN.bindSpotlights(root);
    FN.initReveals(root);

    updateActiveNav(navKey);
    scrollTop(true);
    FN.motion.updateScroll();
    if (typeof FN.motion.onRouteChange === 'function') FN.motion.onRouteChange(route, isHome);
  }

  let booted = false;

  function router() {
    if (!booted) {
      booted = true;
      renderRoute();
      document.body.classList.remove('is-loading');
      return;
    }
    renderRoute();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function initShell() {
    const data = FN.D();
    const disclosure = document.getElementById('footer-disclosure');
    if (disclosure) disclosure.textContent = data.policies.aiAndAffiliateDisclosure;

    const headerYt = document.getElementById('header-yt-subscribe');
    if (headerYt) headerYt.href = data.config.youtubeSubscribeUrl;

    // Skip link should move focus without changing the hash route.
    const skip = document.querySelector('.skip-link');
    if (skip) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        const root = document.getElementById('app-stage');
        if (root) root.focus({ preventScroll: false });
      });
    }

    initMenu();
    initNotifyModal();
    initGlobalKeys();
    FN.motion.initScroll();
    FN.motion.initPointer();
    FN.motion.initBoot();
    FN.motion.initWebGL();
  }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  window.addEventListener('hashchange', router);

  document.addEventListener('DOMContentLoaded', function () {
    initShell();
    router();
  });
})();
