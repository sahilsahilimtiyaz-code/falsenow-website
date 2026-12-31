/**
 * ============================================================================
 * FalseNow (@FalseNow) — Main Router, YouTube Facade & Real Form Delivery
 * Zero fake activity. Zero bloated libraries. Pure GPU-accelerated motion.
 * ============================================================================
 */

(function () {
  const D = () => window.FALSENOW_DATA;
  const stage = () => document.getElementById('app-stage');

  let episodeFilter = 'All';
  let episodeSearch = '';
  let codexFilter = 'All';
  let codexSearch = '';
  let toastTimer = null;
  let revealObserver = null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function thumbHigh(id) {
    return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  }

  function thumbFallback(id) {
    return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 3600);
  }

  // --------------------------------------------------------------------------
  // Real Email Delivery to sahilsahilimtiyaz@gmail.com (Web3Forms / FormSubmit)
  // --------------------------------------------------------------------------
  async function sendToOwnerEmail(formEl, payload) {
    const cfg = D().config;

    // If user configured a free Web3Forms access key, use Web3Forms (zero activation/CORS issues)
    if (cfg.web3formsAccessKey) {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: cfg.web3formsAccessKey,
          subject: payload._subject || 'New @FalseNow Website Submission',
          from_name: '@FalseNow Website',
          ...payload
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.message || `HTTP ${res.status}`);
      }
      return { status: 'sent', data: json };
    }

    // FormSubmit.co via FormData (avoids CORS preflight OPTIONS block)
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? '')));
    fd.append('_template', 'table');
    fd.append('_honey', '');
    fd.append('source_page', window.location.hash || '#home');

    const res = await fetch(cfg.formSubmitEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fd
    });

    const data = await res.json().catch(() => ({}));
    const msg = String(data.message || '');

    if (msg.toLowerCase().includes('activat')) {
      return { status: 'activation_needed', message: msg };
    }
    if (!res.ok || data.success === 'false' || data.success === false) {
      throw new Error(msg || `HTTP ${res.status}`);
    }
    return { status: 'sent', data };
  }

  function submitNativeFormFallback(formEl, subject) {
    // Standard browser HTML POST bypasses JS fetch CORS/adblocker restrictions
    let subjInput = formEl.querySelector('input[name="_subject"]');
    if (!subjInput) {
      subjInput = document.createElement('input');
      subjInput.type = 'hidden';
      subjInput.name = '_subject';
      formEl.appendChild(subjInput);
    }
    subjInput.value = subject;

    let nextInput = formEl.querySelector('input[name="_next"]');
    if (!nextInput) {
      nextInput = document.createElement('input');
      nextInput.type = 'hidden';
      nextInput.name = '_next';
      formEl.appendChild(nextInput);
    }
    nextInput.value = window.location.href;
    formEl.target = '_blank';
    HTMLFormElement.prototype.submit.call(formEl);
  }

  // --------------------------------------------------------------------------
  // SaaS Motion Engine: Scroll Reveals, Cursor Spotlights & Progress Bar
  // --------------------------------------------------------------------------
  function initReveals(root) {
    if (revealObserver) revealObserver.disconnect();
    const items = root.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('revealed'));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => revealObserver.observe(el));
  }

  function bindSpotlights(root) {
    root.querySelectorAll('.glass-panel').forEach((panel) => {
      panel.addEventListener('pointermove', (e) => {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        panel.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  function initScrollEffects() {
    const header = document.getElementById('site-header');
    const bar = document.getElementById('scroll-progress');
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || 0;
      if (header) header.classList.toggle('scrolled', y > 20);
      if (bar) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, y / max));
        bar.style.transform = `scaleX(${pct})`;
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  // --------------------------------------------------------------------------
  // YouTube Facade Player (Loads iframe ONLY on click)
  // --------------------------------------------------------------------------
  function renderFacadeMarkup(ep) {
    return `
      <div class="yt-facade" data-yt-id="${esc(ep.id)}" data-yt-title="${esc(ep.title)}" role="button" tabindex="0" aria-label="Play ${esc(ep.title)}">
        <img
          src="${thumbHigh(ep.id)}"
          alt="${esc(ep.title)}"
          onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${thumbFallback(ep.id)}';}"
        />
        <div class="yt-facade-overlay">
          <span class="yt-play-btn" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
          </span>
        </div>
        <span class="yt-duration">${esc(ep.duration)}</span>
      </div>
    `;
  }

  function mountYouTubeIframe(facadeEl, startSeconds = 0) {
    if (!facadeEl) return;
    const id = facadeEl.dataset.ytId;
    const title = facadeEl.dataset.ytTitle || 'FalseNow Episode';
    const startParam = startSeconds > 0 ? `&start=${Math.floor(startSeconds)}` : '';
    facadeEl.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1${startParam}"
        title="${esc(title)}"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    `;
    facadeEl.removeAttribute('role');
    facadeEl.style.cursor = 'default';
  }

  function bindFacades(root) {
    root.querySelectorAll('.yt-facade').forEach((el) => {
      const trigger = () => {
        if (!el.querySelector('iframe')) mountYouTubeIframe(el, 0);
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // Real Email Capture & Dossier Delivery Block
  // --------------------------------------------------------------------------
  function renderCaptureSection() {
    const dossierUrl = D().config.dossierDownloadUrl;
    return `
      <section class="section-block">
        <div class="container">
          <div class="glass-panel capture-shell" data-reveal>
            <div>
              <span class="meta-label amber">Transmissions Dispatch · Free PDF</span>
              <h2 class="section-title">Get the Classified Lore &amp; Physics Dossier</h2>
              <p class="section-desc">
                Enter your email to get premiere alerts every 6 days when Octavian and Vera release a new episode—and unlock the Season 1 PDF Dossier immediately.
              </p>
            </div>
            <div>
              <form action="${esc(D().config.formSubmitHtmlAction)}" method="POST" class="capture-form js-newsletter-form">
                <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                <input type="email" name="email" required placeholder="you@domain.com" class="input-dark" aria-label="Email address" />
                <button type="submit" class="btn btn-amber btn-lg btn-shimmer">Send &amp; Unlock PDF</button>
              </form>
              <div class="js-dossier-unlocked" style="display:none;margin-top:1rem;">
                <a href="${esc(dossierUrl)}" download="FalseNow-Classified-Lore-Dossier.pdf" class="btn btn-frost btn-sm">
                  Download Classified Dossier (.pdf) ↓
                </a>
              </div>
              <p style="font-size:0.8rem;color:var(--ink-muted);margin:0.75rem 0 0;">
                Delivered directly via @FalseNow. Zero spam.
              </p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindForms(root) {
    const contactEmail = D().config.contactEmail;

    root.querySelectorAll('.js-newsletter-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const email = emailInput ? emailInput.value.trim() : '';
        if (!email) return;

        const originalLabel = submitBtn.textContent;
        const subject = `New @FalseNow Dossier Subscriber: ${email}`;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const result = await sendToOwnerEmail(form, {
            _subject: subject,
            form_type: 'Dossier & Premiere Dispatch Signup',
            subscriber_email: email,
            email
          });
          form.reset();
          const unlockBox = form.parentElement.querySelector('.js-dossier-unlocked');
          if (unlockBox) unlockBox.style.display = 'block';
          if (result.status === 'activation_needed') {
            showToast(`Check ${contactEmail} and click "Activate Form" in FormSubmit's email once!`);
          } else {
            showToast('Subscribed! Your free PDF Dossier download is unlocked below.');
          }
        } catch (err) {
          // If AJAX fetch was blocked (CORS/adblocker/extension), use native browser form POST
          submitNativeFormFallback(form, subject);
          const unlockBox = form.parentElement.querySelector('.js-dossier-unlocked');
          if (unlockBox) unlockBox.style.display = 'block';
          showToast('Submitting via secure form tab & unlocking your PDF...');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });

    root.querySelectorAll('.js-inquiry-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const fd = new FormData(form);
        const subject = `New @FalseNow Inquiry from ${fd.get('company') || fd.get('name') || fd.get('email')}`;
        const payload = {
          _subject: subject,
          form_type: fd.get('package') ? 'Sponsor / Partnership Inquiry' : 'Studio Contact Message'
        };
        fd.forEach((v, k) => {
          if (k !== '_honey') payload[k] = String(v);
        });

        const originalLabel = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const result = await sendToOwnerEmail(form, payload);
          form.reset();
          if (result.status === 'activation_needed') {
            showToast(`Check ${contactEmail} and click "Activate Form" in FormSubmit's email once!`);
          } else {
            showToast(`Sent directly to ${contactEmail}. Expect a reply within 48 hours.`);
          }
        } catch (err) {
          submitNativeFormFallback(form, subject);
          showToast(`Opening secure form submission to ${contactEmail}...`);
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // Borderless Cinema Episode Item
  // --------------------------------------------------------------------------
  function filmItemHTML(ep, idx = 0) {
    return `
      <article class="film-item" data-reveal style="--stagger:${idx % 4};">
        <a href="#episode/${esc(ep.id)}" class="film-thumb" aria-label="Watch ${esc(ep.title)}">
          <img
            src="${thumbHigh(ep.id)}"
            alt="${esc(ep.title)}"
            loading="lazy"
            onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${thumbFallback(ep.id)}';}"
          />
          <span class="yt-duration">${esc(ep.duration)}</span>
        </a>
        <div>
          <div class="film-meta-row">
            <span>${esc(ep.code)} · ${esc(ep.category)}</span>
            <span class="mono">${esc(ep.viewsLabel)}</span>
          </div>
          <h3 class="film-title">
            <a href="#episode/${esc(ep.id)}">${esc(ep.title)}</a>
          </h3>
          <p class="film-excerpt">${esc(ep.excerpt)}</p>
        </div>
      </article>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 1: HOME
  // --------------------------------------------------------------------------
  function renderHome() {
    const data = D();
    const featured = data.episodes.find((e) => e.featured) || data.episodes[0];
    const recentFour = data.episodes.slice(0, 4);
    const chars = data.codex.filter((c) => c.type === 'Character');
    const rel = data.releaseSchedule;

    window.FALSENOW_SEO.update({
      title: `${data.config.brandName} (${data.config.handle}) — Official Sci-Fi & Theoretical Physics Studio`,
      description:
        'Official studio hub of @FalseNow. Watch cinematic sci-fi dialogues between Octavian and Vera, read long-form physics dossiers, and download free 4K OLED wallpapers.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <!-- HERO -->
        <section class="hero-section">
          <div class="hero-backdrop" aria-hidden="true">
            <img src="assets/hero-horizon.jpg" alt="" />
          </div>
          <div class="container">
            <div class="hero-grid">
              <div>
                <div class="hero-kicker hero-stagger" style="--d:0;">
                  <span class="pulse-dot" aria-hidden="true"></span>
                  <span>${esc(data.config.handle)} · Sci-Fi &amp; Theoretical Physics</span>
                </div>
                <h1 class="hero-title hero-stagger" style="--d:1;">What if everything you assume about reality is an <em>illusion</em>?</h1>
                <p class="hero-lead hero-stagger" style="--d:2;">
                  Cinematic dialogues between Octavian and Vera unpacking Einstein’s Block Universe, 4D geometry, deep time, and consciousness—grounded in real physics.
                </p>
                <div class="hero-ctas hero-stagger" style="--d:3;">
                  <a
                    href="https://www.youtube.com/watch?v=${esc(featured.id)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-amber btn-lg btn-shimmer"
                  >
                    Watch on YouTube (${esc(data.config.handle)})
                  </a>
                  <a href="#episode/${esc(featured.id)}" class="btn btn-glass btn-lg">
                    Read Research Dossier
                  </a>
                </div>
                <div class="hero-stats hero-stagger" style="--d:4;">
                  <div>
                    <div class="stat-value">${esc(data.channelStats.totalViews)}</div>
                    <div class="stat-label">Channel views</div>
                  </div>
                  <div>
                    <div class="stat-value">${esc(data.channelStats.subscribers)}</div>
                    <div class="stat-label">Subscribers</div>
                  </div>
                  <div>
                    <div class="stat-value">${esc(data.channelStats.cadence)}</div>
                    <div class="stat-label">Release cadence</div>
                  </div>
                </div>
              </div>

              <div class="facade-frame hero-stagger" style="--d:2;">
                ${renderFacadeMarkup(featured)}
                <div class="facade-caption">
                  <div>
                    <span class="meta-label frost">${esc(featured.code)} · Latest Episode · ${esc(featured.viewsLabel)}</span>
                    <h2>${esc(featured.title)}</h2>
                  </div>
                  <a href="#episode/${esc(featured.id)}" class="text-link">Dossier →</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- RELEASE CADENCE & PREMIERE ALERT STRIP -->
        <section class="upcoming-strip" aria-label="Release Schedule">
          <div class="container upcoming-inner">
            <div class="upcoming-copy">
              <span class="meta-label frost">${esc(rel.cadenceLabel)}</span>
              <span class="upcoming-title-line">${esc(rel.headline)}</span>
              <span class="upcoming-sub">${esc(rel.tease)}</span>
            </div>
            <div class="upcoming-right">
              <button id="home-notify-btn" type="button" class="btn btn-frost btn-sm">
                Notify Me on Drop
              </button>
            </div>
          </div>
        </section>

        <!-- RECENT EPISODES -->
        <section class="section-block">
          <div class="container">
            <div class="section-head" data-reveal>
              <div>
                <span class="meta-label">Filmography</span>
                <h2 class="section-title">Latest episodes &amp; dossiers</h2>
                <p class="section-desc">Each episode pairs a YouTube cinema dialogue with a companion scientific research essay.</p>
              </div>
              <a href="#episodes" class="text-link">Browse all ${data.episodes.length} episodes →</a>
            </div>
            <div class="grid-4">
              ${recentFour.map((ep, i) => filmItemHTML(ep, i)).join('')}
            </div>
          </div>
        </section>

        <!-- CODEX SPOTLIGHT WITH OFFICIAL HORIZON BANNER -->
        <section class="section-block">
          <div class="container">
            <div class="section-head" data-reveal>
              <div>
                <span class="meta-label">Universe Codex</span>
                <h2 class="section-title">Two voices across spacetime</h2>
                <p class="section-desc">Explore character profiles for Octavian and Vera alongside peer-reviewed physics concepts.</p>
              </div>
              <a href="#codex" class="text-link">Open full codex →</a>
            </div>

            <div class="banner-showcase" data-reveal>
              <img src="assets/falsenow-banner.png" alt="FalseNow official Cosmic Icebound Horizon artwork featuring Octavian and Vera" />
            </div>

            <div class="grid-2">
              ${chars
                .map(
                  (c, idx) => `
                <article class="glass-panel" data-reveal style="padding:2rem;--stagger:${idx};">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.75rem;">
                    <span class="meta-label amber">${esc(c.subtitle)}</span>
                    <span class="mono" style="font-size:0.76rem;color:var(--ink-muted);">Debut · ${esc(c.firstAppearance)}</span>
                  </div>
                  <h3 style="font-size:1.5rem;font-weight:700;margin-bottom:0.75rem;">${esc(c.name)}</h3>
                  <p style="color:var(--ink-silver);font-size:0.96rem;line-height:1.7;margin:0 0 1.35rem;">${esc(c.summary)}</p>
                  <a href="#codex" class="text-link">Explore codex entry →</a>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        ${renderCaptureSection()}

        <!-- STUDIO RESOURCES STRIP -->
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="grid-3">
              <article class="glass-panel" data-reveal style="padding:1.85rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;--stagger:0;">
                <div>
                  <span class="meta-label amber">The Vault · Free</span>
                  <h3 style="font-size:1.25rem;font-weight:600;margin:0.45rem 0 0.6rem;">Free 4K OLED Wallpapers &amp; PDF</h3>
                  <p style="color:var(--ink-silver);font-size:0.92rem;line-height:1.65;margin:0;">Download crisp 4K desktop and mobile OLED wallpapers plus the Season 1 Lore Dossier free.</p>
                </div>
                <a href="#vault" class="text-link">Download Free in Vault →</a>
              </article>

              <article class="glass-panel" data-reveal style="padding:1.85rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;--stagger:1;">
                <div>
                  <span class="meta-label frost">Studio Stack</span>
                  <h3 style="font-size:1.25rem;font-weight:600;margin:0.45rem 0 0.6rem;">Reading list &amp; production tools</h3>
                  <p style="color:var(--ink-silver);font-size:0.92rem;line-height:1.65;margin:0;">The physics books, microphones, and post-production software behind @FalseNow.</p>
                </div>
                <a href="#stack" class="text-link">Explore Studio Stack →</a>
              </article>

              <article class="glass-panel" data-reveal style="padding:1.85rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;--stagger:2;">
                <div>
                  <span class="meta-label amber">Partnerships</span>
                  <h3 style="font-size:1.25rem;font-weight:600;margin:0.45rem 0 0.6rem;">Sponsor @FalseNow</h3>
                  <p style="color:var(--ink-silver);font-size:0.92rem;line-height:1.65;margin:0;">Reach 421K+ STEM, AI, and sci-fi viewers through bespoke YouTube integrations.</p>
                </div>
                <a href="#partners" class="text-link">View Media Kit →</a>
              </article>
            </div>
          </div>
        </section>
      </div>
    `;

    const notifyBtn = document.getElementById('home-notify-btn');
    if (notifyBtn) {
      notifyBtn.addEventListener('click', () => {
        document.getElementById('notify-modal').classList.add('open');
      });
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 2: EPISODE LIBRARY
  // --------------------------------------------------------------------------
  function renderEpisodes() {
    const data = D();
    const cats = ['All', 'Cosmology', 'Ancient Worlds', '4D Geometry', 'Lore'];

    const filtered = data.episodes.filter((ep) => {
      const catOk =
        episodeFilter === 'All' ||
        ep.category === episodeFilter ||
        (episodeFilter === 'Cosmology' && ep.category === 'Deep Time & Aliens');
      const q = episodeSearch.trim().toLowerCase();
      const searchOk =
        !q ||
        ep.title.toLowerCase().includes(q) ||
        ep.excerpt.toLowerCase().includes(q) ||
        ep.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    window.FALSENOW_SEO.update({
      title: `Episodes & Research Dossiers — ${data.config.handle}`,
      description: 'Browse all @FalseNow sci-fi and theoretical physics episodes with companion research essays.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="meta-label frost">Season One</span>
                <h1 class="section-title">Episodes &amp; Research Dossiers</h1>
                <p class="section-desc">Filter by physics theme or open any film to watch and read the companion breakdown.</p>
              </div>
            </div>

            <div class="toolbar">
              <div class="pill-group" role="tablist" aria-label="Episode categories">
                ${cats
                  .map(
                    (c) => `
                  <button type="button" class="pill-btn ${episodeFilter === c ? 'active' : ''}" data-ep-cat="${esc(c)}">${esc(c)}</button>
                `
                  )
                  .join('')}
              </div>
              <input
                id="ep-search-input"
                type="search"
                class="input-dark"
                style="width:100%;max-width:290px;"
                placeholder="Search episodes or physics..."
                value="${esc(episodeSearch)}"
                aria-label="Search episodes"
              />
            </div>

            ${
              filtered.length
                ? `<div class="grid-4">${filtered.map((ep, i) => filmItemHTML(ep, i)).join('')}</div>`
                : `<div class="glass-panel" style="padding:3.5rem 1.5rem;text-align:center;">
                    <p style="color:var(--ink-silver);margin:0 0 1.25rem;">No episodes matched "${esc(episodeSearch)}".</p>
                    <button id="clear-ep-filter" type="button" class="btn btn-amber btn-shimmer">Show All Episodes</button>
                  </div>`
            }
          </div>
        </section>
      </div>
    `;

    stage().querySelectorAll('[data-ep-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        episodeFilter = btn.dataset.epCat;
        renderEpisodes();
        initReveals(stage());
      });
    });

    const sInput = document.getElementById('ep-search-input');
    if (sInput) {
      sInput.addEventListener('input', (e) => {
        episodeSearch = e.target.value;
        renderEpisodes();
        initReveals(stage());
        const nextInput = document.getElementById('ep-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(episodeSearch.length, episodeSearch.length);
        }
      });
    }

    const clr = document.getElementById('clear-ep-filter');
    if (clr) {
      clr.addEventListener('click', () => {
        episodeFilter = 'All';
        episodeSearch = '';
        renderEpisodes();
        initReveals(stage());
      });
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 3: EPISODE READER (AdSense slot renders ONLY when enabled: true)
  // --------------------------------------------------------------------------
  function renderEpisodeReader(id) {
    const data = D();
    const idx = data.episodes.findIndex((e) => e.id === id);
    const ep = idx !== -1 ? data.episodes[idx] : data.episodes[0];
    const prevEp = data.episodes[idx + 1] || null;
    const nextEp = data.episodes[idx - 1] || null;

    window.FALSENOW_SEO.update({
      title: `${ep.title} — ${ep.code} Research Dossier | ${data.config.handle}`,
      description: ep.article.lead,
      image: thumbHigh(ep.id),
      episode: ep
    });

    const sections = ep.article.sections || [];
    const adSlotHTML = data.config.adsense.enabled
      ? `
      <aside class="adsense-article-slot" aria-label="Advertisement">
        <span class="adsense-label">Advertisement</span>
        <ins class="adsbygoogle" style="display:block;text-align:center;" data-ad-layout="in-article" data-ad-format="fluid" data-ad-client="${esc(data.config.adsense.clientId)}" data-ad-slot="${esc(data.config.adsense.articleSlotId)}"></ins>
      </aside>
    `
      : '';

    const renderedSections = sections
      .map((sec, sIdx) => {
        const html = `
          <h2>${esc(sec.h2)}</h2>
          ${sec.h3 ? `<h3>${esc(sec.h3)}</h3>` : ''}
          ${sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
        `;
        return sIdx === 0 && sections.length > 1 ? html + adSlotHTML : html;
      })
      .join('');

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block">
          <div class="container">
            <div style="margin-bottom:1.75rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">
              <a href="#episodes" class="text-link">← All episodes</a>
              <span class="mono" style="font-size:0.78rem;color:var(--ink-muted);">${esc(ep.code)} · ${esc(ep.dateLabel)} · ${esc(ep.article.readingTime)}</span>
            </div>

            <div class="reader-layout">
              <div>
                <div id="reader-facade-host" style="margin-bottom:2rem;">
                  ${renderFacadeMarkup(ep)}
                </div>

                <span class="meta-label frost">${esc(ep.category)} · ${esc(ep.viewsLabel)}</span>
                <h1 class="reader-title">${esc(ep.title)}</h1>

                <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:2.25rem;">
                  ${ep.characters
                    .map((ch) => `<a href="#codex" class="pill-btn" style="padding:0.35rem 0.85rem;font-size:0.78rem;">Character: ${esc(ch)}</a>`)
                    .join('')}
                </div>

                <article class="article-prose">
                  <p class="article-lead">${esc(ep.article.lead)}</p>

                  <div class="article-callout">
                    <strong>${esc(ep.article.calloutTitle)}</strong>
                    <p>${esc(ep.article.calloutBody)}</p>
                  </div>

                  ${renderedSections}
                </article>

                <div style="margin-top:3rem;padding-top:2rem;border-top:1px solid var(--border-subtle);display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;">
                  ${prevEp ? `<a href="#episode/${esc(prevEp.id)}" class="btn btn-glass">← Previous (${esc(prevEp.code)})</a>` : '<span></span>'}
                  ${nextEp ? `<a href="#episode/${esc(nextEp.id)}" class="btn btn-glass">Next (${esc(nextEp.code)}) →</a>` : '<span></span>'}
                </div>
              </div>

              <aside style="display:flex;flex-direction:column;gap:1.25rem;">
                <div class="glass-panel" style="padding:1.5rem;">
                  <span class="meta-label amber">Episode Chapters</span>
                  <h2 style="font-size:1.1rem;font-weight:600;margin:0.35rem 0 1rem;">Jump to timestamp</h2>
                  <div class="chapter-list">
                    ${ep.chapters
                      .map(
                        (ch) => `
                      <button type="button" class="chapter-btn" data-seek-sec="${ch.seconds}">
                        <span class="chapter-time">${esc(ch.time)}</span>
                        <span>${esc(ch.label)}</span>
                      </button>
                    `
                      )
                      .join('')}
                  </div>
                </div>

                <div class="glass-panel" style="padding:1.5rem;">
                  <span class="meta-label frost">Watch on YouTube</span>
                  <h3 style="font-size:1.08rem;font-weight:600;margin:0.35rem 0 0.55rem;">Join the discussion</h3>
                  <p style="font-size:0.88rem;line-height:1.6;color:var(--ink-silver);margin:0 0 1.15rem;">
                    Watch the full episode on YouTube and share your thoughts in the comments.
                  </p>
                  <a
                    href="https://www.youtube.com/watch?v=${esc(ep.id)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-amber btn-shimmer"
                    style="width:100%;"
                  >
                    Open on YouTube (${esc(data.config.handle)})
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>
        ${renderCaptureSection()}
      </div>
    `;

    stage()
      .querySelectorAll('[data-seek-sec]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const sec = Number(btn.dataset.seekSec || 0);
          const facade = document.querySelector('#reader-facade-host .yt-facade');
          if (facade) {
            mountYouTubeIframe(facade, sec);
            showToast(`Jumping player to ${btn.querySelector('.chapter-time').textContent}`);
          }
        });
      });
  }

  // --------------------------------------------------------------------------
  // VIEW 4: UNIVERSE CODEX
  // --------------------------------------------------------------------------
  function renderCodex() {
    const data = D();
    const types = ['All', 'Character', 'Physics Concept', 'Timeline'];
    const items = data.codex.filter((item) => {
      const tOk = codexFilter === 'All' || item.type === codexFilter;
      const q = codexSearch.trim().toLowerCase();
      const sOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return tOk && sOk;
    });

    window.FALSENOW_SEO.update({
      title: `Universe Codex — Octavian, Vera & Physics Lore | ${data.config.handle}`,
      description: 'Searchable database of @FalseNow characters (Octavian, Vera), theoretical physics principles, and Season One canon timelines.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="meta-label frost">Canon &amp; Science</span>
                <h1 class="section-title">Universe Codex</h1>
                <p class="section-desc">Characters Octavian and Vera, peer-reviewed physics concepts, and Season One chronology.</p>
              </div>
            </div>

            <div class="banner-showcase" data-reveal>
              <img src="assets/falsenow-banner.png" alt="FalseNow official Cosmic Icebound Horizon banner" />
            </div>

            <div class="toolbar">
              <div class="pill-group">
                ${types
                  .map(
                    (t) => `
                  <button type="button" class="pill-btn ${codexFilter === t ? 'active' : ''}" data-codex-type="${esc(t)}">${esc(t)}</button>
                `
                  )
                  .join('')}
              </div>
              <input
                id="codex-search-input"
                type="search"
                class="input-dark"
                style="width:100%;max-width:290px;"
                placeholder="Search Octavian, Vera, Silurian..."
                value="${esc(codexSearch)}"
                aria-label="Search codex"
              />
            </div>

            <div class="grid-3">
              ${items
                .map(
                  (c, idx) => `
                <article class="glass-panel" data-reveal style="padding:1.65rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.15rem;--stagger:${idx % 3};">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.55rem;">
                      <span class="meta-label ${c.type === 'Character' ? 'amber' : 'frost'}">${esc(c.type)}</span>
                      <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">${esc(c.firstAppearance)}</span>
                    </div>
                    <h2 style="font-size:1.3rem;font-weight:700;line-height:1.3;margin-bottom:0.3rem;">${esc(c.name)}</h2>
                    <p style="font-size:0.84rem;color:var(--frost);margin:0 0 0.85rem;">${esc(c.subtitle)}</p>
                    <p style="font-size:0.93rem;line-height:1.65;color:var(--ink-silver);margin:0;">${esc(c.summary)}</p>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                    ${c.tags
                      .map((t) => `<span style="font-size:0.75rem;padding:0.22rem 0.65rem;border:1px solid var(--border-subtle);border-radius:999px;color:var(--ink-silver);">${esc(t)}</span>`)
                      .join('')}
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    stage().querySelectorAll('[data-codex-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        codexFilter = btn.dataset.codexType;
        renderCodex();
        initReveals(stage());
        bindSpotlights(stage());
      });
    });

    const cInput = document.getElementById('codex-search-input');
    if (cInput) {
      cInput.addEventListener('input', (e) => {
        codexSearch = e.target.value;
        renderCodex();
        initReveals(stage());
        bindSpotlights(stage());
        const next = document.getElementById('codex-search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(codexSearch.length, codexSearch.length);
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 5: THE VAULT (100% Free Real Downloads — Zero Fake Checkouts)
  // --------------------------------------------------------------------------
  function renderVault() {
    const data = D();
    const { freeDownloads, supportNote } = data.vault;

    window.FALSENOW_SEO.update({
      title: `The Vault — Free 4K OLED Wallpapers & PDF Dossier | ${data.config.handle}`,
      description: 'Download free 4K OLED FalseNow desktop and mobile wallpapers plus the Classified Season 1 Lore & Physics Dossier PDF.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="meta-label amber">Free Studio Releases</span>
                <h1 class="section-title">The FalseNow Vault</h1>
                <p class="section-desc">Completely free 4K OLED wallpapers and the Season One Lore &amp; Physics Dossier PDF—no paywalls or fake gates.</p>
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:3.25rem;">
              ${freeDownloads
                .map(
                  (item, idx) => `
                <article class="vault-card glass-panel" data-reveal style="padding:1.5rem;--stagger:${idx};">
                  <div class="vault-media">
                    <img src="${esc(item.image)}" alt="${esc(item.title)}" />
                  </div>
                  <div class="vault-header-row">
                    <h2 class="vault-title">${esc(item.title)}</h2>
                    <span class="vault-price">FREE</span>
                  </div>
                  <p class="meta-label">${esc(item.format)}</p>
                  <p class="vault-desc">${esc(item.description)}</p>
                  <div style="display:flex;flex-direction:column;gap:0.75rem;padding-top:0.25rem;">
                    <a href="${esc(item.downloadUrl)}" download="${esc(item.downloadFilename)}" class="btn btn-amber btn-shimmer" style="width:100%;">
                      ${esc(item.ctaLabel)}
                    </a>
                    ${
                      item.individualFiles.length
                        ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0.5rem;">
                            ${item.individualFiles
                              .map(
                                (f) => `
                              <a href="${esc(f.url)}" download class="btn btn-glass btn-sm" style="justify-content:space-between;">
                                <span>${esc(f.label)}</span>
                                <span>↓</span>
                              </a>
                            `
                              )
                              .join('')}
                          </div>`
                        : ''
                    }
                  </div>
                </article>
              `
                )
                .join('')}
            </div>

            <div class="glass-panel tier-card featured" data-reveal>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1.5rem;">
                <div style="max-width:56ch;">
                  <span class="meta-label frost">Enjoying the pack?</span>
                  <h2 style="font-size:1.45rem;font-weight:700;line-height:1.25;margin:0.35rem 0 0.5rem;">${esc(supportNote.title)}</h2>
                  <p style="color:var(--ink-silver);font-size:0.95rem;line-height:1.65;margin:0;">${esc(supportNote.description)}</p>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
                  <a href="${esc(data.config.youtubeSubscribeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-shimmer">
                    ${esc(supportNote.subscribeLabel)}
                  </a>
                  <a href="#partners" class="btn btn-glass">
                    ${esc(supportNote.partnerLabel)}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
        ${renderCaptureSection()}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 6: STUDIO STACK (Real Tools & Reading List)
  // --------------------------------------------------------------------------
  function renderStack() {
    const data = D();

    window.FALSENOW_SEO.update({
      title: `Studio Stack — Reading List & Production Tools | ${data.config.handle}`,
      description: 'The theoretical physics books, microphones, and post-production software behind @FalseNow.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="meta-label frost">References &amp; Tools</span>
                <h1 class="section-title">Studio Stack</h1>
                <p class="section-desc">Peer-reviewed reading, books, and production tools behind @FalseNow episodes.</p>
              </div>
            </div>

            <div class="grid-3">
              ${data.studioStack
                .map(
                  (item, idx) => `
                <article class="glass-panel" data-reveal style="padding:1.65rem;display:flex;flex-direction:column;justify-content:space-between;gap:1.25rem;--stagger:${idx % 3};">
                  <div>
                    <span class="meta-label frost">${esc(item.category)}</span>
                    <h2 style="font-size:1.18rem;font-weight:600;line-height:1.35;margin:0.45rem 0 0.65rem;">${esc(item.name)}</h2>
                    <p style="font-size:0.92rem;line-height:1.62;color:var(--ink-silver);margin:0;">${esc(item.why)}</p>
                  </div>
                  <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass" style="width:100%;">
                    ${esc(item.cta)} ↗
                  </a>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 7: PARTNERS / SPONSOR MEDIA KIT (Zero Ads)
  // --------------------------------------------------------------------------
  function renderPartners() {
    const data = D();
    const p = data.partners;

    window.FALSENOW_SEO.update({
      title: `Partners & Sponsor Media Kit — ${data.config.handle}`,
      description: 'Partner with @FalseNow to reach 421K+ high-retention STEM, AI, and hard sci-fi viewers.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="meta-label amber">Media Kit</span>
                <h1 class="section-title">Partner with @FalseNow</h1>
                <p class="section-desc">Sponsor high-retention theoretical physics &amp; AI cinema dialogues built for curious minds.</p>
              </div>
              <a href="#sponsor-inquiry" class="btn btn-amber btn-lg btn-shimmer">Request Rate Card</a>
            </div>

            <div class="grid-4" style="margin-bottom:2.25rem;">
              ${p.metrics
                .map(
                  (m, idx) => `
                <div class="glass-panel" data-reveal style="padding:1.4rem;--stagger:${idx};">
                  <div class="stat-value" style="font-size:1.55rem;">${esc(m.value)}</div>
                  <div class="stat-label" style="margin-top:0.35rem;">${esc(m.label)}</div>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="glass-panel" data-reveal style="padding:1.85rem;margin-bottom:2.25rem;">
              <span class="meta-label frost">Audience Profile</span>
              <h2 style="font-size:1.3rem;font-weight:600;margin:0.4rem 0 0.9rem;">Who watches @FalseNow</h2>
              <ul class="tier-list">
                ${p.audienceProfile.map((line) => `<li>${esc(line)}</li>`).join('')}
              </ul>
            </div>

            <div class="grid-3" style="margin-bottom:2.5rem;">
              ${p.packages
                .map(
                  (pkg, idx) => `
                <article class="glass-panel tier-card ${pkg.featured ? 'featured' : ''}" data-reveal style="--stagger:${idx};">
                  <div>
                    <span class="meta-label ${pkg.featured ? 'amber' : 'frost'}">${esc(pkg.tier)}</span>
                    <h3 style="font-size:1.3rem;font-weight:700;margin:0.45rem 0 0.45rem;">${esc(pkg.name)}</h3>
                    <p style="font-size:0.9rem;line-height:1.6;color:var(--ink-silver);margin:0 0 1.25rem;">${esc(pkg.summary)}</p>
                    <ul class="tier-list">
                      ${pkg.deliverables.map((d) => `<li>${esc(d)}</li>`).join('')}
                    </ul>
                  </div>
                  <a href="#sponsor-inquiry" class="btn ${pkg.featured ? 'btn-amber btn-shimmer' : 'btn-glass'}" style="width:100%;">
                    Inquire About ${esc(pkg.name)}
                  </a>
                </article>
              `
                )
                .join('')}
            </div>

            <div id="sponsor-inquiry" class="glass-panel" data-reveal style="padding:clamp(1.75rem,3.5vw,2.75rem);">
              <span class="meta-label amber">Direct Booking</span>
              <h2 style="font-size:1.55rem;font-weight:700;margin:0.4rem 0 0.55rem;">Sponsorship inquiry</h2>
              <p style="color:var(--ink-silver);font-size:0.94rem;margin:0 0 1.5rem;">
                Submissions go straight to <a href="mailto:${esc(data.config.contactEmail)}" style="color:var(--frost);text-decoration:underline;">${esc(data.config.contactEmail)}</a>.
              </p>
              <form action="${esc(data.config.formSubmitHtmlAction)}" method="POST" class="js-inquiry-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;">
                <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                <input name="company" type="text" required placeholder="Company or brand name" class="input-dark" aria-label="Company Name" />
                <input name="email" type="email" required placeholder="Work email" class="input-dark" aria-label="Work Email" />
                <select name="package" class="input-dark" aria-label="Sponsorship Tier">
                  <option value="Mid-Roll Integration">Mid-Roll Episode Integration</option>
                  <option value="Dedicated Episode Partner">Dedicated Episode Partner</option>
                  <option value="Site & Dispatch Feature">Site &amp; Dispatch Feature</option>
                </select>
                <textarea name="message" rows="3" required placeholder="Target launch dates, product link, and campaign objectives..." class="input-dark" style="grid-column:1/-1;" aria-label="Campaign details"></textarea>
                <div style="grid-column:1/-1;">
                  <button type="submit" class="btn btn-amber btn-lg btn-shimmer">Send Sponsorship Inquiry</button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 8: POLICY, ABOUT & CONTACT SUITE
  // --------------------------------------------------------------------------
  function renderPolicyPage(key) {
    const data = D();
    const policies = data.policies;
    const isContact = key === 'contact';
    const doc = isContact
      ? {
          title: 'Contact @FalseNow',
          paragraphs: [
            `For sponsorships, licensing, press, or viewer questions, reach the studio directly at ${data.config.contactEmail} or submit the form below.`
          ]
        }
      : policies[key] || policies.about;

    window.FALSENOW_SEO.update({
      title: `${doc.title} — ${data.config.handle}`,
      description: doc.paragraphs[0]
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container" style="max-width:780px;">
            <span class="meta-label frost">Effective ${esc(policies.effectiveDate)}</span>
            <h1 class="section-title" style="margin-bottom:1.75rem;">${esc(doc.title)}</h1>

            <div class="glass-panel" style="padding:clamp(1.75rem,3.5vw,2.5rem);">
              ${doc.paragraphs.map((p) => `<p style="color:var(--ink-silver);font-size:1.02rem;line-height:1.8;margin:0 0 1.25rem;">${esc(p)}</p>`).join('')}

              ${
                isContact
                  ? `
                <form action="${esc(data.config.formSubmitHtmlAction)}" method="POST" class="js-inquiry-form" style="display:flex;flex-direction:column;gap:0.9rem;margin-top:1.75rem;">
                  <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                  <input name="name" type="text" required placeholder="Your name" class="input-dark" aria-label="Your Name" />
                  <input name="email" type="email" required placeholder="Your email" class="input-dark" aria-label="Your Email" />
                  <textarea name="message" rows="4" required placeholder="Your message for @FalseNow..." class="input-dark" aria-label="Your Message"></textarea>
                  <button type="submit" class="btn btn-amber btn-lg btn-shimmer" style="align-self:flex-start;">Send Message</button>
                </form>
              `
                  : ''
              }
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // ROUTER & MODALS
  // --------------------------------------------------------------------------
  function updateActiveNav(routeBase) {
    document.querySelectorAll('[data-route]').forEach((el) => {
      el.classList.toggle('active', el.dataset.route === routeBase);
    });
  }

  function router() {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    const [route, param] = raw.split('/');

    if (route === 'episodes') {
      updateActiveNav('episodes');
      renderEpisodes();
    } else if (route === 'episode' && param) {
      updateActiveNav('episodes');
      renderEpisodeReader(param);
    } else if (route === 'codex') {
      updateActiveNav('codex');
      renderCodex();
    } else if (route === 'vault') {
      updateActiveNav('vault');
      renderVault();
    } else if (route === 'stack') {
      updateActiveNav('stack');
      renderStack();
    } else if (route === 'partners') {
      updateActiveNav('partners');
      renderPartners();
    } else if (['about', 'contact', 'privacy', 'terms', 'cookies'].includes(route)) {
      updateActiveNav('');
      renderPolicyPage(route);
    } else {
      updateActiveNav('home');
      renderHome();
    }

    bindFacades(stage());
    bindForms(stage());
    bindSpotlights(stage());
    initReveals(stage());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function initGlobalShell() {
    const data = D();
    document.getElementById('footer-disclosure').textContent = data.policies.aiAndAffiliateDisclosure;
    document.getElementById('header-yt-subscribe').href = data.config.youtubeSubscribeUrl;

    const modal = document.getElementById('notify-modal');
    const closeBtn = document.getElementById('close-notify-btn');
    const notifyForm = document.getElementById('notify-form');

    closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') modal.classList.remove('open');
    });

    notifyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = notifyForm.querySelector('input[type="email"]').value.trim();
      const btn = notifyForm.querySelector('button[type="submit"]');
      if (!email) return;

      const orig = btn.textContent;
      const subject = `New @FalseNow Premiere Alert Subscriber: ${email}`;
      btn.disabled = true;
      btn.textContent = 'Sending...';
      try {
        const result = await sendToOwnerEmail(notifyForm, {
          _subject: subject,
          form_type: 'Premiere Drop Alert',
          subscriber_email: email,
          email
        });
        modal.classList.remove('open');
        notifyForm.reset();
        if (result.status === 'activation_needed') {
          showToast(`Check ${data.config.contactEmail} and click "Activate Form" in FormSubmit's email once!`);
        } else {
          showToast(`Premiere alert registered for ${email}.`);
        }
      } catch (err) {
        submitNativeFormFallback(notifyForm, subject);
        modal.classList.remove('open');
        showToast(`Opening secure form submission to ${data.config.contactEmail}...`);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });
  }

  window.addEventListener('hashchange', router);
  document.addEventListener('DOMContentLoaded', () => {
    initGlobalShell();
    initScrollEffects();
    router();
  });
})();
