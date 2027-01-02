/* ==========================================================================
   FalseNow — Motion system
   GSAP timelines + ScrollTrigger choreography + lazy Three.js experience.
   Falls back to readable static states when motion or WebGL is unavailable.
   ========================================================================== */

(function () {
  'use strict';

  const FN = (window.FN = window.FN || {});
  const motion = (FN.motion = FN.motion || {});
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  const SplitText = window.SplitText || null;

  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (gsap && SplitText) gsap.registerPlugin(SplitText);
  if (gsap) gsap.defaults({ duration: 0.6, ease: 'power3.out', overwrite: 'auto' });

  const reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const fineMq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

  motion.prefersReduced = function () {
    return !!(reduceMq && reduceMq.matches);
  };

  let routeCtx = null;
  let splits = [];
  let hasRendered = false;
  let booted = false;
  let pendingIntro = null;
  let currentRoute = 'home';
  let immersiveRequested = false;
  let cursorBound = false;
  let magneticBound = false;
  let spotlightBound = false;
  let readerProgressBound = false;
  let heroScrollTrigger = null;

  motion._immersive = null;

  function q(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  /* ------------------------------------------------------------------------
     Header scroll state + scroll progress hairline
     ------------------------------------------------------------------------ */

  motion.initScroll = function () {
    const header = document.getElementById('site-header');
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('scrolled', y > 8);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty('--fn-scroll', Math.max(0, Math.min(1, y / max)).toFixed(4));
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', update, { passive: true });
    update();
  };

  motion.updateScroll = function () {
    window.dispatchEvent(new Event('scroll'));
  };

  /* ------------------------------------------------------------------------
     Premium boot transition (short, never waits for WebGL, skippable by repeat visit)
     ------------------------------------------------------------------------ */

  motion.initBoot = function () {
    const boot = document.getElementById('fn-boot');
    if (!boot) {
      booted = true;
      document.body.classList.remove('is-loading');
      return;
    }

    const releaseIntro = function () {
      booted = true;
      document.body.classList.remove('is-booting');
      const run = pendingIntro;
      pendingIntro = null;
      if (typeof run === 'function') run();
    };

    let skip = false;
    try {
      skip = sessionStorage.getItem('fn-booted') === '1';
    } catch (err) {
      skip = false;
    }

    if (skip || motion.prefersReduced() || !gsap) {
      boot.remove();
      releaseIntro();
      return;
    }

    document.body.classList.add('is-booting');
    const pct = q('.fn-boot-pct', boot);
    const inner = q('.fn-boot-inner', boot);
    const bar = q('.fn-boot-bar', boot);
    let finished = false;

    const finish = function () {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem('fn-booted', '1');
      } catch (err) {
        /* storage unavailable */
      }
      boot.setAttribute('aria-hidden', 'true');
      boot.style.display = 'none';
      releaseIntro();
    };

    const counter = { value: 0 };
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'power2.out' },
      onComplete: finish
    });
    tl.to(counter, {
      value: 100,
      duration: 0.62,
      ease: 'power1.inOut',
      onUpdate: function () {
        const value = Math.round(counter.value);
        if (pct) pct.textContent = String(value).padStart(2, '0');
        if (bar) gsap.set(bar, { scaleX: counter.value / 100 });
      }
    });
    tl.to(inner, { y: -14, autoAlpha: 0, duration: 0.32, ease: 'power2.in' }, '+=0.05');
    tl.to(boot, { clipPath: 'inset(0 0 100% 0)', duration: 0.55, ease: 'power3.inOut' }, '<0.02');

    let started = false;
    const start = function () {
      if (started || finished) return;
      started = true;
      tl.play(0);
    };

    if (document.readyState === 'complete') {
      requestAnimationFrame(start);
    } else {
      window.addEventListener('load', start, { once: true });
      setTimeout(start, 700);
    }
    // Absolute safety net: never trap the page behind the veil.
    setTimeout(function () {
      if (!finished) {
        tl.progress(1);
        finish();
      }
    }, 1800);
  };

  /* ------------------------------------------------------------------------
     Cursor aura, magnetic buttons and delegated card spotlight
     ------------------------------------------------------------------------ */

  motion.initPointer = function () {
    if (!gsap || motion.prefersReduced() || !fineMq || !fineMq.matches) return;

    let cursor = document.getElementById('fn-cursor');
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.id = 'fn-cursor';
      cursor.className = 'fn-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursor);
    }
    document.documentElement.classList.add('has-fn-cursor');

    gsap.set(cursor, { xPercent: -50, yPercent: -50, x: -80, y: -80 });
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
    const interactiveSel =
      'a, button, [role="button"], .film-row, .wp-media, .hub-item, .pill-btn, .mode-tab, .chapter-btn, .legal-nav-link';
    const spotSel =
      '.spot, .film-row, .hub-item, .film-card, .download-card, .wp-card, .persona-card, .codex-card, .stack-row, .metric-card, .package-card, .support-card, .ask-banner, .audience-panel';

    if (!cursorBound) {
      cursorBound = true;
      window.addEventListener(
        'pointermove',
        function (event) {
          if (event.pointerType === 'touch') return;
          cursor.classList.add('is-visible');
          xTo(event.clientX);
          yTo(event.clientY);

          const spot = event.target.closest ? event.target.closest(spotSel) : null;
          if (spot) {
            const rect = spot.getBoundingClientRect();
            spot.style.setProperty('--mx', (event.clientX - rect.left).toFixed(1) + 'px');
            spot.style.setProperty('--my', (event.clientY - rect.top).toFixed(1) + 'px');
          }
        },
        { passive: true }
      );
      document.addEventListener('pointerover', function (event) {
        if (event.target.closest && event.target.closest(interactiveSel)) cursor.classList.add('is-active');
      });
      document.addEventListener('pointerout', function (event) {
        if (event.target.closest && event.target.closest(interactiveSel)) {
          const next = event.relatedTarget && event.relatedTarget.closest ? event.relatedTarget.closest(interactiveSel) : null;
          if (!next) cursor.classList.remove('is-active');
        }
      });
      window.addEventListener('pointerdown', function () {
        cursor.classList.add('is-down');
      });
      window.addEventListener('pointerup', function () {
        cursor.classList.remove('is-down');
      });
      document.addEventListener('mouseleave', function () {
        cursor.classList.remove('is-visible');
      });
      document.addEventListener('mouseenter', function () {
        cursor.classList.add('is-visible');
      });
    }

    if (!magneticBound) {
      magneticBound = true;
      const magnets = new WeakMap();
      const magnetFor = function (el) {
        let pair = magnets.get(el);
        if (!pair) {
          pair = {
            x: gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' }),
            y: gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' })
          };
          magnets.set(el, pair);
        }
        return pair;
      };
      document.addEventListener(
        'pointermove',
        function (event) {
          if (event.pointerType === 'touch' || motion.prefersReduced()) return;
          const btn = event.target.closest ? event.target.closest('.btn') : null;
          if (!btn || btn.disabled || btn.closest('.modal-lightbox')) return;
          const rect = btn.getBoundingClientRect();
          const pair = magnetFor(btn);
          pair.x((event.clientX - rect.left - rect.width / 2) * 0.16);
          pair.y((event.clientY - rect.top - rect.height / 2) * 0.22);
        },
        { passive: true }
      );
      document.addEventListener('pointerout', function (event) {
        const btn = event.target.closest ? event.target.closest('.btn') : null;
        if (!btn) return;
        if (event.relatedTarget && btn.contains(event.relatedTarget)) return;
        const pair = magnets.get(btn);
        if (pair) {
          pair.x(0);
          pair.y(0);
        }
      });
    }
  };

  /* ------------------------------------------------------------------------
     Lazy WebGL load
     ------------------------------------------------------------------------ */

  function supportsWebGL2() {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return false;
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      return true;
    } catch (err) {
      return false;
    }
  }

  function startImmersive() {
    if (immersiveRequested || motion.prefersReduced()) return;
    if (!window.FNImmersive || !window.FNImmersive.init) return;
    const canvas = document.getElementById('fn-webgl');
    if (!canvas) return;
    immersiveRequested = true;
    try {
      window.FNImmersive.init(canvas);
      window.FNImmersive.setRoute(currentRoute);
      motion._immersive = window.FNImmersive;
      bindHeroScroll(document.getElementById('app-stage') || document);
      if (heroScrollTrigger) heroScrollTrigger.vars.onUpdate(heroScrollTrigger);
    } catch (err) {
      document.body.classList.add('no-webgl');
    }
  }

  motion.initWebGL = function () {
    if (immersiveRequested || motion.prefersReduced()) return;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection && connection.saveData) return;
    if (!supportsWebGL2()) {
      document.body.classList.add('no-webgl');
      return;
    }

    const load = function () {
      if (window.FNImmersive) {
        startImmersive();
        return;
      }
      const existing = document.getElementById('fn-immersive-script');
      if (existing) return;
      const script = document.createElement('script');
      script.id = 'fn-immersive-script';
      script.src = new URL('js/immersive.bundle.min.js?v=4.1.9', document.baseURI).href;
      script.async = true;
      script.onload = startImmersive;
      script.onerror = function () {
        document.body.classList.add('no-webgl');
      };
      document.head.appendChild(script);
    };

    const schedule = function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 900 });
      else setTimeout(load, 180);
    };

    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
  };

  /* ------------------------------------------------------------------------
     Route-scoped animation context
     ------------------------------------------------------------------------ */

  function killRouteMotion() {
    pendingIntro = null;
    if (heroScrollTrigger) {
      heroScrollTrigger.kill();
      heroScrollTrigger = null;
    }
    if (routeCtx) {
      routeCtx.revert();
      routeCtx = null;
    }
    splits.forEach(function (split) {
      try {
        split.revert();
      } catch (err) {
        /* already reverted */
      }
    });
    splits = [];
  }

  motion.destroyHome = killRouteMotion;

  function setupReaderMotion() {
    const fill = document.querySelector('#read-progress > span');
    const bar = document.getElementById('read-progress');
    const prose = q('.article-prose');
    if (bar) bar.classList.add('is-active');
    if (fill && prose && ScrollTrigger) {
      ScrollTrigger.create({
        trigger: prose,
        start: 'top 22%',
        end: 'bottom 82%',
        onUpdate: function (self) {
          gsap.set(fill, { scaleX: self.progress });
        }
      });
    }
    if (prose && ScrollTrigger && !motion.prefersReduced()) {
      ScrollTrigger.batch('.article-section', {
        start: 'top 88%',
        once: true,
        onEnter: function (batch) {
          gsap.fromTo(
            batch,
            { y: 26, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out', overwrite: true, clearProps: 'transform' }
          );
        }
      });
    }
  }

  function bindHeroScroll(stage) {
    if (heroScrollTrigger || !ScrollTrigger || !motion._immersive || motion.prefersReduced()) return;
    const hero = q('.hero', stage || document);
    if (!hero) return;
    heroScrollTrigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: function (self) {
        if (motion._immersive) motion._immersive.setScroll(self.progress);
        document.body.classList.toggle('scene-dim', self.progress > 0.42);
      }
    });
  }

  function setupSharedMotion(stage) {
    if (!ScrollTrigger || motion.prefersReduced()) return;

    const artImg = q('.codex-art img', stage);
    if (artImg) {
      const wrap = artImg.closest('.codex-art') || artImg;
      gsap.fromTo(
        artImg,
        { yPercent: -4, scale: 1.07 },
        {
          yPercent: 4,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    }

    const heroCover = q('.hero-cover', stage);
    if (heroCover) {
      gsap.fromTo(
        heroCover,
        { y: 0 },
        {
          y: -30,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: q('.hero', stage), start: 'top top', end: 'bottom top', scrub: true }
        }
      );
    }

    bindHeroScroll(stage);

    const panels = qa('.capture-panel, .support-card, .partner-form-panel', stage);
    panels.forEach(function (panel) {
      gsap.fromTo(
        panel,
        { backgroundPosition: '50% 0%' },
        {
          backgroundPosition: '50% 100%',
          ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    });
  }

  function playTitleReveal(stage) {
    const title = q('.page-title, .reader-title, .legal-title', stage);
    if (!title) return;
    gsap.fromTo(
      title,
      { y: 26, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out', clearProps: 'transform' }
    );
    gsap.fromTo(
      qa('.page-head .page-kicker, .reader-topline, .legal-head .kicker, .page-head .page-desc, .page-head .page-head-actions, .page-head .page-head-badges, .page-head .page-head-aside', stage),
      { y: 14, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.07, delay: 0.08, ease: 'power3.out', clearProps: 'transform' }
    );
  }

  motion.onRouteChange = function (route, isHome) {
    if (!gsap) return;
    currentRoute = route;
    document.body.dataset.route = isHome ? 'home' : route;
    if (motion._immersive) motion._immersive.setRoute(route);

    const stage = document.getElementById('app-stage');
    if (!stage) return;
    const view = q('.view-enter', stage);
    const isFirst = !hasRendered;
    hasRendered = true;
    const bar = document.getElementById('read-progress');
    if (bar && route !== 'episode') bar.classList.remove('is-active');
    document.body.classList.remove('scene-dim');
    if (motion._immersive && isHome) motion._immersive.setScroll(0);

    if (motion.prefersReduced()) {
      if (ScrollTrigger) ScrollTrigger.refresh();
      return;
    }

    let heroIntro = null;
    let introStarted = false;

    routeCtx = gsap.context(function () {
      // Page-change transition for subsequent navigations
      if (!isFirst && view) {
        gsap.fromTo(
          view,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.62, ease: 'power3.out', clearProps: 'transform' }
        );
      }

      if (isHome) {
        const heroTitle = q('.hero-title', stage);
        const heroTop = q('.hero-top', stage);
        const heroLead = q('.hero-lead', stage);
        const heroActions = q('.hero-actions', stage);
        const heroStats = q('.hero-stats', stage);
        const heroFeature = q('.hero-feature', stage);
        const heroFoot = q('.hero-foot', stage);
        const introStagger = heroTitle ? (SplitText ? null : heroTitle) : null;
        void introStagger;

        if (heroTitle && SplitText) {
          const split = SplitText.create(heroTitle, {
            type: 'words,lines',
            linesClass: 'split-line',
            wordsClass: 'split-word',
            mask: 'lines',
            autoSplit: true,
            onSplit: function (self) {
              gsap.set(self.words, { yPercent: 118 });
              if (introStarted) {
                gsap.to(self.words, {
                  yPercent: 0,
                  duration: 0.85,
                  stagger: 0.028,
                  ease: 'power4.out',
                  overwrite: true
                });
              }
            }
          });
          splits.push(split);
          heroIntro = {
            words: function () {
              return split.words;
            }
          };
        }

        if (isFirst) {
          gsap.set([heroTitle, heroLead, heroActions, heroStats, heroFeature, heroFoot].filter(Boolean), {
            autoAlpha: 0,
            y: 22
          });
          gsap.set(heroTop, { autoAlpha: 0, y: 10 });
          if (!heroTitle || !SplitText) gsap.set(heroTitle, { autoAlpha: 1 });
          else gsap.set(heroTitle, { autoAlpha: 1 });
        }

        const playHero = function () {
          introStarted = true;
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          tl.to(heroTop, { autoAlpha: 1, y: 0, duration: 0.55 }, 0);
          if (heroTitle) tl.to(heroTitle, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0);
          if (heroIntro && heroIntro.words) {
            tl.to(
              heroIntro.words(),
              { yPercent: 0, duration: 0.95, stagger: 0.03, ease: 'power4.out', overwrite: true },
              0.04
            );
          }
          tl.to(heroLead, { autoAlpha: 1, y: 0, duration: 0.65 }, 0.32)
            .to(heroActions, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.42)
            .to(heroStats, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.52)
            .to(heroFeature, { autoAlpha: 1, y: 0, duration: 0.85 }, 0.28)
            .to(heroFoot, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.66);
        };

        if (isFirst && !booted) pendingIntro = playHero;
        else playHero();
      } else {
        if (isFirst && !booted) pendingIntro = function () { playTitleReveal(stage); };
        else playTitleReveal(stage);
      }

      setupSharedMotion(stage);
      if (route === 'episode' && !isFirst) setupReaderMotion();
      if (route === 'episode' && isFirst) {
        // reader scroll progress is created once the intro is visible too
        setupReaderMotion();
      }
    }, stage);

    requestAnimationFrame(function () {
      if (ScrollTrigger) ScrollTrigger.refresh();
      // Keep new views at the top even after ScrollTrigger recalculates offsets.
      window.scrollTo(0, 0);
    });
  };

  // Exposed for the initial route/animation hooks.
  motion.onBootRelease = function () {
    booted = true;
  };

  /* ------------------------------------------------------------------------
     Global listeners
     ------------------------------------------------------------------------ */

  window.addEventListener('load', function () {
    if (ScrollTrigger) ScrollTrigger.refresh();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (ScrollTrigger) ScrollTrigger.refresh();
    });
  }

  if (reduceMq) {
    const onChange = function () {
      if (reduceMq.matches) {
        killRouteMotion();
        document.documentElement.classList.remove('has-fn-cursor');
        const cursor = document.getElementById('fn-cursor');
        if (cursor) cursor.remove();
      }
    };
    if (reduceMq.addEventListener) reduceMq.addEventListener('change', onChange);
    else if (reduceMq.addListener) reduceMq.addListener(onChange);
  }
})();
