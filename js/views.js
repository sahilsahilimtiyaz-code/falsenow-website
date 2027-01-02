/* ==========================================================================
   FalseNow Observatory — Views
   ========================================================================== */

(function () {
  'use strict';

  const FN = window.FN;
  const views = (FN.views = FN.views || {});
  const esc = FN.esc;
  const icon = FN.icon;

  const state = (FN.state = FN.state || {
    episodeFilter: 'All',
    episodeSearch: '',
    codexFilter: 'All',
    codexSearch: '',
    vaultTab: 'all',
    partnerMode: 'sponsor',
    partnerPackage: 'Mid-Roll Episode Integration'
  });

  const stage = () => document.getElementById('app-stage');

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function kicker(num, label) {
    return '<div class="kicker"><span class="k-num">' + esc(num) + '</span><span>' + label + '</span></div>';
  }

  function pageHead(opts) {
    return (
      '<section class="page-head' + (opts.className ? ' ' + opts.className : '') + '">' +
      '<div class="container page-head-inner">' +
      '<div class="page-head-copy">' +
      (opts.kicker ? '<div class="kicker page-kicker">' + opts.kicker + '</div>' : '') +
      '<h1 class="page-title">' + opts.title + '</h1>' +
      (opts.desc ? '<p class="page-desc">' + esc(opts.desc) + '</p>' : '') +
      (opts.actions || '') +
      '</div>' +
      (opts.aside ? '<div class="page-head-aside">' + opts.aside + '</div>' : '') +
      '</div>' +
      '</section>'
    );
  }

  function pageStat(value, label) {
    return '<div class="page-head-stat"><strong class="page-stat-value">' + esc(value) +
      '</strong><span class="page-stat-label">' + esc(label) + '</span></div>';
  }

  function tagRow(tags, cls) {
    return (tags || [])
      .map(function (t) { return '<span class="tag' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>'; })
      .join('');
  }

  /* ------------------------------------------------------------------------
     Shared dispatch / capture block
     ------------------------------------------------------------------------ */

  let captureUid = 0;

  function captureSection() {
    captureUid += 1;
    const data = FN.D();
    const uid = 'dispatch-' + captureUid;
    const dossierUrl = data.config.dossierDownloadUrl;
    return (
      '<section class="section capture-block" aria-labelledby="' + uid + '-title">' +
      '<div class="container">' +
      '<div class="capture-panel" data-reveal>' +
      '<div class="capture-copy">' +
      kicker('Free PDF', 'Dossier &amp; dispatch') +
      '<h2 class="capture-title" id="' + uid + '-title">Get the Classified Lore &amp; Physics Dossier</h2>' +
      '<p>Enter your email to get premiere alerts every 6 days when Octavian and Vera release a new episode—and unlock the Season 1 PDF Dossier immediately.</p>' +
      '<ul class="capture-perks">' +
      '<li>' + icon('check', 14) + '<span>Premiere alerts every 6 days</span></li>' +
      '<li>' + icon('check', 14) + '<span>Free Season 1 PDF</span></li>' +
      '<li>' + icon('check', 14) + '<span>Zero spam</span></li>' +
      '</ul>' +
      '</div>' +
      '<div class="capture-form-card">' +
      '<div class="capture-form-head"><strong>Join the dispatch</strong><span class="mono-label">Free PDF</span></div>' +
      '<form class="js-newsletter-form join-form" novalidate>' +
      '<input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<label class="join-label" for="' + uid + '-email">Email address <span class="req">*</span></label>' +
      '<div class="join-row">' +
      '<input id="' + uid + '-email" class="join-input" type="email" name="email" autocomplete="email" required placeholder="you@domain.com" aria-describedby="' + uid + '-err" />' +
      '<button type="submit" class="btn btn-gold">Send &amp; unlock PDF ' + icon('arrowRight', 15) + '</button>' +
      '</div>' +
      '<p id="' + uid + '-err" class="field-error" role="alert"></p>' +
      '</form>' +
      '<div class="dossier-unlocked js-dossier-unlocked">' +
      '<a href="' + esc(dossierUrl) + '" download="FalseNow-Classified-Lore-Dossier.pdf" class="btn btn-frost btn-lg btn-block">Download the dossier (.pdf) ' + icon('download', 16) + '</a>' +
      '</div>' +
      '<div class="form-compose-host"></div>' +
      '<p class="capture-note">Delivered directly via @FalseNow. Zero spam.</p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
     Home
     ------------------------------------------------------------------------ */

  function filmRowHTML(ep, idx) {
    return (
      '<a class="film-row" href="#episode/' + esc(ep.id) + '" data-reveal style="--stagger:' + idx + '">' +
      '<span class="film-row-index">' + pad2(idx + 1) + '</span>' +
      '<span class="film-row-thumb">' +
      FN.thumbImg(ep) +
      '<span class="film-row-dur">' + esc(ep.duration) + '</span>' +
      '</span>' +
      '<span class="film-row-body">' +
      '<span class="film-row-meta"><span>' + esc(ep.code) + ' · ' + esc(ep.category) + '</span><span>' + esc(ep.viewsLabel) + '</span></span>' +
      '<span class="film-row-title">' + esc(ep.title) + '</span>' +
      '<span class="film-row-excerpt">' + esc(ep.excerpt) + '</span>' +
      '</span>' +
      '<span class="film-row-arrow" aria-hidden="true">' + icon('arrowUpRight', 17) + '</span>' +
      '</a>'
    );
  }

  function personaCardHTML(c, idx) {
    return (
      '<article class="persona-card" data-reveal style="--stagger:' + idx + '">' +
      '<figure class="persona-visual persona-' + esc(c.id) + '">' +
      '<img src="assets/falsenow-banner.png" alt="' + esc(c.name) + ' — ' + esc(c.subtitle) + '" loading="lazy" />' +
      '</figure>' +
      '<div class="persona-body">' +
      '<span class="persona-label">Character · Debut ' + esc(c.firstAppearance) + '</span>' +
      '<div class="persona-title-row"><h3 class="persona-name">' + esc(c.name) + '</h3><p class="persona-role">' + esc(c.subtitle) + '</p></div>' +
      '<p class="persona-summary">' + esc(c.summary) + '</p>' +
      '<div class="persona-foot">' +
      '<div class="persona-tags">' + tagRow(c.tags) + '</div>' +
      '<a href="#codex" class="link-arrow">Read the profile ' + icon('arrowRight', 14) + '</a>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function codexBanner() {
    return (
      '<figure class="codex-art" data-reveal>' +
      '<img src="assets/falsenow-banner.png" alt="FalseNow official Cosmic Icebound Horizon artwork featuring Octavian and Vera" />' +
      '<figcaption class="codex-caption"><span>Cosmic Icebound Horizon · Official key art</span><span>Octavian &amp; Vera · Season 01</span></figcaption>' +
      '</figure>'
    );
  }

  views.renderHome = function () {
    const data = FN.D();
    const featured = data.episodes.find(function (e) { return e.featured; }) || data.episodes[0];
    const recentFour = data.episodes.slice(0, 4);
    const chars = data.codex.filter(function (c) { return c.type === 'Character'; });
    const rel = data.releaseSchedule;
    const cs = data.channelStats;
    const phoneCount = data.vault.wallpapers.phones.length;
    const desktopCount = data.vault.wallpapers.desktop.length;

    window.FALSENOW_SEO.update({
      title: data.config.brandName + ' (' + data.config.handle + ') — Official Sci-Fi & Theoretical Physics Studio',
      description:
        'Official studio hub of @FalseNow. Watch cinematic sci-fi dialogues between Octavian and Vera, read long-form physics dossiers, and download free 4K OLED wallpapers.'
    });

    const cadenceHTML = esc(cs.cadence).replace('6 Days', '<em>6 Days</em>');

    const heroStats = [
      [cs.totalViews, 'Channel views'],
      [cs.subscribers, 'Subscribers'],
      [cs.cadence, 'Release cadence']
    ]
      .map(function (s) {
        return '<div class="hero-stat"><div class="hero-stat-value">' + esc(s[0]) + '</div><div class="hero-stat-label">' + esc(s[1]) + '</div></div>';
      })
      .join('');

    stage().innerHTML =
      '<div class="view-enter home-view">' +
      /* HERO */
      '<section class="hero" aria-labelledby="hero-title">' +
      '<div class="container">' +
      '<div class="hero-top">' +
      '<span class="hero-eyebrow"><i class="hero-signal" aria-hidden="true"></i>FalseNow · Sci-fi &amp; theoretical physics</span>' +
      '<span class="hero-season">Season 01 / 2026</span>' +
      '</div>' +
      '<div class="hero-grid">' +
      '<div class="hero-copy">' +
      '<h1 class="hero-title" id="hero-title">What if everything you assume about reality is an <em>illusion?</em></h1>' +
      '<p class="hero-lead">Cinematic dialogues between Octavian and Vera unpacking Einstein’s Block Universe, 4D geometry, deep time, and consciousness—grounded in real physics.</p>' +
      '<div class="hero-actions">' +
      '<a href="https://www.youtube.com/watch?v=' + esc(featured.id) + '" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-lg">Watch the latest episode ' + icon('play', 13) + '</a>' +
      '<a href="#episode/' + esc(featured.id) + '" class="btn btn-ghost btn-lg">Read the research dossier ' + icon('arrowRight', 15) + '</a>' +
      '</div>' +
      '<div class="hero-stats">' + heroStats + '</div>' +
      '</div>' +
      '<div class="hero-feature">' +
      '<div class="hero-instrument" aria-hidden="true"><span class="hero-instrument-id">OBJ. 01</span><span class="hero-instrument-rule"></span><span>4D projection · Block universe</span></div>' +
      '<div class="hero-cover">' + FN.facadeMarkup(featured, { eager: true }) + '</div>' +
      '<div class="hero-cover-meta"><span>Latest episode · ' + esc(featured.code) + ' · ' + esc(featured.category) + '</span><span>' + esc(featured.viewsLabel) + '</span></div>' +
      '<h2 class="hero-cover-title"><a href="#episode/' + esc(featured.id) + '">' + esc(featured.title) + '</a></h2>' +
      '</div>' +
      '</div>' +
      '<div class="hero-foot">' +
      '<button type="button" class="hero-scroll" id="hero-scroll-btn"><span class="hero-scroll-line" aria-hidden="true"></span><span>Scroll to explore</span></button>' +
      '<span class="hero-coord" aria-hidden="true">RA 04h 12m / DEC −08° 24′ / EPOCH 2026</span>' +
      '</div>' +
      '</div>' +
      '</section>' +

      /* CADENCE */
      '<section class="cadence" aria-label="Release Schedule">' +
      '<div class="container cadence-inner">' +
      '<div class="cadence-lead"><span class="mono-label gold">' + esc(rel.cadenceLabel) + '</span><div class="cadence-big">' + cadenceHTML + '</div></div>' +
      '<div class="cadence-copy"><span class="cadence-headline">' + esc(rel.headline) + '</span><span class="cadence-sub">' + esc(rel.tease) + '</span></div>' +
      '<button id="home-notify-btn" type="button" class="btn btn-ghost btn-lg cadence-cta">' + icon('mail', 16) + ' Notify Me on Drop</button>' +
      '</div>' +
      '</section>' +

      /* FILMOGRAPHY */
      '<section class="section film-section" aria-labelledby="home-films-title">' +
      '<div class="container film-split">' +
      '<div class="film-intro">' +
      '<div data-reveal>' + kicker('01', 'Filmography') + '</div>' +
      '<h2 class="sec-title" id="home-films-title" data-reveal style="--stagger:1">Latest episodes <em>&amp; dossiers</em></h2>' +
      '<p class="sec-desc" data-reveal style="--stagger:2">Each episode pairs a YouTube cinema dialogue with a companion scientific research essay.</p>' +
      '<a href="#episodes" class="link-arrow sec-link" data-reveal style="--stagger:3">Browse all ' + data.episodes.length + ' episodes ' + icon('arrowRight', 15) + '</a>' +
      '<div class="film-intro-meta" data-reveal style="--stagger:4"><span class="tag gold">Season 01</span><span class="tag">Every 6 days</span><span class="tag">' + data.episodes.length + ' Films</span></div>' +
      '</div>' +
      '<div class="film-list">' + recentFour.map(filmRowHTML).join('') + '</div>' +
      '</div>' +
      '</section>' +

      /* CODEX SHOWCASE */
      '<section class="section codex-showcase" aria-labelledby="home-codex-title">' +
      '<div class="container">' +
      '<div class="section-head">' +
      '<div class="sec-head-row">' +
      '<div>' +
      '<div data-reveal>' + kicker('02', 'Universe Codex') + '</div>' +
      '<h2 class="sec-title" id="home-codex-title" data-reveal style="--stagger:1">Two voices <em>across spacetime</em></h2>' +
      '<p class="sec-desc" data-reveal style="--stagger:2">Explore character profiles for Octavian and Vera alongside peer-reviewed physics concepts.</p>' +
      '</div>' +
      '<a href="#codex" class="link-arrow sec-link" data-reveal style="--stagger:2">Open full codex ' + icon('arrowRight', 15) + '</a>' +
      '</div>' +
      '</div>' +
      codexBanner() +
      '<div class="codex-duo">' + chars.map(personaCardHTML).join('') + '</div>' +
      '</div>' +
      '</section>' +

      /* CAPTURE */
      captureSection() +

      /* STUDIO INDEX */
      '<section class="section home-hub" aria-labelledby="home-hub-title">' +
      '<div class="container">' +
      '<div class="section-head">' +
      '<div data-reveal>' + kicker('03', 'Studio index') + '</div>' +
      '<div class="sec-head-row"><h2 class="sec-title" id="home-hub-title" data-reveal style="--stagger:1">More from <em>FalseNow</em></h2>' +
      '<a href="#vault" class="link-arrow sec-link" data-reveal style="--stagger:2">Open the vault ' + icon('arrowRight', 15) + '</a></div>' +
      '</div>' +
      '<div class="hub-grid">' +
      '<a href="#vault" class="hub-item" data-reveal>' +
      '<span class="hub-index">01</span>' +
      '<h3 class="hub-title">' + (phoneCount + desktopCount) + ' wallpapers <em>&amp; lore PDF</em></h3>' +
      '<p class="hub-copy">Browse ' + phoneCount + ' phone and ' + desktopCount + ' desktop Octavian &amp; Vera wallpapers plus the Season 1 Lore &amp; Physics Dossier PDF—zero paywalls.</p>' +
      '<span class="hub-link">Browse the vault ' + icon('arrowRight', 14) + '</span>' +
      '</a>' +
      '<a href="#partners" class="hub-item" data-reveal style="--stagger:1">' +
      '<span class="hub-index">02</span>' +
      '<h3 class="hub-title">Sponsor or <em>ask anything</em></h3>' +
      '<p class="hub-copy">Pitch a brand integration to ' + esc(cs.totalViews) + ' STEM viewers or ask the Octavian &amp; Vera creator anything directly by email.</p>' +
      '<span class="hub-link">Open partners ' + icon('arrowRight', 14) + '</span>' +
      '</a>' +
      '<a href="#stack" class="hub-item" data-reveal style="--stagger:2">' +
      '<span class="hub-index">03</span>' +
      '<h3 class="hub-title">Reading list <em>&amp; studio tools</em></h3>' +
      '<p class="hub-copy">The theoretical physics literature, microphones and post-production tools behind @FalseNow.</p>' +
      '<span class="hub-link">Explore Studio Stack ' + icon('arrowRight', 14) + '</span>' +
      '</a>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '</div>';

    const notifyBtn = document.getElementById('home-notify-btn');
    if (notifyBtn) {
      notifyBtn.addEventListener('click', function () {
        const modal = document.getElementById('notify-modal');
        const compose = document.getElementById('notify-compose-fallback');
        if (compose) compose.innerHTML = '';
        FN.openDialog(modal, notifyBtn);
      });
    }

    const heroScroll = document.getElementById('hero-scroll-btn');
    if (heroScroll) {
      heroScroll.addEventListener('click', function () {
        const target = document.getElementById('home-films-title');
        if (!target) return;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    }
  };

  /* ------------------------------------------------------------------------
     Episodes library
     ------------------------------------------------------------------------ */

  function filterEpisodes() {
    const data = FN.D();
    const q = state.episodeSearch.trim().toLowerCase();
    return data.episodes.filter(function (ep) {
      const catOk = state.episodeFilter === 'All' || ep.category === state.episodeFilter;
      const searchOk =
        !q ||
        ep.title.toLowerCase().indexOf(q) !== -1 ||
        ep.excerpt.toLowerCase().indexOf(q) !== -1 ||
        ep.category.toLowerCase().indexOf(q) !== -1 ||
        ep.code.toLowerCase().indexOf(q) !== -1;
      return catOk && searchOk;
    });
  }

  function filmCardHTML(ep, idx) {
    return (
      '<article class="film-card spot" data-reveal style="--stagger:' + (idx % 3) + '">' +
      '<a class="film-card-media" href="#episode/' + esc(ep.id) + '" aria-label="Watch ' + esc(ep.title) + '">' +
      FN.thumbImg(ep, { className: 'film-card-img' }) +
      '<span class="film-card-shade" aria-hidden="true"></span>' +
      '<span class="film-card-kind mono-label gold">' + esc(ep.code) + ' · ' + esc(ep.category) + '</span>' +
      '<span class="film-card-duration">' + esc(ep.duration) + '</span>' +
      '<span class="film-card-play" aria-hidden="true">' + icon('play', 22) + '</span>' +
      '</a>' +
      '<div class="film-card-body">' +
      '<div class="film-card-meta"><span>' + icon('calendar', 12) + ' ' + esc(ep.dateLabel) + '</span><span>' + esc(ep.viewsLabel) + '</span></div>' +
      '<h2 class="film-card-title"><a href="#episode/' + esc(ep.id) + '">' + esc(ep.title) + '</a></h2>' +
      '<p class="film-card-excerpt">' + esc(ep.excerpt) + '</p>' +
      '<div class="film-card-foot">' +
      '<a href="#episode/' + esc(ep.id) + '" class="link-arrow">Watch film &amp; read dossier ' + icon('arrowRight', 14) + '</a>' +
      '<span class="film-card-cat">' + esc(ep.category) + '</span>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function renderEpisodeGrid() {
    const grid = document.getElementById('ep-grid');
    const count = document.getElementById('ep-count');
    if (!grid) return;
    const all = FN.D().episodes;
    const list = filterEpisodes();

    if (count) {
      const queryNote = state.episodeSearch.trim() ? ' for “' + esc(state.episodeSearch.trim()) + '”' : '';
      count.innerHTML = '<span class="mono-label">' + list.length + ' of ' + all.length + ' dossiers' + queryNote + '</span>' +
        '<span class="count-rule" aria-hidden="true"></span>';
    }

    if (!list.length) {
      grid.className = 'film-grid film-grid-empty';
      grid.innerHTML =
        '<div class="empty-state">' +
        '<span class="mono-label gold">No signal</span>' +
        '<h2>No episodes matched “' + esc(state.episodeSearch.trim()) + '”.</h2>' +
        '<p>Try a different physics theme or clear the search.</p>' +
        '<button type="button" id="clear-ep-filter" class="btn btn-gold">Show All Episodes ' + icon('arrowRight', 15) + '</button>' +
        '</div>';
    } else {
      grid.className = 'film-grid';
      grid.innerHTML = list.map(filmCardHTML).join('');
    }

    FN.initReveals(grid);
    FN.bindSpotlights(grid);
    const clearBtn = document.getElementById('clear-ep-filter');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.episodeFilter = 'All';
        state.episodeSearch = '';
        const input = document.getElementById('ep-search-input');
        if (input) input.value = '';
        FN.qa('[data-ep-cat]', stage()).forEach(function (b) {
          const active = b.dataset.epCat === 'All';
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderEpisodeGrid();
      });
    }
  }

  views.renderEpisodes = function () {
    const data = FN.D();
    const cats = ['All', 'Cosmology', 'Ancient Worlds', '4D Geometry', 'Lore'];

    window.FALSENOW_SEO.update({
      title: 'Episodes & Research Dossiers — ' + data.config.handle,
      description: 'Browse all @FalseNow sci-fi and theoretical physics episodes with companion research essays.'
    });

    stage().innerHTML =
      '<div class="view-enter">' +
      pageHead({
        kicker: '<span class="k-num">01</span><span>Episode archive · ' + data.episodes.length + ' films</span>',
        title: 'Episodes &amp; <em>Research Dossiers</em>',
        desc: 'Filter by physics theme or open any film to watch and read the companion breakdown.',
        aside: pageStat(pad2(data.episodes.length), 'Films with full research dossiers')
      }) +
      '<section class="page-body library-section">' +
      '<div class="container">' +
      '<div class="library-toolbar">' +
      '<div class="pill-group" role="tablist" aria-label="Episode categories">' +
      cats
        .map(function (c) {
          const active = state.episodeFilter === c;
          return '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" class="pill-btn' + (active ? ' active' : '') + '" data-ep-cat="' + esc(c) + '">' + esc(c) + '</button>';
        })
        .join('') +
      '</div>' +
      '<div class="toolbar-right">' +
      '<label class="search-wrap"><span class="sr-only">Search episodes</span>' + icon('search', 16) +
      '<input id="ep-search-input" class="search-input" type="search" placeholder="Search episodes or physics..." value="' + esc(state.episodeSearch) + '" autocomplete="off" /></label>' +
      '<button id="sync-yt-btn" type="button" class="btn btn-ghost btn-sm sync-btn">' + icon('spark', 13) + ' Sync YouTube</button>' +
      '</div>' +
      '</div>' +
      '<div id="ep-count" class="library-count" aria-live="polite"></div>' +
      '<div id="ep-grid" class="film-grid"></div>' +
      '</div>' +
      '</section>' +
      '</div>';

    renderEpisodeGrid();

    FN.qa('[data-ep-cat]', stage()).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.episodeFilter = btn.dataset.epCat || 'All';
        FN.qa('[data-ep-cat]', stage()).forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderEpisodeGrid();
      });
    });

    const search = document.getElementById('ep-search-input');
    if (search) {
      search.addEventListener('input', function () {
        state.episodeSearch = search.value;
        renderEpisodeGrid();
      });
    }

    const syncBtn = document.getElementById('sync-yt-btn');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        refreshYouTube(syncBtn);
        setTimeout(renderEpisodeGrid, 1400);
      });
    }
  };

  async function refreshYouTube(btn) {
    if (!btn || btn.disabled) return;
    const original = btn.innerHTML;
    const originalLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Checking feed…';

    let ok = false;
    let detail = '';
    try {
      const cfg = FN.D().config;
      const url =
        cfg.youtubeRemoteEndpoint +
        '?channelId=' + encodeURIComponent(cfg.youtubeChannelId) +
        '&refresh=1&ts=' + Date.now();
      const res = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.videos) && json.videos.length) {
        let updated = 0;
        json.videos.forEach(function (v) {
          const ep = FN.D().episodes.find(function (item) { return item.id === v.id; });
          if (!ep) return;
          if (v.duration && /^\d+:\d{2}$/.test(v.duration) && ep.duration !== v.duration) {
            ep.duration = v.duration;
            updated += 1;
          }
          if (v.views && typeof v.views === 'number') {
            const label = v.views >= 1000 ? Math.round(v.views / 1000) + 'K+ views' : v.views + ' views';
            if (ep.viewsLabel !== label) {
              ep.viewsLabel = label;
              updated += 1;
            }
          }
        });
        if (json.channelStats) {
          const cs = json.channelStats;
          if (cs.totalViews) FN.D().channelStats.totalViews = cs.totalViews;
          if (cs.subscribers) FN.D().channelStats.subscribers = cs.subscribers;
        }
        ok = true;
        detail = json.videos.length + ' videos checked' + (updated ? ', ' + updated + ' details refreshed.' : '.');
      }
    } catch (err) {
      ok = false;
    }

    btn.disabled = false;
    btn.innerHTML = original;
    if (btn.textContent === 'Checking feed…') btn.innerHTML = original;
    if (ok) {
      FN.toast('YouTube feed synced — ' + detail);
      if (window.location.hash.indexOf('#episodes') === 0) {
        const grid = document.getElementById('ep-grid');
        if (grid) renderEpisodeGrid();
      }
    } else {
      FN.toast('Live YouTube feed is unavailable right now. Showing the ' + FN.D().episodes.length + ' curated episodes.');
    }
    return ok;
  }
  views.refreshYouTube = refreshYouTube;

  /* ------------------------------------------------------------------------
     Episode reader
     ------------------------------------------------------------------------ */

  function articleHTML(ep) {
    const sections = ep.article.sections || [];
    return sections
      .map(function (sec) {
        return (
          '<section class="article-section">' +
          '<h2>' + esc(sec.h2) + '</h2>' +
          (sec.h3 ? '<h3>' + esc(sec.h3) + '</h3>' : '') +
          sec.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          '</section>'
        );
      })
      .join('');
  }

  views.renderEpisodeReader = function (id) {
    const data = FN.D();
    let idx = data.episodes.findIndex(function (e) { return e.id === id; });
    if (idx === -1) idx = 0;
    const ep = data.episodes[idx];
    const prevEp = data.episodes[idx + 1] || null;
    const nextEp = data.episodes[idx - 1] || null;

    window.FALSENOW_SEO.update({
      title: ep.title + ' — ' + ep.code + ' Research Dossier | ' + data.config.handle,
      description: ep.article.lead,
      image: FN.thumbHigh(ep.id),
      episode: ep
    });

    const pager =
      '<nav class="reader-pager" aria-label="More episodes">' +
      (prevEp
        ? '<a class="pager-card" href="#episode/' + esc(prevEp.id) + '"><span class="mono-label">' + icon('arrowLeft', 13) + ' Previous · ' + esc(prevEp.code) + '</span><strong>' + esc(prevEp.title) + '</strong></a>'
        : '<span></span>') +
      (nextEp
        ? '<a class="pager-card pager-next" href="#episode/' + esc(nextEp.id) + '"><span class="mono-label">Next · ' + esc(nextEp.code) + ' ' + icon('arrowRight', 13) + '</span><strong>' + esc(nextEp.title) + '</strong></a>'
        : '<span></span>') +
      '</nav>';

    stage().innerHTML =
      '<div class="view-enter reader-view">' +
      '<section class="reader-head">' +
      '<div class="container reader-head-inner">' +
      '<div class="reader-topline">' +
      '<a href="#episodes" class="back-link">' + icon('arrowLeft', 14) + ' All episodes</a>' +
      '<span class="mono-label">' + esc(ep.code) + ' · ' + esc(ep.dateLabel) + ' · ' + esc(ep.article.readingTime) + '</span>' +
      '</div>' +
      '<div class="reader-title-grid">' +
      '<div>' +
      '<div class="reader-meta-row"><span class="tag gold">' + esc(ep.category) + '</span><span class="tag">' + esc(ep.viewsLabel) + '</span></div>' +
      '<h1 class="reader-title">' + esc(ep.title) + '</h1>' +
      '</div>' +
      '<div class="reader-head-note"><span class="reader-ep-code">' + esc(ep.code) + '</span><span class="mono-label">Research Dossier</span></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="reader-body">' +
      '<div class="container reader-layout">' +
      '<div class="reader-main">' +
      '<div id="reader-facade-host" class="reader-player">' + FN.facadeMarkup(ep, { eager: true }) + '</div>' +
      '<div class="reader-taxonomy">' +
      '<div class="tag-row">' + ep.characters.map(function (ch) { return '<a href="#codex" class="tag ice">Character · ' + esc(ch) + '</a>'; }).join('') + '</div>' +
      '<span class="mono-label">' + icon('clock', 13) + ' ' + esc(ep.article.readingTime) + '</span>' +
      '</div>' +
      '<article class="article-prose">' +
      '<p class="article-lead">' + esc(ep.article.lead) + '</p>' +
      '<div class="article-callout">' +
      '<span class="callout-label">' + icon('spark', 15) + ' ' + esc(ep.article.calloutTitle) + '</span>' +
      '<p>' + esc(ep.article.calloutBody) + '</p>' +
      '</div>' +
      articleHTML(ep) +
      '</article>' +
      pager +
      '</div>' +

      '<aside class="reader-aside" aria-label="Episode sidebar">' +
      '<div class="aside-card spot">' +
      '<span class="mono-label gold">Episode Chapters</span>' +
      '<h2>Jump to timestamp</h2>' +
      '<div class="chapter-list">' +
      ep.chapters
        .map(function (ch, i) {
          return '<button type="button" class="chapter-btn' + (i === 0 ? ' is-active' : '') + '" data-seek-sec="' + ch.seconds + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' +
            '<span class="chapter-time">' + esc(ch.time) + '</span><span class="chapter-label">' + esc(ch.label) + '</span></button>';
        })
        .join('') +
      '</div>' +
      '</div>' +
      '<div class="aside-card aside-watch spot">' +
      '<span class="mono-label ice">Watch on YouTube</span>' +
      '<h3>Join the discussion</h3>' +
      '<p>Watch the full episode on YouTube and share your thoughts in the comments.</p>' +
      '<a href="https://www.youtube.com/watch?v=' + esc(ep.id) + '" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-block">Open on YouTube (' + esc(data.config.handle) + ') ' + icon('arrowUpRight', 15) + '</a>' +
      '</div>' +
      '</aside>' +
      '</div>' +
      '</section>' +
      captureSection() +
      '</div>';

    const chapterBtns = FN.qa('[data-seek-sec]', stage());
    chapterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        chapterBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.removeAttribute('aria-current');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-current', 'true');
        const sec = Number(btn.dataset.seekSec || 0);
        const facade = document.querySelector('#reader-facade-host .yt-facade');
        if (facade) {
          FN.mountYouTubeIframe(facade, sec);
          const time = btn.querySelector('.chapter-time');
          FN.toast('Jumping player to ' + (time ? time.textContent : '00:00'));
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     Universe Codex
     ------------------------------------------------------------------------ */

  function filterCodex() {
    const data = FN.D();
    const q = state.codexSearch.trim().toLowerCase();
    return data.codex.filter(function (item) {
      const typeOk = state.codexFilter === 'All' || item.type === state.codexFilter;
      const searchOk =
        !q ||
        item.name.toLowerCase().indexOf(q) !== -1 ||
        item.summary.toLowerCase().indexOf(q) !== -1 ||
        item.subtitle.toLowerCase().indexOf(q) !== -1 ||
        item.tags.some(function (t) { return t.toLowerCase().indexOf(q) !== -1; });
      return typeOk && searchOk;
    });
  }

  function codexCardHTML(item, idx) {
    if (item.type === 'Character') {
      return (
        '<article class="codex-card codex-card-char spot" data-reveal>' +
        '<div class="codex-char-visual persona-visual persona-' + esc(item.id) + '">' +
        '<img src="assets/falsenow-banner.png" alt="' + esc(item.name) + ' — official FalseNow key art" loading="lazy" />' +
        '</div>' +
        '<div class="codex-char-copy">' +
        '<span class="mono-label ice">' + esc(item.subtitle) + '</span>' +
        '<h3>' + esc(item.name) + '</h3>' +
        '<p>' + esc(item.summary) + '</p>' +
        '<div class="tag-row">' + tagRow(item.tags) + '</div>' +
        '</div>' +
        '</article>'
      );
    }

    return (
      '<article class="codex-card spot" data-reveal style="--stagger:' + (idx % 3) + '">' +
      '<div class="codex-card-top"><span class="mono-label ' + (item.type === 'Timeline' ? 'gold' : 'ice') + '">' + esc(item.type) + '</span><span class="mono-label">' + esc(item.firstAppearance) + '</span></div>' +
      '<span class="codex-card-index" aria-hidden="true">' + pad2(idx + 1) + '</span>' +
      '<h2 class="codex-card-title">' + esc(item.name) + '</h2>' +
      '<p class="codex-card-sub">' + esc(item.subtitle) + '</p>' +
      '<p class="codex-card-copy">' + esc(item.summary) + '</p>' +
      '<div class="tag-row">' + tagRow(item.tags) + '</div>' +
      '</article>'
    );
  }

  function renderCodexGrid() {
    const grid = document.getElementById('codex-grid');
    const count = document.getElementById('codex-count');
    if (!grid) return;
    const items = filterCodex();
    if (count) {
      const q = state.codexSearch.trim();
      count.innerHTML = '<span class="mono-label">' + items.length + ' entries' + (q ? ' for “' + esc(q) + '”' : '') + '</span><span class="count-rule" aria-hidden="true"></span>';
    }
    if (!items.length) {
      grid.className = 'codex-grid codex-grid-empty';
      grid.innerHTML =
        '<div class="empty-state">' +
        '<span class="mono-label gold">No signal</span>' +
        '<h2>No codex entries matched “' + esc(state.codexSearch.trim()) + '”.</h2>' +
        '<p>Try “Octavian”, “Silurian”, “Block Universe” or clear the search.</p>' +
        '<button type="button" id="clear-codex-filter" class="btn btn-gold">Show All Entries ' + icon('arrowRight', 15) + '</button>' +
        '</div>';
    } else {
      grid.className = 'codex-grid';
      grid.innerHTML = items.map(codexCardHTML).join('');
    }
    FN.initReveals(grid);
    FN.bindSpotlights(grid);
    const clear = document.getElementById('clear-codex-filter');
    if (clear) {
      clear.addEventListener('click', function () {
        state.codexFilter = 'All';
        state.codexSearch = '';
        const input = document.getElementById('codex-search-input');
        if (input) input.value = '';
        FN.qa('[data-codex-type]', stage()).forEach(function (b) {
          const active = b.dataset.codexType === 'All';
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderCodexGrid();
      });
    }
  }

  views.renderCodex = function () {
    const data = FN.D();
    const types = ['All', 'Character', 'Physics Concept', 'Timeline'];

    window.FALSENOW_SEO.update({
      title: 'Universe Codex — Octavian, Vera & Physics Lore | ' + data.config.handle,
      description: 'Searchable database of @FalseNow characters (Octavian, Vera), theoretical physics principles, and Season One canon timelines.'
    });

    stage().innerHTML =
      '<div class="view-enter">' +
      pageHead({
        kicker: '<span class="k-num">02</span><span>Universe codex</span>',
        title: 'Universe <em>Codex</em>',
        desc: 'Characters Octavian and Vera, peer-reviewed physics concepts, and Season One chronology.',
        aside: pageStat(pad2(data.codex.length), 'Characters, concepts & chronology')
      }) +
      '<section class="page-body codex-page">' +
      '<div class="container">' +
      codexBanner() +
      '<div class="library-toolbar">' +
      '<div class="pill-group" role="tablist" aria-label="Codex categories">' +
      types
        .map(function (t) {
          const active = state.codexFilter === t;
          return '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" class="pill-btn' + (active ? ' active' : '') + '" data-codex-type="' + esc(t) + '">' + esc(t) + '</button>';
        })
        .join('') +
      '</div>' +
      '<div class="toolbar-right"><label class="search-wrap"><span class="sr-only">Search codex</span>' + icon('search', 16) +
      '<input id="codex-search-input" class="search-input" type="search" placeholder="Search Octavian, Vera, Silurian..." value="' + esc(state.codexSearch) + '" autocomplete="off" /></label></div>' +
      '</div>' +
      '<div id="codex-count" class="library-count" aria-live="polite"></div>' +
      '<div id="codex-grid" class="codex-grid"></div>' +
      '</div>' +
      '</section>' +
      '</div>';

    renderCodexGrid();

    FN.qa('[data-codex-type]', stage()).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.codexFilter = btn.dataset.codexType || 'All';
        FN.qa('[data-codex-type]', stage()).forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderCodexGrid();
      });
    });

    const search = document.getElementById('codex-search-input');
    if (search) {
      search.addEventListener('input', function () {
        state.codexSearch = search.value;
        renderCodexGrid();
      });
    }
  };

  /* ------------------------------------------------------------------------
     The Vault
     ------------------------------------------------------------------------ */

  let lightbox = { group: 'phones', index: 0 };

  function downloadCardHTML(item, idx, phoneWallpapers) {
    let img = item.image;
    if (item.id === 'vault-wallpapers' && phoneWallpapers.length) img = phoneWallpapers[1].url;
    return (
      '<article class="download-card spot" data-reveal style="--stagger:' + idx + '">' +
      '<div class="download-media"><img src="' + esc(img) + '" alt="' + esc(item.title) + '" loading="lazy" />' +
      '<span class="download-free">Free</span><span class="download-format mono-label">' + esc(item.format) + '</span></div>' +
      '<div class="download-body">' +
      '<span class="mono-label gold">' + esc(item.badge) + '</span>' +
      '<h2>' + esc(item.title) + '</h2>' +
      '<p>' + esc(item.description) + '</p>' +
      '<a href="' + esc(item.downloadUrl) + '" download="' + esc(item.downloadFilename) + '" class="btn btn-gold btn-block">' + esc(item.ctaLabel) + ' ' + icon('download', 15) + '</a>' +
      '</div>' +
      '</article>'
    );
  }

  function wallpaperCardHTML(wp, idx, group) {
    const isDesktop = group === 'desktop';
    return (
      '<article class="wp-card" data-reveal style="--stagger:' + (idx % 5) + '">' +
      '<button type="button" class="wp-media" data-wp-preview="' + idx + '" data-wp-group="' + group + '" aria-label="Preview ' + esc(wp.title) + '">' +
      '<img src="' + esc(wp.url) + '" alt="' + esc(wp.title) + ' — @FalseNow ' + (isDesktop ? 'desktop' : 'phone') + ' wallpaper" loading="lazy" />' +
      '<span class="wp-shade" aria-hidden="true"></span>' +
      '<span class="wp-zoom">' + icon('expand', 14) + ' Preview</span>' +
      '</button>' +
      '<div class="wp-foot">' +
      '<div class="wp-copy"><h4>' + esc(wp.title) + '</h4><span class="mono-label">' + esc(wp.resolution) + '</span></div>' +
      '<a href="' + esc(wp.url) + '" download="' + esc(wp.filename) + '" class="wp-dl" aria-label="Download ' + esc(wp.title) + '">' + icon('download', 15) + '</a>' +
      '</div>' +
      '</article>'
    );
  }

  function renderWallpaperGroups() {
    const host = document.getElementById('wallpaper-groups');
    if (!host) return;
    const vault = FN.D().vault;
    const phones = vault.wallpapers.phones || [];
    const desktop = vault.wallpapers.desktop || [];
    const showPhones = state.vaultTab === 'all' || state.vaultTab === 'phones';
    const showDesktop = state.vaultTab === 'all' || state.vaultTab === 'desktop';
    let html = '';

    if (showPhones) {
      html +=
        '<div class="wp-group">' +
        '<div class="wp-group-head">' +
        '<div><span class="mono-label ice">Vertical 9:16 Edition · ' + phones.length + ' Wallpapers</span><h3>Phones</h3></div>' +
        '<a href="downloads/FalseNow-Phone-Wallpapers-Pack.zip" download="FalseNow-Phone-Wallpapers-Pack.zip" class="btn btn-ghost btn-sm">Download All ' + phones.length + ' (.zip) ' + icon('download', 14) + '</a>' +
        '</div>' +
        '<div class="wp-grid wp-grid-phones">' + phones.map(function (wp, i) { return wallpaperCardHTML(wp, i, 'phones'); }).join('') + '</div>' +
        '</div>';
    }

    if (showDesktop) {
      html +=
        '<div class="wp-group">' +
        '<div class="wp-group-head">' +
        '<div><span class="mono-label gold">Widescreen 16:9 · ' + desktop.length + ' Wallpapers</span><h3>Desktop</h3></div>' +
        '<a href="downloads/FalseNow-Desktop-Wallpapers-Pack.zip" download="FalseNow-Desktop-Wallpapers-Pack.zip" class="btn btn-ghost btn-sm">Download All ' + desktop.length + ' (.zip) ' + icon('download', 14) + '</a>' +
        '</div>' +
        '<div class="wp-grid wp-grid-desktop">' + desktop.map(function (wp, i) { return wallpaperCardHTML(wp, i, 'desktop'); }).join('') + '</div>' +
        '</div>';
    }

    host.innerHTML = html;
    FN.qa('[data-wp-preview]', host).forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(Number(btn.dataset.wpPreview || 0), btn.dataset.wpGroup === 'desktop' ? 'desktop' : 'phones', btn);
      });
    });
    FN.initReveals(host);
    FN.bindSpotlights(host);
  }

  function lightboxMarkup() {
    return (
      '<div class="modal-scrim" data-close-modal></div>' +
      '<div class="lightbox-card" id="lb-card">' +
      '<button type="button" class="modal-close" data-close-modal aria-label="Close wallpaper preview">' + icon('close', 18) + '</button>' +
      '<div class="lightbox-frame"><img id="lb-img" src="" alt="" /></div>' +
      '<div class="lightbox-side">' +
      '<span id="lb-meta" class="mono-label gold">Phone Wallpaper</span>' +
      '<h2 id="lightbox-title">Wallpaper</h2>' +
      '<span id="lb-count" class="mono-label">1 / 1</span>' +
      '<div class="lightbox-nav">' +
      '<button id="lb-prev" type="button" class="btn btn-ghost btn-sm" aria-label="Previous wallpaper">' + icon('arrowLeft', 15) + ' Prev</button>' +
      '<button id="lb-next" type="button" class="btn btn-ghost btn-sm" aria-label="Next wallpaper">Next ' + icon('arrowRight', 15) + '</button>' +
      '</div>' +
      '<a id="lb-download" href="#" download class="btn btn-gold btn-block">Download Original PNG ' + icon('download', 15) + '</a>' +
      '<p class="lightbox-note">Free for personal, non-commercial use.</p>' +
      '</div>' +
      '</div>'
    );
  }

  function updateLightbox(index, group) {
    const phones = FN.D().vault.wallpapers.phones || [];
    const desktop = FN.D().vault.wallpapers.desktop || [];
    const isDesktop = group === 'desktop';
    const list = isDesktop ? desktop : phones;
    if (!list.length) return;
    lightbox.group = isDesktop ? 'desktop' : 'phones';
    lightbox.index = ((index % list.length) + list.length) % list.length;
    const wp = list[lightbox.index];

    const modal = document.getElementById('lightbox');
    const img = document.getElementById('lb-img');
    const title = document.getElementById('lightbox-title');
    const meta = document.getElementById('lb-meta');
    const count = document.getElementById('lb-count');
    const dl = document.getElementById('lb-download');
    const card = document.getElementById('lb-card');
    if (!modal || !img || !title || !meta || !count || !dl || !card) return;

    card.classList.toggle('is-phone', !isDesktop);
    card.classList.toggle('is-desktop', isDesktop);
    img.src = wp.url;
    img.alt = wp.title + ' — @FalseNow ' + (isDesktop ? 'desktop' : 'phone') + ' wallpaper';
    title.textContent = wp.title;
    meta.textContent = (isDesktop ? 'Desktop' : 'Phones') + ' · ' + wp.resolution;
    count.textContent = (lightbox.index + 1) + ' / ' + list.length;
    dl.href = wp.url;
    dl.download = wp.filename;
  }

  function openLightbox(index, group, opener) {
    const modal = document.getElementById('lightbox');
    if (!modal) return;
    if (!modal.querySelector('.lightbox-card')) modal.innerHTML = lightboxMarkup();
    updateLightbox(index, group);

    const closeBtn = modal.querySelector('.modal-close');
    const scrim = modal.querySelector('.modal-scrim');
    const prev = document.getElementById('lb-prev');
    const next = document.getElementById('lb-next');
    if (closeBtn) closeBtn.onclick = function () { FN.closeDialog(modal); };
    if (scrim) scrim.onclick = function () { FN.closeDialog(modal); };
    if (prev) prev.onclick = function () { updateLightbox(lightbox.index - 1, lightbox.group); };
    if (next) next.onclick = function () { updateLightbox(lightbox.index + 1, lightbox.group); };

    FN.openDialog(modal, opener);
  }

  FN.lightboxStep = function (dir) {
    const modal = document.getElementById('lightbox');
    if (!modal || !modal.classList.contains('open')) return;
    updateLightbox(lightbox.index + dir, lightbox.group);
  };

  views.renderVault = function () {
    const data = FN.D();
    const vault = data.vault;
    const phones = vault.wallpapers.phones || [];
    const desktop = vault.wallpapers.desktop || [];
    const total = phones.length + desktop.length;

    window.FALSENOW_SEO.update({
      title: 'The Vault — Free Wallpapers & PDF Dossier | ' + data.config.handle,
      description: 'Download ' + total + ' free Octavian & Vera phone and desktop wallpapers from @FalseNow plus the Classified Season 1 Lore & Physics Dossier PDF.'
    });

    stage().innerHTML =
      '<div class="view-enter">' +
      pageHead({
        className: 'page-head-vault',
        kicker: '<span class="k-num">03</span><span>Free downloads</span>',
        title: 'The FalseNow <em>Vault</em>',
        desc: 'Completely free Octavian & Vera wallpapers and the Season One Lore & Physics Dossier PDF—zero paywalls.',
        actions:
          '<div class="page-head-badges"><span class="tag gold">100% Free</span><span class="tag">' + phones.length + ' Phone</span><span class="tag">' + desktop.length + ' Desktop</span><span class="tag">1 PDF</span></div>',
        aside: pageStat(pad2(total), 'Wallpapers, free to download')
      }) +

      '<section class="page-body vault-downloads-section">' +
      '<div class="container">' +
      '<div class="download-grid">' + vault.freeDownloads.map(function (item, i) { return downloadCardHTML(item, i, phones); }).join('') + '</div>' +
      '</div>' +
      '</section>' +

      '<section class="section section-tight vault-wallpapers-section" aria-labelledby="vault-wallpapers-title">' +
      '<div class="container">' +
      '<div class="section-head">' +
      '<div class="sec-head-row">' +
      '<div>' +
      '<div data-reveal><div class="kicker"><span>Wallpaper library</span></div></div>' +
      '<h2 class="sec-title" id="vault-wallpapers-title" data-reveal style="--stagger:1">Official Wallpaper <em>Library</em></h2>' +
      '<p class="sec-desc" data-reveal style="--stagger:2">Filter by device category. Tap any wallpaper to inspect full-screen or save immediately.</p>' +
      '</div>' +
      '<div class="pill-group vault-tabs" role="tablist" aria-label="Wallpaper device categories">' +
      '<button type="button" role="tab" aria-selected="' + (state.vaultTab === 'all' ? 'true' : 'false') + '" class="pill-btn' + (state.vaultTab === 'all' ? ' active' : '') + '" data-wp-tab="all">All (' + total + ')</button>' +
      '<button type="button" role="tab" aria-selected="' + (state.vaultTab === 'phones' ? 'true' : 'false') + '" class="pill-btn' + (state.vaultTab === 'phones' ? ' active' : '') + '" data-wp-tab="phones">Phones (' + phones.length + ')</button>' +
      '<button type="button" role="tab" aria-selected="' + (state.vaultTab === 'desktop' ? 'true' : 'false') + '" class="pill-btn' + (state.vaultTab === 'desktop' ? ' active' : '') + '" data-wp-tab="desktop">Desktop (' + desktop.length + ')</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div id="wallpaper-groups"></div>' +
      '</div>' +
      '</section>' +

      '<section class="section section-tight support-section">' +
      '<div class="container">' +
      '<div class="support-card spot" data-reveal>' +
      '<div class="support-copy"><span class="mono-label gold">Enjoying the pack?</span>' +
      '<h2>' + esc(vault.supportNote.title) + '</h2>' +
      '<p>' + esc(vault.supportNote.description) + '</p></div>' +
      '<div class="support-actions">' +
      '<a href="' + esc(data.config.youtubeSubscribeUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-gold">' + esc(vault.supportNote.subscribeLabel) + ' ' + icon('arrowUpRight', 15) + '</a>' +
      '<a href="#partners" class="btn btn-ghost">' + esc(vault.supportNote.partnerLabel) + '</a>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      captureSection() +
      '</div>';

    renderWallpaperGroups();

    FN.qa('[data-wp-tab]', stage()).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.vaultTab = btn.dataset.wpTab || 'all';
        FN.qa('[data-wp-tab]', stage()).forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderWallpaperGroups();
      });
    });
  };

  /* ------------------------------------------------------------------------
     Studio Stack
     ------------------------------------------------------------------------ */

  views.renderStack = function () {
    const data = FN.D();

    window.FALSENOW_SEO.update({
      title: 'Studio Stack — Reading List & Production Tools | ' + data.config.handle,
      description: 'The theoretical physics books, microphones, and post-production software behind @FalseNow.'
    });

    const rows = data.studioStack
      .map(function (item, i) {
        const isReading = item.category === 'Theoretical Physics Reading';
        return (
          '<a class="stack-row spot" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer" data-reveal style="--stagger:' + i + '">' +
          '<span class="stack-num">' + pad2(i + 1) + '</span>' +
          '<div class="stack-main">' +
          '<span class="mono-label ' + (isReading ? 'gold' : 'ice') + '">' + esc(item.category) + '</span>' +
          '<h2>' + esc(item.name) + '</h2>' +
          '<p>' + esc(item.why) + '</p>' +
          '</div>' +
          '<span class="stack-action"><span class="mono-label">' + esc(item.cta) + '</span><span class="stack-arrow" aria-hidden="true">' + icon('arrowUpRight', 18) + '</span></span>' +
          '</a>'
        );
      })
      .join('');

    stage().innerHTML =
      '<div class="view-enter">' +
      pageHead({
        kicker: '<span class="k-num">04</span><span>References &amp; tools</span>',
        title: 'Studio <em>Stack</em>',
        desc: 'Peer-reviewed reading, books, and production tools behind @FalseNow episodes.',
        aside: pageStat(pad2(data.studioStack.length), 'Core references & tools')
      }) +
      '<section class="page-body stack-section">' +
      '<div class="container">' +
      '<div class="stack-legend"><span class="mono-label">Index / ' + pad2(data.studioStack.length) + ' entries</span><span class="mono-label">Books · Audio · Post · 3D</span></div>' +
      '<div class="stack-list">' + rows + '</div>' +
      '</div>' +
      '</section>' +
      '</div>';
  };

  /* ------------------------------------------------------------------------
     Partners & Ask Anything
     ------------------------------------------------------------------------ */

  function partnerFormMarkup(data, ask, isAsk, mobile) {
    const email = data.config.contactEmail;
    const packages = ['Mid-Roll Episode Integration', 'Dedicated Episode Partner', 'Site & Dispatch Feature', 'Ask Anything / Custom Message'];

    const fields = isAsk
      ? '<div class="field"><label for="ask-name" class="field-label">Name or @handle</label>' +
        '<input id="ask-name" name="name" type="text" autocomplete="name" placeholder="Name or @handle (optional)" class="input" aria-describedby="ask-name-err" />' +
        '<p id="ask-name-err" class="field-error" role="alert"></p></div>' +
        '<div class="field"><label for="ask-email" class="field-label">Email <span class="req">*</span></label>' +
        '<input id="ask-email" name="email" type="email" autocomplete="email" required placeholder="you@domain.com" class="input" aria-describedby="ask-email-err" />' +
        '<p id="ask-email-err" class="field-error" role="alert"></p></div>' +
        '<div class="field"><label for="ask-topic" class="field-label">Topic</label>' +
        '<select id="ask-topic" name="topic" class="input">' + ask.topics.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field field-full"><label for="ask-message" class="field-label">Your question or note <span class="req">*</span></label>' +
        '<textarea id="ask-message" name="message" rows="4" required placeholder="Ask a question, suggest an episode topic, or tell me anything..." class="input" aria-describedby="ask-message-err"></textarea>' +
        '<p id="ask-message-err" class="field-error" role="alert"></p></div>' +
        '<div class="field-full form-actions"><button type="submit" class="btn btn-frost btn-lg">Send Message to @FalseNow ' + icon('arrowRight', 15) + '</button></div>'
      : '<div class="field"><label for="partner-company" class="field-label">Company or brand <span class="req">*</span></label>' +
        '<input id="partner-company" name="company" type="text" autocomplete="organization" required placeholder="Acme Labs" class="input" aria-describedby="partner-company-err" />' +
        '<p id="partner-company-err" class="field-error" role="alert"></p></div>' +
        '<div class="field"><label for="partner-email" class="field-label">Work email <span class="req">*</span></label>' +
        '<input id="partner-email" name="email" type="email" autocomplete="email" required placeholder="name@company.com" class="input" aria-describedby="partner-email-err" />' +
        '<p id="partner-email-err" class="field-error" role="alert"></p></div>' +
        '<div class="field field-full"><label for="partner-package-select" class="field-label">Sponsorship tier</label>' +
        '<select id="partner-package-select" name="package" class="input">' +
        packages.map(function (name) {
          return '<option value="' + esc(name) + '"' + (state.partnerPackage === name ? ' selected' : '') + '>' + esc(name) + '</option>';
        }).join('') +
        '</select></div>' +
        '<div class="field field-full"><label for="partner-message" class="field-label">Campaign details <span class="req">*</span></label>' +
        '<textarea id="partner-message" name="message" rows="3" required placeholder="Target launch dates, product link, and campaign objectives..." class="input" aria-describedby="partner-message-err"></textarea>' +
        '<p id="partner-message-err" class="field-error" role="alert"></p></div>' +
        '<div class="field-full form-actions"><button type="submit" class="btn btn-gold btn-lg">Send Sponsorship Inquiry ' + icon('arrowRight', 15) + '</button>' +
        '<button type="button" data-partner-mode="ask" class="btn btn-ghost">Or Ask Anything →</button></div>';

    return (
      '<div class="mode-switcher" role="tablist" aria-label="Choose inquiry mode">' +
      '<button type="button" role="tab" aria-selected="' + (!isAsk ? 'true' : 'false') + '" data-partner-mode="sponsor" class="mode-tab' + (!isAsk ? ' active' : '') + '">Sponsorship Inquiry</button>' +
      '<button type="button" role="tab" aria-selected="' + (isAsk ? 'true' : 'false') + '" data-partner-mode="ask" class="mode-tab' + (isAsk ? ' active' : '') + '">Ask Anything</button>' +
      '</div>' +
      '<div class="partner-form-grid">' +
      '<div class="partner-form-intro">' +
      '<span class="mono-label ' + (isAsk ? 'ice' : 'gold') + '">' + (isAsk ? 'Direct Note · Open to Everyone' : 'Direct Booking') + '</span>' +
      '<h2>' + (isAsk ? 'Ask @FalseNow anything' : 'Sponsorship inquiry') + '</h2>' +
      '<p>' +
      (isAsk
        ? 'Send a physics question, episode topic suggestion, collaboration idea, or feedback straight to '
        : 'Brand partnership inquiries go directly to ') +
      '<a href="mailto:' + esc(email) + '" class="inline-mail">' + esc(email) + '</a>.</p>' +
      '<div class="partner-intro-tags"><span class="tag">Physics</span><span class="tag">Collaboration</span><span class="tag">Feedback</span></div>' +
      '</div>' +
      '<div class="partner-form-main">' +
      '<form class="js-inquiry-form partner-form" novalidate>' +
      '<input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<input type="hidden" name="mode" value="' + (isAsk ? 'ask' : 'sponsor') + '" />' +
      '<div class="form-error-summary" role="alert" tabindex="-1"></div>' +
      fields +
      '</form>' +
      '<div class="form-compose-host"></div>' +
      '<div class="form-status"></div>' +
      '<div class="direct-inbox-bar">' +
      '<span>Direct studio inbox: <strong>' + esc(email) + '</strong></span>' +
      '<div class="direct-inbox-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm js-copy-email">Copy Email</button>' +
      '<a href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Open Gmail ' + icon('arrowUpRight', 13) + '</a>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function updatePartnerPanel() {
    const data = FN.D();
    const ask = data.partners.askAnything;
    const inner = document.getElementById('partner-panel-inner');
    if (!inner) return;
    inner.innerHTML = partnerFormMarkup(data, ask, state.partnerMode === 'ask', false);
    FN.bindAllForms(inner);
    FN.bindSpotlights(inner);

    inner.querySelectorAll('[data-partner-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.dataset.partnerMode;
        if (next && next !== state.partnerMode) {
          state.partnerMode = next;
          updatePartnerPanel();
          const target = document.querySelector(
            next === 'ask' ? '#sponsor-inquiry textarea' : '#sponsor-inquiry input[name="company"]'
          );
          if (target) target.focus({ preventScroll: true });
        }
      });
    });
  }

  function jumpToPartnerForm(mode, pkg) {
    const changed = mode !== state.partnerMode || (pkg && pkg !== state.partnerPackage);
    if (mode) state.partnerMode = mode;
    if (pkg) state.partnerPackage = pkg;
    if (changed) updatePartnerPanel();
    const box = document.getElementById('sponsor-inquiry');
    if (box) {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    setTimeout(function () {
      const sel = document.getElementById('partner-package-select');
      if (sel && pkg) sel.value = pkg;
      const target = document.querySelector(
        state.partnerMode === 'ask' ? '#sponsor-inquiry textarea' : '#sponsor-inquiry input[name="company"]'
      );
      if (target) target.focus({ preventScroll: true });
    }, 420);
  }

  function packageCardHTML(pkg, idx) {
    return (
      '<article class="package-card spot' + (pkg.featured ? ' is-featured' : '') + '" data-reveal style="--stagger:' + idx + '">' +
      '<div class="package-top"><span class="mono-label ' + (pkg.featured ? 'gold' : 'ice') + '">' + esc(pkg.tier) + '</span><span class="package-num" aria-hidden="true">' + pad2(idx + 1) + '</span></div>' +
      '<h3>' + esc(pkg.name) + '</h3>' +
      '<p class="package-summary">' + esc(pkg.summary) + '</p>' +
      '<ul class="package-list">' +
      pkg.deliverables.map(function (d) { return '<li>' + icon('check', 14) + '<span>' + esc(d) + '</span></li>'; }).join('') +
      '</ul>' +
      '<button type="button" data-jump-form="sponsor" data-package="' + esc(pkg.name) + '" class="btn ' + (pkg.featured ? 'btn-gold' : 'btn-ghost') + ' btn-block">Inquire About ' + esc(pkg.name) + ' ' + icon('arrowRight', 14) + '</button>' +
      '</article>'
    );
  }

  views.renderPartners = function () {
    const data = FN.D();
    const p = data.partners;
    const ask = p.askAnything;

    window.FALSENOW_SEO.update({
      title: 'Partners & Ask Anything — ' + data.config.handle,
      description: 'Partner with @FalseNow or ask anything directly via email to ' + data.config.contactEmail + '.'
    });

    stage().innerHTML =
      '<div class="view-enter">' +
      pageHead({
        kicker: '<span class="k-num">05</span><span>Partnerships &amp; media kit</span>',
        title: 'Partner with <em>@FalseNow</em>',
        desc: 'Sponsor high-retention theoretical physics & AI cinema dialogues—or use Ask Anything to write directly by email.',
        actions:
          '<div class="page-head-actions">' +
          '<button id="partners-sync-btn" type="button" class="btn btn-ghost btn-sm">' + icon('spark', 13) + ' Refresh Live Stats</button>' +
          '<button type="button" data-jump-form="sponsor" class="btn btn-gold btn-lg">Sponsor @FalseNow ' + icon('arrowUpRight', 15) + '</button>' +
          '<button type="button" data-jump-form="ask" class="btn btn-ghost btn-lg">Ask Anything</button>' +
          '</div>'
      }) +

      '<section class="page-body partners-page">' +
      '<div class="container">' +
      '<div class="metric-grid">' +
      p.metrics
        .map(function (m, i) {
          return '<div class="metric-card spot" data-reveal style="--stagger:' + i + '"><span class="metric-index" aria-hidden="true">' + pad2(i + 1) + '</span><div class="metric-value">' + esc(m.value) + '</div><div class="metric-label">' + esc(m.label) + '</div></div>';
        })
        .join('') +
      '</div>' +

      '<div class="ask-banner spot" data-reveal>' +
      '<div class="ask-banner-copy"><span class="mono-label gold">' + esc(ask.kicker) + '</span><h2>' + esc(ask.title) + '</h2><p>' + esc(ask.description) + '</p></div>' +
      '<button type="button" data-jump-form="ask" class="btn btn-ghost btn-lg">' + esc(ask.ctaLabel) + ' ' + icon('arrowRight', 15) + '</button>' +
      '</div>' +

      '<div class="audience-panel spot" data-reveal>' +
      '<div class="audience-head"><span class="mono-label ice">Audience Profile</span><h2>Who watches @FalseNow</h2></div>' +
      '<ul class="audience-list">' +
      p.audienceProfile
        .map(function (line, i) {
          return '<li><span class="audience-num" aria-hidden="true">' + pad2(i + 1) + '</span><p>' + esc(line) + '</p></li>';
        })
        .join('') +
      '</ul>' +
      '</div>' +

      '<div class="packages-head" data-reveal><div class="kicker"><span>Partnership packages</span></div></div>' +
      '<div class="package-grid">' + p.packages.map(packageCardHTML).join('') + '</div>' +

      '<div id="sponsor-inquiry" class="partner-form-panel spot" data-reveal>' +
      '<div id="partner-panel-inner"></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '</div>';

    updatePartnerPanel();

    FN.qa('[data-jump-form]', stage()).forEach(function (btn) {
      if (btn.closest('#partner-panel-inner')) return;
      btn.addEventListener('click', function () {
        jumpToPartnerForm(btn.dataset.jumpForm || 'sponsor', btn.dataset.package || '');
      });
    });

    const syncBtn = document.getElementById('partners-sync-btn');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        refreshYouTube(syncBtn);
      });
    }
  };

  /* ------------------------------------------------------------------------
     About, contact & policies
     ------------------------------------------------------------------------ */

  function contactFormHTML() {
    const data = FN.D();
    const email = data.config.contactEmail;
    return (
      '<form class="js-inquiry-form form-stack legal-form" novalidate>' +
      '<input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<input type="hidden" name="mode" value="contact" />' +
      '<div class="form-error-summary" role="alert" tabindex="-1"></div>' +
      '<div class="field"><label for="contact-name" class="field-label">Your name <span class="req">*</span></label>' +
      '<input id="contact-name" name="name" type="text" autocomplete="name" required placeholder="Your name" class="input" aria-describedby="contact-name-err" />' +
      '<p id="contact-name-err" class="field-error" role="alert"></p></div>' +
      '<div class="field"><label for="contact-email" class="field-label">Your email <span class="req">*</span></label>' +
      '<input id="contact-email" name="email" type="email" autocomplete="email" required placeholder="you@domain.com" class="input" aria-describedby="contact-email-err" />' +
      '<p id="contact-email-err" class="field-error" role="alert"></p></div>' +
      '<div class="field"><label for="contact-message" class="field-label">Message <span class="req">*</span></label>' +
      '<textarea id="contact-message" name="message" rows="4" required placeholder="Your message for @FalseNow..." class="input" aria-describedby="contact-message-err"></textarea>' +
      '<p id="contact-message-err" class="field-error" role="alert"></p></div>' +
      '<button type="submit" class="btn btn-gold btn-lg legal-submit">Send Message ' + icon('arrowRight', 15) + '</button>' +
      '</form>' +
      '<div class="form-compose-host"></div>' +
      '<div class="form-status"></div>' +
      '<div class="direct-inbox-bar">' +
      '<span>Email: <strong>' + esc(email) + '</strong></span>' +
      '<div class="direct-inbox-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm js-copy-email">Copy Email</button>' +
      '<a href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Open Gmail ' + icon('arrowUpRight', 13) + '</a>' +
      '</div>' +
      '</div>'
    );
  }

  views.renderPolicyPage = function (key) {
    const data = FN.D();
    const policies = data.policies;
    const isContact = key === 'contact';
    const rawDoc = isContact
      ? {
          title: 'Contact @FalseNow',
          paragraphs: [
            'For sponsorships, licensing, press, or viewer questions, reach the studio directly at ' + data.config.contactEmail + ' or submit the form below.'
          ]
        }
      : policies[key] || policies.about;

    const doc =
      key === 'about'
        ? Object.assign({}, rawDoc, {
            paragraphs: [
              rawDoc.paragraphs[0],
              rawDoc.paragraphs[1],
              'To date, ' + data.config.handle + ' has generated ' + data.channelStats.totalViews + ' total views and ' +
                data.channelStats.subscribers + ' subscribers across ' + data.episodes.length +
                ' original episodes, led by its breakout film (“' + (data.channelStats.breakoutTitle || "Humans Weren't the First Civilization on Earth") +
                '”, ' + (data.channelStats.breakoutViews || '248K+') + ' views). New episodes premiere every 6 days on YouTube.'
            ]
          })
        : rawDoc;

    window.FALSENOW_SEO.update({
      title: doc.title + ' — ' + data.config.handle,
      description: doc.paragraphs[0]
    });

    const navItems = [
      ['about', 'About @FalseNow'],
      ['contact', 'Contact'],
      ['privacy', 'Privacy Policy'],
      ['terms', 'Terms of Service'],
      ['cookies', 'Cookie Policy']
    ];

    stage().innerHTML =
      '<div class="view-enter">' +
      '<section class="legal-head">' +
      '<div class="container">' +
      '<div class="kicker">' + icon('book', 13) + '<span>' + (isContact ? 'Open Inbox' : key === 'about' ? 'Studio Charter' : 'Studio Policy') + ' · Effective ' + esc(policies.effectiveDate) + '</span></div>' +
      '<h1 class="page-title legal-title">' + esc(doc.title) + '</h1>' +
      '</div>' +
      '</section>' +
      '<section class="page-body legal-body">' +
      '<div class="container legal-layout">' +
      '<aside class="legal-aside" aria-label="Studio pages">' +
      '<span class="mono-label">Studio Index</span>' +
      '<nav class="legal-nav">' +
      navItems.map(function (n) {
        return '<a href="#' + n[0] + '" class="legal-nav-link' + (n[0] === key ? ' active' : '') + '">' + esc(n[1]) + '</a>';
      }).join('') +
      '</nav>' +
      '<div class="legal-aside-note"><span class="mono-label gold">FalseNow</span><p>Question what feels real.</p></div>' +
      '</aside>' +
      '<div class="legal-card spot">' +
      doc.paragraphs.map(function (p) { return '<p class="legal-p">' + esc(p) + '</p>'; }).join('') +
      (isContact ? contactFormHTML() : '') +
      '</div>' +
      '</div>' +
      '</section>' +
      '</div>';

    if (isContact) FN.bindAllForms(stage());
  };
})();
