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
  let partnerFormMode = 'sponsor';
  let vaultWallpaperTab = 'all';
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
  // Accessible Dialog Manager (Focus Trap + Opener Return + Escape + Arrows)
  // --------------------------------------------------------------------------
  let activeDialog = null;
  let activeDialogOpener = null;
  let activeDialogArrowCb = null;

  function getDialogFocusables(dialogEl) {
    if (!dialogEl) return [];
    return Array.from(
      dialogEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function openDialog(modalEl, openerEl, onArrowKey = null) {
    if (!modalEl) return;
    activeDialogOpener = openerEl || document.activeElement;
    activeDialog = modalEl;
    activeDialogArrowCb = onArrowKey;
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');

    requestAnimationFrame(() => {
      const focusables = getDialogFocusables(modalEl);
      const preferred =
        modalEl.querySelector('input:not([type="hidden"]), textarea') ||
        modalEl.querySelector('#wp-lightbox-close, #close-notify-btn') ||
        focusables[0];
      if (preferred && typeof preferred.focus === 'function') {
        preferred.focus();
      }
    });
  }

  function closeDialog(modalEl) {
    const target = modalEl || activeDialog;
    if (!target) return;
    target.classList.remove('open');
    target.setAttribute('aria-hidden', 'true');
    const opener = activeDialogOpener;
    if (activeDialog === target) {
      activeDialog = null;
      activeDialogOpener = null;
      activeDialogArrowCb = null;
    }
    if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
      opener.focus();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (!activeDialog || !activeDialog.classList.contains('open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog(activeDialog);
      return;
    }
    if (activeDialogArrowCb && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      activeDialogArrowCb(e.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getDialogFocusables(activeDialog);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // --------------------------------------------------------------------------
  // Form Validation Helpers (No Premature Validation + Error Summary + Clear on Fix)
  // --------------------------------------------------------------------------
  function getFieldLabelText(field) {
    if (field.id && field.form) {
      const lbl = field.form.querySelector(`label[for="${field.id}"]`);
      if (lbl) {
        return lbl.textContent.replace(/\*/g, '').trim();
      }
    }
    return field.getAttribute('aria-label') || 'This field';
  }

  function getFieldErrorText(field) {
    const val = String(field.value || '').trim();
    if (field.hasAttribute('required') && !val) {
      return `${getFieldLabelText(field)} is required.`;
    }
    if (val && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      return 'Enter a valid email address (for example, name@domain.com).';
    }
    return '';
  }

  function renderSingleFieldError(field, msg) {
    const errId = field.getAttribute('aria-describedby');
    const errEl = errId ? document.getElementById(errId) : field.parentElement && field.parentElement.querySelector('.field-error');
    if (msg) {
      field.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
    } else {
      field.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  }

  function validateFormFields(formEl) {
    const fields = Array.from(formEl.querySelectorAll('input:not([type="hidden"]), textarea, select')).filter(
      (el) => el.name !== '_honey'
    );
    const errors = [];
    fields.forEach((f) => {
      const msg = getFieldErrorText(f);
      renderSingleFieldError(f, msg);
      if (msg) {
        errors.push({ id: f.id, field: f, msg });
      }
    });

    const summaryEl = formEl.querySelector('.form-error-summary');
    if (summaryEl) {
      if (errors.length) {
        summaryEl.innerHTML = `
          <p class="form-error-summary-title">Please fix ${errors.length === 1 ? 'this field' : `these ${errors.length} fields`}:</p>
          <ul>
            ${errors
              .map((err) =>
                err.id
                  ? `<li><a href="#${esc(err.id)}" data-focus-field="${esc(err.id)}">${esc(err.msg)}</a></li>`
                  : `<li>${esc(err.msg)}</li>`
              )
              .join('')}
          </ul>
        `;
        summaryEl.querySelectorAll('[data-focus-field]').forEach((a) => {
          a.addEventListener('click', (ev) => {
            ev.preventDefault();
            const target = document.getElementById(a.dataset.focusField);
            if (target) target.focus();
          });
        });
        summaryEl.focus();
      } else {
        summaryEl.innerHTML = '';
      }
    } else if (errors.length && errors[0].field) {
      errors[0].field.focus();
    }

    return errors.length === 0;
  }

  function attachLiveFieldValidation(formEl) {
    if (!formEl || formEl.dataset.valBound === '1') return;
    formEl.dataset.valBound = '1';
    const fields = Array.from(formEl.querySelectorAll('input:not([type="hidden"]), textarea, select')).filter(
      (el) => el.name !== '_honey'
    );
    fields.forEach((f) => {
      // No premature validation: validate on blur ONLY if user entered text
      f.addEventListener('blur', () => {
        if (String(f.value || '').trim() !== '') {
          renderSingleFieldError(f, getFieldErrorText(f));
        }
      });
      // Error clears immediately on fix
      const onEdit = () => {
        if (f.getAttribute('aria-invalid') === 'true') {
          const msg = getFieldErrorText(f);
          renderSingleFieldError(f, msg);
          if (!msg) {
            const summary = formEl.querySelector('.form-error-summary');
            if (summary && !formEl.querySelector('[aria-invalid="true"]')) {
              summary.innerHTML = '';
            }
          }
        }
      };
      f.addEventListener('input', onEdit);
      f.addEventListener('change', onEdit);
    });
  }

  // --------------------------------------------------------------------------
  // Resilient Email Delivery to sahilsahilimtiyaz@gmail.com
  // Never redirects to dead external services; uses API when configured or clean in-page compose
  // --------------------------------------------------------------------------
  function buildEmailComposeLinks(subject, payload) {
    const to = D().config.contactEmail;
    const lines = [];
    Object.entries(payload).forEach(([k, v]) => {
      if (k === '_subject' || k === '_honey' || !String(v || '').trim()) return;
      const label = k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      lines.push(`${label}: ${String(v).trim()}`);
    });
    const bodyText = lines.join('\n');
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    const mailtoUrl = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    return { to, subject, bodyText, gmailUrl, mailtoUrl };
  }

  function renderComposeDrawer(hostEl, subject, payload, noteTitle, noteCopy) {
    if (!hostEl) return;
    const links = buildEmailComposeLinks(subject, payload);
    const title = noteTitle || `Ready to send to ${links.to}`;
    const copy =
      noteCopy ||
      'Send your pre-filled message in one tap using Gmail or your default mail app—zero broken forms or third-party redirects.';

    hostEl.innerHTML = `
      <div class="form-compose-box" role="region" aria-label="Direct Email Options">
        <p class="form-compose-title">${esc(title)}</p>
        <p class="form-compose-copy">${esc(copy)}</p>
        <div class="form-compose-actions">
          <a href="${esc(links.gmailUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-sm btn-shimmer">
            Send via Gmail ↗
          </a>
          <a href="${esc(links.mailtoUrl)}" class="btn btn-frost btn-sm">
            Open Mail App
          </a>
          <button type="button" class="btn btn-glass btn-sm js-copy-compose">
            Copy Message
          </button>
        </div>
      </div>
    `;

    const copyBtn = hostEl.querySelector('.js-copy-compose');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const fullText = `To: ${links.to}\nSubject: ${links.subject}\n\n${links.bodyText}`;
        try {
          await navigator.clipboard.writeText(fullText);
          copyBtn.textContent = 'Copied!';
          showToast(`Copied message for ${links.to} to clipboard.`);
        } catch {
          showToast(`Copy blocked by browser—use Send via Gmail or Open Mail App.`);
        }
      });
    }
  }

  async function sendToOwnerEmail(payload) {
    const cfg = D().config;

    // Option A: Web3Forms direct CORS JSON submission (recommended when key is configured)
    if (cfg.web3formsAccessKey) {
      try {
        const { _subject, ...rest } = payload;
        const body = {
          access_key: cfg.web3formsAccessKey,
          subject: _subject || 'New @FalseNow Website Submission',
          from_name: '@FalseNow Website',
          ...rest
        };
        if (rest.email) body.replyto = rest.email;

        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body)
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success) {
          return { status: 'sent', data: json };
        }
      } catch (err) {
        return { status: 'compose_fallback', error: err };
      }
      return { status: 'compose_fallback' };
    }

    // Option B: Formspree JSON endpoint when configured
    if (cfg.formspreeEndpoint) {
      try {
        const fd = new FormData();
        Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? '')));
        fd.append('source_page', window.location.hash || '#home');
        const res = await fetch(cfg.formspreeEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: fd
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          return { status: 'sent', data };
        }
      } catch (err) {
        return { status: 'compose_fallback', error: err };
      }
      return { status: 'compose_fallback' };
    }

    // Graceful instant compose without any failing network calls
    return { status: 'compose_ready' };
  }

  // --------------------------------------------------------------------------
  // Automatic Real-Time YouTube Sync (Channel Stats + New Uploads + Views)
  // --------------------------------------------------------------------------
  let ytSyncStatus = { state: 'idle', count: 0, newAdded: 0, syncedAt: '' };
  let ytLastSyncAtMs = 0;
  const YT_SYNC_CACHE_KEY = 'fn_yt_sync_v2';
  const YT_SYNC_CACHE_TTL_MS = 60 * 1000;

  function formatViewsLabel(views) {
    const n = Number(views || 0);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1000000) return `${(Math.floor(n / 100000) / 10).toFixed(1).replace(/\.0$/, '')}M+ views`;
    if (n >= 10000) return `${Math.floor(n / 1000)}K+ views`;
    if (n >= 1000) return `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, '')}K+ views`;
    return `${n.toLocaleString('en-US')} views`;
  }

  function formatCompactPlusStat(num) {
    const n = Number(num || 0);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1000000) return `${(Math.floor(n / 100000) / 10).toFixed(1).replace(/\.0$/, '')}M+`;
    if (n >= 10000) return `${Math.floor(n / 1000)}K+`;
    if (n >= 1000) return `${(Math.floor(n / 10) / 100).toFixed(2).replace(/\.?0+$/, '')}K+`;
    return `${n.toLocaleString('en-US')}`;
  }

  function formatPublishedDate(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (Number.isNaN(d.getTime())) {
      return { date: '2026-12-31', dateLabel: 'Latest' };
    }
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      date: `${yyyy}-${mm}-${dd}`,
      dateLabel: `${monthNames[d.getUTCMonth()]} ${d.getUTCDate()}, ${yyyy}`
    };
  }

  function detectEpisodeCategory(title, description) {
    const text = `${title || ''} ${description || ''}`.toLowerCase();
    if (/\b4d\b|fourth dimension|dimension|tesseract|ehrenfest|chiral/.test(text)) return '4D Geometry';
    if (/earth|mars|civilization|silurian|ancient|ocean|relic/.test(text)) return 'Ancient Worlds';
    if (/octavian|vera|lore|archive|chronicle|origin story/.test(text)) return 'Lore';
    return 'Cosmology';
  }

  function parseClientChapters(description) {
    const chapters = [];
    for (const raw of String(description || '').split(/\r?\n/)) {
      const m = raw.trim().match(/^(?:[-*•]\s*)?(\d{1,2}:\d{2}(?::\d{2})?)\s+[-–—:]?\s*(.+)$/);
      if (!m) continue;
      const parts = m[1].split(':').map((n) => parseInt(n, 10) || 0);
      const seconds = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
      chapters.push({ time: m[1], seconds, label: m[2].trim() });
    }
    return chapters;
  }

  function cleanDescriptionParagraphs(description) {
    const blocks = String(description || '')
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean)
      .filter((b) => !/^(chapters:|watch next:|subscribe to @|production\s*&|#)/i.test(b))
      .filter((b) => !b.startsWith('►') && !b.startsWith('http'));

    if (!blocks.length) {
      return [
        'Watch the full @FalseNow dialogue between Octavian and Vera directly above. This newly uploaded episode was automatically synced from our YouTube channel.',
        'Explore previous peer-reviewed physics essays and character files inside the Episode Library and Universe Codex.'
      ];
    }
    return blocks.slice(0, 6);
  }

  function buildEpisodeFromYouTube(video, epNumber) {
    const { date, dateLabel } = formatPublishedDate(video.published);
    const category = detectEpisodeCategory(video.title, video.description);
    const paras = cleanDescriptionParagraphs(video.description);
    const lead = paras[0];
    const bodyParas = paras.slice(1);
    const excerpt = lead.length > 155 ? `${lead.slice(0, 152).trim()}...` : lead;
    const chapters =
      Array.isArray(video.chapters) && video.chapters.length
        ? video.chapters
        : parseClientChapters(video.description);

    return {
      id: video.id,
      code: `EP. ${String(epNumber).padStart(2, '0')}`,
      title: video.title || 'New @FalseNow Episode',
      category,
      duration: video.duration || 'YouTube',
      durationISO: video.durationISO || 'PT6M',
      date,
      dateLabel,
      viewsLabel: formatViewsLabel(video.views) || 'New Release',
      characters: ['Octavian', 'Vera'],
      featured: true,
      liveSynced: true,
      excerpt,
      chapters: chapters.length ? chapters : [{ time: '00:00', seconds: 0, label: 'Start Episode' }],
      article: {
        readingTime: 'YouTube Dispatch',
        lead,
        calloutTitle: `Live Sync · ${dateLabel}`,
        calloutBody:
          'Automatically fetched from @FalseNow on YouTube. Companion chapters and episode notes update live whenever a new video goes public.',
        sections: [
          {
            h2: 'Episode Synopsis & Transmission Notes',
            paragraphs: bodyParas.length ? bodyParas : [lead]
          }
        ]
      }
    };
  }

  async function fetchLatestYouTubeFeed(forceRefresh = false) {
    const cfg = D().config;
    const channelId = cfg.youtubeChannelId || 'UC4OtZ6asp80gtq1BNH82-uQ';

    if (!forceRefresh) {
      try {
        const cachedRaw = sessionStorage.getItem(YT_SYNC_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && Date.now() - cached.savedAt < YT_SYNC_CACHE_TTL_MS && Array.isArray(cached.videos)) {
            return cached;
          }
        }
      } catch {}
    }

    const qs = `channelId=${encodeURIComponent(channelId)}${forceRefresh ? `&refresh=1&ts=${Date.now()}` : ''}`;
    const candidates = [
      cfg.youtubeSyncEndpoint ? `${cfg.youtubeSyncEndpoint}?${qs}` : '',
      cfg.youtubeRemoteEndpoint ? `${cfg.youtubeRemoteEndpoint}?${qs}` : ''
    ].filter(Boolean);

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
          cache: forceRefresh ? 'no-store' : 'default'
        });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && json.ok && Array.isArray(json.videos) && json.videos.length) {
          const payload = {
            savedAt: Date.now(),
            videos: json.videos,
            channelStats: json.channelStats || null
          };
          try {
            sessionStorage.setItem(YT_SYNC_CACHE_KEY, JSON.stringify(payload));
          } catch {}
          return payload;
        }
      } catch {}
    }

    // Secondary public CORS bridge fallback (if custom API route is unavailable, e.g. pure static preview)
    try {
      const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
      const bridgeUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`;
      const res = await fetch(bridgeUrl);
      if (res.ok) {
        const json = await res.json();
        if (json && json.status === 'ok' && Array.isArray(json.items)) {
          const videos = json.items
            .map((item) => {
              const idMatch = String(item.link || item.guid || '').match(/(?:v=|yt:video:)([A-Za-z0-9_-]{11})/);
              const id = idMatch ? idMatch[1] : '';
              if (!id) return null;
              return {
                id,
                title: String(item.title || '').trim(),
                published: item.pubDate || '',
                views: 0,
                duration: '',
                durationISO: '',
                description: String(item.description || '').replace(/<[^>]+>/g, '\n').trim(),
                chapters: parseClientChapters(item.description || '')
              };
            })
            .filter(Boolean);
          if (videos.length) {
            const payload = { savedAt: Date.now(), videos, channelStats: null };
            try {
              sessionStorage.setItem(YT_SYNC_CACHE_KEY, JSON.stringify(payload));
            } catch {}
            return payload;
          }
        }
      }
    } catch {}

    return null;
  }

  async function syncYouTubeEpisodes({ forceRefresh = false, notifyIfNew = false } = {}) {
    const data = D();
    if (!data || !Array.isArray(data.episodes)) return;

    ytSyncStatus.state = 'syncing';
    const feed = await fetchLatestYouTubeFeed(forceRefresh);
    const videos = feed && Array.isArray(feed.videos) ? feed.videos : null;

    if (!videos || !videos.length) {
      ytSyncStatus.state = 'cached';
      return;
    }

    let changed = false;
    let newAdded = 0;
    const byId = new Map(data.episodes.map((ep) => [ep.id, ep]));

    // 1. Update live view counts, durations & titles for existing curated episodes
    for (const v of videos) {
      const existing = byId.get(v.id);
      if (existing) {
        const liveViews = formatViewsLabel(v.views);
        if (liveViews && existing.viewsLabel !== liveViews) {
          existing.viewsLabel = liveViews;
          changed = true;
        }
        if (v.duration && existing.duration !== v.duration) {
          existing.duration = v.duration;
          if (v.durationISO) existing.durationISO = v.durationISO;
          changed = true;
        }
        const cleanTitle = String(v.title || '').trim();
        if (cleanTitle && existing.liveSynced && existing.title !== cleanTitle) {
          existing.title = cleanTitle;
          changed = true;
        }
      }
    }

    // 2. Detect brand-new uploads not yet listed in siteData.js
    const brandNew = videos
      .filter((v) => v.id && !byId.has(v.id))
      .sort((a, b) => new Date(a.published || 0).getTime() - new Date(b.published || 0).getTime());

    if (brandNew.length) {
      let nextEpNum = data.episodes.length;
      const constructed = [];
      for (const v of brandNew) {
        nextEpNum += 1;
        constructed.push(buildEpisodeFromYouTube(v, nextEpNum));
      }
      // Prepend newest upload first
      constructed.reverse();
      data.episodes.forEach((ep) => {
        ep.featured = false;
      });
      data.episodes.unshift(...constructed);
      if (data.episodes[0]) data.episodes[0].featured = true;
      data.channelStats.episodesPublished = data.episodes.length;
      newAdded = constructed.length;
      changed = true;
    }

    // 3. Apply real-time channel-wide stats (Total Views, Subscribers, Breakout Episode Views)
    const cs = feed.channelStats || {};
    const maxVideoViews = videos.reduce((mx, v) => Math.max(mx, Number(v.views || 0)), 0);
    const rssSumViews = videos.reduce((sum, v) => sum + Number(v.views || 0), 0);

    const nextTotalViews = cs.totalViewsLabel || formatCompactPlusStat(rssSumViews);
    const nextBreakoutViews = cs.breakoutViewsLabel || formatCompactPlusStat(maxVideoViews);
    const nextSubscribers = cs.subscribersLabel || '';
    const nextCount = Math.max(data.episodes.length, Number(cs.videoCount || 0));

    if (nextTotalViews && data.channelStats.totalViews !== nextTotalViews) {
      data.channelStats.totalViews = nextTotalViews;
      changed = true;
    }
    if (nextBreakoutViews && data.channelStats.breakoutViews !== nextBreakoutViews) {
      data.channelStats.breakoutViews = nextBreakoutViews;
      changed = true;
    }
    if (cs.breakoutTitle) {
      data.channelStats.breakoutTitle = cs.breakoutTitle;
    }
    if (nextSubscribers && data.channelStats.subscribers !== nextSubscribers) {
      data.channelStats.subscribers = nextSubscribers;
      changed = true;
    }
    if (nextCount && data.channelStats.episodesPublished !== nextCount) {
      data.channelStats.episodesPublished = nextCount;
      changed = true;
    }

    // Keep Partners media kit metrics synchronized in real time
    if (data.partners && Array.isArray(data.partners.metrics)) {
      for (const m of data.partners.metrics) {
        if ((m.key === 'totalViews' || /channel views/i.test(m.label)) && data.channelStats.totalViews) {
          if (m.value !== data.channelStats.totalViews) {
            m.value = data.channelStats.totalViews;
            changed = true;
          }
        } else if ((m.key === 'breakoutViews' || /breakout/i.test(m.label)) && data.channelStats.breakoutViews) {
          if (m.value !== data.channelStats.breakoutViews) {
            m.value = data.channelStats.breakoutViews;
            changed = true;
          }
        } else if ((m.key === 'subscribers' || /subscriber/i.test(m.label)) && data.channelStats.subscribers) {
          if (m.value !== data.channelStats.subscribers) {
            m.value = data.channelStats.subscribers;
            changed = true;
          }
        }
      }
    }

    ytLastSyncAtMs = Date.now();
    ytSyncStatus = {
      state: 'synced',
      count: videos.length,
      newAdded,
      syncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    if (changed || forceRefresh) {
      renderCurrentRoute({ preserveScroll: !forceRefresh });
    }

    if (newAdded > 0 && notifyIfNew) {
      showToast(`Fetched ${newAdded} new YouTube video${newAdded > 1 ? 's' : ''} from @FalseNow!`);
    } else if (forceRefresh && newAdded === 0 && notifyIfNew) {
      showToast(`Live stats updated (${data.channelStats.totalViews} views · ${data.channelStats.subscribers} subscribers).`);
    }
  }

  window.FALSENOW_SYNC = syncYouTubeEpisodes;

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
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      if (!reducedMotion && y < 900) {
        const backdrop = document.querySelector('.hero-backdrop img');
        if (backdrop) {
          backdrop.style.transform = `scale(1.04) translate3d(0, ${(y * 0.08).toFixed(1)}px, 0)`;
        }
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
    const uid = `cap-${Math.random().toString(36).slice(2, 7)}`;
    return `
      <section class="section-block">
        <div class="container">
          <div class="glass-panel capture-shell" data-reveal>
            <div>
              <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>Transmissions Dispatch · Free PDF</span></div>
              <h2 class="section-title">Get the Classified Lore &amp; Physics Dossier</h2>
              <p class="section-desc">
                Enter your email to get premiere alerts every 6 days when Octavian and Vera release a new episode—and unlock the Season 1 PDF Dossier immediately.
              </p>
            </div>
            <div>
              <form class="capture-form js-newsletter-form" novalidate style="align-items:flex-end;">
                <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                <div class="field-group" style="flex:1;min-width:220px;">
                  <label for="${uid}-email" class="field-label">Email address <span class="req-mark" aria-hidden="true">*</span></label>
                  <input id="${uid}-email" type="email" name="email" autocomplete="email" required placeholder="you@domain.com" class="input-dark" aria-label="Email address" aria-describedby="${uid}-err" />
                  <p id="${uid}-err" class="field-error" role="alert"></p>
                </div>
                <button type="submit" class="btn btn-amber btn-lg btn-shimmer">Send &amp; Unlock PDF</button>
              </form>
              <div class="js-dossier-unlocked" style="display:none;margin-top:1rem;">
                <a href="${esc(dossierUrl)}" download="FalseNow-Classified-Lore-Dossier.pdf" class="btn btn-frost btn-sm">
                  Download Classified Dossier (.pdf) ↓
                </a>
              </div>
              <div class="form-compose-host"></div>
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
      attachLiveFieldValidation(form);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateFormFields(form)) return;
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const composeHost = form.parentElement.querySelector('.form-compose-host');
        const email = emailInput ? emailInput.value.trim() : '';

        const originalLabel = submitBtn.textContent;
        const subject = `New @FalseNow Dossier Subscriber: ${email}`;
        const payload = {
          _subject: subject,
          form_type: 'Dossier & Premiere Dispatch Signup',
          subscriber_email: email,
          email
        };
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const result = await sendToOwnerEmail(payload);
          const unlockBox = form.parentElement.querySelector('.js-dossier-unlocked');
          if (unlockBox) unlockBox.style.display = 'block';

          if (result.status === 'sent') {
            form.reset();
            if (composeHost) composeHost.innerHTML = '';
            showToast('Subscribed! Your free PDF Dossier download is unlocked below.');
          } else {
            renderComposeDrawer(
              composeHost,
              subject,
              payload,
              'Your free PDF is unlocked below — send alert to join dispatch',
              `Tap "Send via Gmail" or "Open Mail App" to send your alert request to ${contactEmail}.`
            );
            showToast('PDF Dossier unlocked! Tap Gmail or Mail App below to send your alert.');
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });

    root.querySelectorAll('.js-inquiry-form').forEach((form) => {
      attachLiveFieldValidation(form);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateFormFields(form)) return;
        const submitBtn = form.querySelector('button[type="submit"]');
        const composeHost = form.parentElement.querySelector('.form-compose-host');
        const fd = new FormData(form);
        const mode = String(fd.get('mode') || (fd.get('package') ? 'sponsor' : 'contact'));
        const senderLabel = fd.get('company') || fd.get('name') || fd.get('email') || 'Visitor';

        const subject =
          mode === 'ask'
            ? `[Ask @FalseNow] ${fd.get('topic') || 'Question'} from ${senderLabel}`
            : mode === 'sponsor'
            ? `[Sponsorship Inquiry] ${senderLabel} — ${fd.get('package') || 'Partner'}`
            : `[Studio Contact] Message from ${senderLabel}`;

        const payload = {
          _subject: subject,
          form_type:
            mode === 'ask'
              ? 'Ask Anything (Partners Open Inbox)'
              : mode === 'sponsor'
              ? 'Sponsor / Partnership Inquiry'
              : 'Studio Contact Message'
        };
        fd.forEach((v, k) => {
          if (k !== '_honey' && k !== 'mode') payload[k] = String(v);
        });

        const originalLabel = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
          const result = await sendToOwnerEmail(payload);
          if (result.status === 'sent') {
            form.reset();
            if (composeHost) composeHost.innerHTML = '';
            showToast(`Sent directly to ${contactEmail}. Expect a reply within 48 hours.`);
          } else {
            renderComposeDrawer(
              composeHost,
              subject,
              payload,
              `Your message for ${contactEmail} is ready`,
              'Tap "Send via Gmail" or "Open Mail App" below to send immediately with everything pre-filled.'
            );
            showToast('Message prepared! Tap Gmail or Mail App below to send.');
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
    });

    root.querySelectorAll('.js-copy-email').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(contactEmail);
          btn.textContent = 'Email Copied';
          showToast(`Copied ${contactEmail} to clipboard.`);
        } catch {
          showToast(contactEmail);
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
                <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>01 // Filmography</span></div>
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
                <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>02 // Universe Codex</span></div>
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

        <!-- ASYMMETRIC STUDIO HUB BENTO -->
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head" data-reveal>
              <div>
                <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>03 // Studio Hub</span></div>
                <h2 class="section-title">Downloads, tools &amp; direct inbox</h2>
              </div>
            </div>

            <div class="bento-hub">
              <article class="glass-panel bento-feature" data-reveal style="--stagger:0;">
                <div>
                  <div class="bento-feature-media" style="margin-bottom:1.25rem;">
                    <img src="assets/vault-edition.jpg" alt="FalseNow 4K OLED Wallpaper Pack and Classified Lore PDF Dossier" loading="lazy" />
                  </div>
                  <span class="meta-label amber">The Vault · 100% Free</span>
                  <h3 style="font-size:1.45rem;font-weight:700;margin:0.45rem 0 0.65rem;">${((data.vault && data.vault.wallpapers && data.vault.wallpapers.phones ? data.vault.wallpapers.phones.length : 17) + (data.vault && data.vault.wallpapers && data.vault.wallpapers.desktop ? data.vault.wallpapers.desktop.length : 20))} Wallpapers &amp; Lore PDF</h3>
                  <p style="color:var(--ink-silver);font-size:0.94rem;line-height:1.68;margin:0;">
                    Browse ${(data.vault && data.vault.wallpapers && data.vault.wallpapers.phones ? data.vault.wallpapers.phones.length : 17)} phone &amp; ${(data.vault && data.vault.wallpapers && data.vault.wallpapers.desktop ? data.vault.wallpapers.desktop.length : 20)} desktop Octavian &amp; Vera wallpapers plus the Season 1 Lore &amp; Physics Dossier PDF—zero paywalls.
                  </p>
                </div>
                <a href="#vault" class="btn btn-amber btn-shimmer" style="align-self:flex-start;">Browse Wallpapers &amp; Vault ↓</a>
              </article>

              <div class="bento-stack-col">
                <article class="glass-panel bento-mini-card" data-reveal style="--stagger:1;">
                  <div>
                    <span class="meta-label frost">Partners &amp; Open Inbox</span>
                    <h3 style="font-size:1.25rem;font-weight:600;margin:0.45rem 0 0.55rem;">Sponsor or Ask Anything</h3>
                    <p style="color:var(--ink-silver);font-size:0.92rem;line-height:1.65;margin:0;">
                      Pitch a brand integration to ${esc(data.channelStats.totalViews)} STEM viewers or ask Octavian &amp; Vera creator anything directly by email.
                    </p>
                  </div>
                  <a href="#partners" class="text-link">Open Partners &amp; Ask Anything →</a>
                </article>

                <article class="glass-panel bento-mini-card" data-reveal style="--stagger:2;">
                  <div>
                    <span class="meta-label frost">Studio Stack</span>
                    <h3 style="font-size:1.25rem;font-weight:600;margin:0.45rem 0 0.55rem;">Reading list &amp; production tools</h3>
                    <p style="color:var(--ink-silver);font-size:0.92rem;line-height:1.65;margin:0;">
                      Explore the theoretical physics literature, microphones, and post-production pipeline powering @FalseNow.
                    </p>
                  </div>
                  <a href="#stack" class="text-link">Explore Studio Stack →</a>
                </article>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    const notifyBtn = document.getElementById('home-notify-btn');
    if (notifyBtn) {
      notifyBtn.addEventListener('click', () => {
        openDialog(document.getElementById('notify-modal'), notifyBtn);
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
                <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>Live Feed · ${data.episodes.length} Episodes</span></div>
                <h1 class="section-title">Episodes &amp; Research Dossiers</h1>
                <p class="section-desc">Filter by physics theme or open any film to watch and read the companion breakdown.</p>
              </div>
              <button id="sync-yt-btn" type="button" class="btn btn-glass btn-sm">
                ${ytSyncStatus.state === 'syncing' ? 'Syncing YouTube...' : ytSyncStatus.syncedAt ? `Synced ${esc(ytSyncStatus.syncedAt)} · Refresh ↻` : 'Sync YouTube ↻'}
              </button>
            </div>

            <div class="toolbar">
              <div class="pill-group" role="tablist" aria-label="Episode categories">
                ${cats
                  .map(
                    (c) => `
                  <button type="button" role="tab" aria-selected="${episodeFilter === c ? 'true' : 'false'}" class="pill-btn ${episodeFilter === c ? 'active' : ''}" data-ep-cat="${esc(c)}">${esc(c)}</button>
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

    const syncBtn = document.getElementById('sync-yt-btn');
    if (syncBtn) {
      syncBtn.addEventListener('click', () => {
        syncBtn.disabled = true;
        syncBtn.textContent = 'Checking YouTube...';
        syncYouTubeEpisodes({ forceRefresh: true, notifyIfNew: true });
      });
    }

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

              <aside class="reader-aside">
                <div class="glass-panel" style="padding:1.5rem;">
                  <span class="meta-label amber">Episode Chapters</span>
                  <h2 style="font-size:1.1rem;font-weight:600;margin:0.35rem 0 1rem;">Jump to timestamp</h2>
                  <div class="chapter-list">
                    ${ep.chapters
                      .map(
                        (ch, idx) => `
                      <button type="button" class="chapter-btn ${idx === 0 ? 'is-active' : ''}" data-seek-sec="${ch.seconds}" ${idx === 0 ? 'aria-current="true"' : ''}>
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

    const chapterBtns = stage().querySelectorAll('[data-seek-sec]');
    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        chapterBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.removeAttribute('aria-current');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-current', 'true');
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
  // VIEW 5: THE VAULT (Free Wallpapers: Phones + Desktop & Classified Dossier)
  // --------------------------------------------------------------------------
  function renderVault() {
    const data = D();
    const { freeDownloads, wallpapers, supportNote } = data.vault;
    const phones = (wallpapers && wallpapers.phones) || [];
    const desktop = (wallpapers && wallpapers.desktop) || [];
    const showPhones = vaultWallpaperTab === 'all' || vaultWallpaperTab === 'phones';
    const showDesktop = vaultWallpaperTab === 'all' || vaultWallpaperTab === 'desktop';

    window.FALSENOW_SEO.update({
      title: `The Vault — Free Wallpapers (Phones) & PDF Dossier | ${data.config.handle}`,
      description: 'Download 15 free vertical phone wallpapers from @FalseNow plus the Classified Season 1 Lore & Physics Dossier PDF.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>01 // Free Studio Releases</span></div>
                <h1 class="section-title">The FalseNow Vault</h1>
                <p class="section-desc">Completely free Octavian &amp; Vera wallpapers and the Season One Lore &amp; Physics Dossier PDF—zero paywalls.</p>
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:3.75rem;">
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
                  <div style="display:flex;flex-direction:column;gap:0.75rem;padding-top:0.25rem;margin-top:auto;">
                    <a href="${esc(item.downloadUrl)}" download="${esc(item.downloadFilename)}" class="btn btn-amber btn-shimmer" style="width:100%;">
                      ${esc(item.ctaLabel)}
                    </a>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>

            <!-- WALLPAPERS SHOWCASE: PHONES & DESKTOP -->
            <div class="wallpapers-section">
              <div class="section-head" data-reveal style="margin-bottom:1.75rem;">
                <div>
                  <div class="section-kicker"><span class="kicker-rule" aria-hidden="true"></span><span>02 // Wallpapers</span></div>
                  <h2 class="section-title">Official Wallpaper Library</h2>
                  <p class="section-desc">Filter by device category. Tap any wallpaper to inspect full-screen or save immediately.</p>
                </div>
                <div class="pill-group" role="tablist" aria-label="Wallpaper device categories">
                  <button type="button" role="tab" aria-selected="${vaultWallpaperTab === 'all' ? 'true' : 'false'}" class="pill-btn ${vaultWallpaperTab === 'all' ? 'active' : ''}" data-wp-tab="all">
                    All (${phones.length + desktop.length})
                  </button>
                  <button type="button" role="tab" aria-selected="${vaultWallpaperTab === 'phones' ? 'true' : 'false'}" class="pill-btn ${vaultWallpaperTab === 'phones' ? 'active' : ''}" data-wp-tab="phones">
                    Phones (${phones.length})
                  </button>
                  <button type="button" role="tab" aria-selected="${vaultWallpaperTab === 'desktop' ? 'true' : 'false'}" class="pill-btn ${vaultWallpaperTab === 'desktop' ? 'active' : ''}" data-wp-tab="desktop">
                    Desktop (${desktop.length})
                  </button>
                </div>
              </div>

              ${
                showPhones
                  ? `
                <div style="margin-bottom:3rem;">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.35rem;">
                    <div>
                      <span class="meta-label frost">Vertical 9:16 Edition · ${phones.length} Wallpapers</span>
                      <h3 style="font-size:1.35rem;font-weight:700;margin:0.25rem 0 0;">Phones</h3>
                    </div>
                    <a href="downloads/FalseNow-Phone-Wallpapers-Pack.zip" download="FalseNow-Phone-Wallpapers-Pack.zip" class="btn btn-frost btn-sm">
                      Download All ${phones.length} (.zip) ↓
                    </a>
                  </div>

                  <div class="wallpaper-phones-grid">
                    ${phones
                      .map(
                        (wp, idx) => `
                      <article class="glass-panel wallpaper-phone-card" data-reveal style="--stagger:${idx % 5};">
                        <button type="button" class="wallpaper-phone-media" data-wp-preview="${idx}" aria-label="Preview ${esc(wp.title)}">
                          <img src="${esc(wp.url)}" alt="${esc(wp.title)} — @FalseNow phone wallpaper" loading="lazy" />
                          <span class="wallpaper-zoom-pill">Preview</span>
                        </button>
                        <div class="wallpaper-phone-foot">
                          <div>
                            <h4 class="wallpaper-phone-title">${esc(wp.title)}</h4>
                            <span class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${esc(wp.resolution)}</span>
                          </div>
                          <a href="${esc(wp.url)}" download="${esc(wp.filename)}" class="btn btn-glass btn-sm" style="width:100%;">
                            Download PNG ↓
                          </a>
                        </div>
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              `
                  : ''
              }

              ${
                showDesktop
                  ? `
                <div>
                  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.35rem;">
                    <div>
                      <span class="meta-label amber">Widescreen 16:9 · ${desktop.length} Wallpapers</span>
                      <h3 style="font-size:1.35rem;font-weight:700;margin:0.25rem 0 0;">Desktop</h3>
                    </div>
                    ${
                      desktop.length
                        ? `<a href="downloads/FalseNow-Desktop-Wallpapers-Pack.zip" download="FalseNow-Desktop-Wallpapers-Pack.zip" class="btn btn-amber btn-sm">
                            Download All ${desktop.length} (.zip) ↓
                          </a>`
                        : ''
                    }
                  </div>

                  ${
                    desktop.length
                      ? `<div class="grid-3">
                          ${desktop
                            .map(
                              (wp, idx) => `
                            <article class="glass-panel wallpaper-phone-card" data-reveal style="--stagger:${idx % 3};">
                              <button type="button" class="wallpaper-desktop-media" data-wp-preview="${idx}" data-wp-group="desktop" aria-label="Preview ${esc(wp.title)}">
                                <img src="${esc(wp.url)}" alt="${esc(wp.title)} — @FalseNow desktop wallpaper" loading="lazy" />
                                <span class="wallpaper-zoom-pill">Preview</span>
                              </button>
                              <div class="wallpaper-phone-foot">
                                <div>
                                  <h4 class="wallpaper-phone-title">${esc(wp.title)}</h4>
                                  <span class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${esc(wp.resolution)}</span>
                                </div>
                                <a href="${esc(wp.url)}" download="${esc(wp.filename)}" class="btn btn-glass btn-sm" style="width:100%;">
                                  Download PNG ↓
                                </a>
                              </div>
                            </article>
                          `
                            )
                            .join('')}
                        </div>`
                      : `<div class="glass-panel wallpaper-desktop-empty" data-reveal>
                          <span class="meta-label frost">Coming Soon</span>
                          <p style="color:var(--ink-silver);font-size:0.95rem;margin:0.45rem auto 0;max-width:50ch;">
                            Desktop wallpapers are not added yet—we’ll add widescreen 4K desktop editions here next. All ${phones.length} phone wallpapers are ready to download above.
                          </p>
                        </div>`
                  }
                </div>
              `
                  : ''
              }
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

      <div id="wp-lightbox" class="modal-backdrop" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="wp-lightbox-title">
        <div id="wp-lightbox-card" class="glass-panel wp-lightbox-card">
          <div class="modal-head" style="margin-bottom:0;">
            <span id="wp-lightbox-meta" class="meta-label frost">9:16 Phone Wallpaper</span>
            <button id="wp-lightbox-close" type="button" class="btn btn-glass btn-sm">Close</button>
          </div>
          <div id="wp-lightbox-frame" class="wp-lightbox-frame">
            <img id="wp-lightbox-img" src="" alt="" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;">
            <h3 id="wp-lightbox-title" style="font-size:1.05rem;font-weight:700;margin:0;">Wallpaper</h3>
            <div style="display:flex;gap:0.4rem;">
              <button id="wp-lightbox-prev" type="button" class="btn btn-glass btn-sm" aria-label="Previous wallpaper">←</button>
              <button id="wp-lightbox-next" type="button" class="btn btn-glass btn-sm" aria-label="Next wallpaper">→</button>
            </div>
          </div>
          <a id="wp-lightbox-download" href="#" download class="btn btn-amber btn-shimmer" style="width:100%;">
            Download Original PNG ↓
          </a>
        </div>
      </div>
    `;

    stage()
      .querySelectorAll('[data-wp-tab]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          vaultWallpaperTab = btn.dataset.wpTab || 'all';
          renderVault();
          bindSpotlights(stage());
          initReveals(stage());
        });
      });

    const lb = document.getElementById('wp-lightbox');
    const lbCard = document.getElementById('wp-lightbox-card');
    const lbFrame = document.getElementById('wp-lightbox-frame');
    const lbImg = document.getElementById('wp-lightbox-img');
    const lbTitle = document.getElementById('wp-lightbox-title');
    const lbMeta = document.getElementById('wp-lightbox-meta');
    const lbDl = document.getElementById('wp-lightbox-download');
    const lbClose = document.getElementById('wp-lightbox-close');
    const lbPrev = document.getElementById('wp-lightbox-prev');
    const lbNext = document.getElementById('wp-lightbox-next');
    let activeWpIndex = 0;
    let activeWpGroup = 'phones';

    function updateLightboxContent(index, group = activeWpGroup) {
      const list = group === 'desktop' ? desktop : phones;
      if (!list.length || !lb) return;
      activeWpGroup = group === 'desktop' ? 'desktop' : 'phones';
      const isDesktop = activeWpGroup === 'desktop';
      activeWpIndex = ((index % list.length) + list.length) % list.length;
      const wp = list[activeWpIndex];
      if (lbCard) lbCard.classList.toggle('is-desktop', isDesktop);
      if (lbFrame) lbFrame.classList.toggle('is-desktop', isDesktop);
      lbImg.src = wp.url;
      lbImg.alt = `${wp.title} — @FalseNow ${isDesktop ? 'desktop' : 'phone'} wallpaper`;
      lbTitle.textContent = wp.title;
      lbMeta.textContent = `${isDesktop ? 'Desktop' : 'Phones'} · ${activeWpIndex + 1} / ${list.length} · ${wp.resolution}`;
      lbDl.href = wp.url;
      lbDl.download = wp.filename;
    }

    function openLightbox(index, openerEl = null, group = 'phones') {
      updateLightboxContent(index, group);
      if (lb && !lb.classList.contains('open')) {
        openDialog(lb, openerEl, (dir) => updateLightboxContent(activeWpIndex + dir, activeWpGroup));
      }
    }

    stage()
      .querySelectorAll('[data-wp-preview]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const group = btn.dataset.wpGroup === 'desktop' ? 'desktop' : 'phones';
          openLightbox(Number(btn.dataset.wpPreview || 0), btn, group);
        });
      });

    if (lbClose) lbClose.addEventListener('click', () => closeDialog(lb));
    if (lbPrev) lbPrev.addEventListener('click', () => updateLightboxContent(activeWpIndex - 1, activeWpGroup));
    if (lbNext) lbNext.addEventListener('click', () => updateLightboxContent(activeWpIndex + 1, activeWpGroup));
    if (lb) {
      lb.addEventListener('click', (e) => {
        if (e.target === lb) closeDialog(lb);
      });
    }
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
  // VIEW 7: PARTNERS, SPONSORSHIPS & ASK ANYTHING (Zero Ads)
  // --------------------------------------------------------------------------
  function renderPartners() {
    const data = D();
    const p = data.partners;
    const ask = p.askAnything;
    const isAsk = partnerFormMode === 'ask';

    window.FALSENOW_SEO.update({
      title: `Partners & Ask Anything — ${data.config.handle}`,
      description: 'Partner with @FalseNow or ask anything directly via email to sahilsahilimtiyaz@gmail.com.'
    });

    stage().innerHTML = `
      <div class="view-enter">
        <section class="section-block" style="border-bottom:0;">
          <div class="container">
            <div class="section-head">
              <div>
                <div class="section-kicker">
                  <span class="kicker-rule" aria-hidden="true"></span>
                  <span>Media Kit · ${ytSyncStatus.syncedAt ? `Live @FalseNow (${esc(ytSyncStatus.syncedAt)})` : 'Live @FalseNow Telemetry'}</span>
                </div>
                <h1 class="section-title">Partner with @FalseNow</h1>
                <p class="section-desc">Sponsor high-retention theoretical physics &amp; AI cinema dialogues—or use Ask Anything to write directly by email.</p>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
                <button id="partners-sync-btn" type="button" class="btn btn-glass btn-sm">
                  ${ytSyncStatus.state === 'syncing' ? 'Syncing Stats...' : 'Refresh Live Stats ↻'}
                </button>
                <button type="button" data-jump-form="sponsor" class="btn btn-amber btn-lg btn-shimmer">Sponsor @FalseNow</button>
                <button type="button" data-jump-form="ask" class="btn btn-frost btn-lg">Ask Anything</button>
              </div>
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

            <div class="glass-panel ask-banner-card" data-reveal>
              <div style="max-width:60ch;">
                <span class="meta-label frost">${esc(ask.kicker)}</span>
                <h2 style="font-size:1.35rem;font-weight:700;margin:0.35rem 0 0.45rem;">${esc(ask.title)}</h2>
                <p style="color:var(--ink-silver);font-size:0.94rem;line-height:1.65;margin:0;">${esc(ask.description)}</p>
              </div>
              <button type="button" data-jump-form="ask" class="btn btn-frost btn-lg">${esc(ask.ctaLabel)} →</button>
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
                  <button
                    type="button"
                    data-jump-form="sponsor"
                    data-package="${esc(pkg.name)}"
                    class="btn ${pkg.featured ? 'btn-amber btn-shimmer' : 'btn-glass'}"
                    style="width:100%;"
                  >
                    Inquire About ${esc(pkg.name)}
                  </button>
                </article>
              `
                )
                .join('')}
            </div>

            <div id="sponsor-inquiry" class="glass-panel" data-reveal style="padding:clamp(1.75rem,3.5vw,2.75rem);">
              <div class="mode-switcher" role="tablist" aria-label="Choose inquiry mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected="${!isAsk}"
                  data-partner-mode="sponsor"
                  class="mode-tab ${!isAsk ? 'active' : ''}"
                >
                  Sponsorship Inquiry
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected="${isAsk}"
                  data-partner-mode="ask"
                  class="mode-tab ${isAsk ? 'active ask-active' : ''}"
                >
                  Ask Anything
                </button>
              </div>

              <span class="meta-label ${isAsk ? 'frost' : 'amber'}">${isAsk ? 'Direct Note · Open to Everyone' : 'Direct Booking'}</span>
              <h2 style="font-size:1.55rem;font-weight:700;margin:0.4rem 0 0.55rem;">
                ${isAsk ? 'Ask @FalseNow anything' : 'Sponsorship inquiry'}
              </h2>
              <p style="color:var(--ink-silver);font-size:0.94rem;margin:0 0 1.5rem;">
                ${
                  isAsk
                    ? `Send a physics question, episode topic suggestion, collaboration idea, or feedback straight to `
                    : `Brand partnership inquiries go directly to `
                }<a href="mailto:${esc(data.config.contactEmail)}" style="color:var(--frost);text-decoration:underline;">${esc(data.config.contactEmail)}</a>.
              </p>

              <form class="js-inquiry-form" novalidate style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;">
                <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                <input type="hidden" name="mode" value="${esc(partnerFormMode)}" />
                <div class="form-error-summary" role="alert" tabindex="-1" style="grid-column:1/-1;"></div>

                ${
                  isAsk
                    ? `
                  <div class="field-group">
                    <label for="ask-name" class="field-label">Name or @handle</label>
                    <input id="ask-name" name="name" type="text" autocomplete="name" placeholder="Name or @handle (optional)" class="input-dark" aria-describedby="ask-name-err" />
                    <p id="ask-name-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="ask-email" class="field-label">Email <span class="req-mark" aria-hidden="true">*</span></label>
                    <input id="ask-email" name="email" type="email" autocomplete="email" required placeholder="you@domain.com" class="input-dark" aria-describedby="ask-email-err" />
                    <p id="ask-email-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="ask-topic" class="field-label">Topic</label>
                    <select id="ask-topic" name="topic" class="input-dark">
                      ${ask.topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field-group" style="grid-column:1/-1;">
                    <label for="ask-message" class="field-label">Your question or note <span class="req-mark" aria-hidden="true">*</span></label>
                    <textarea id="ask-message" name="message" rows="4" required placeholder="Ask a question, suggest an episode topic, or tell me anything..." class="input-dark" aria-describedby="ask-message-err"></textarea>
                    <p id="ask-message-err" class="field-error" role="alert"></p>
                  </div>
                  <div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
                    <button type="submit" class="btn btn-frost btn-lg">Send Message to @FalseNow</button>
                  </div>
                `
                    : `
                  <div class="field-group">
                    <label for="partner-company" class="field-label">Company or brand <span class="req-mark" aria-hidden="true">*</span></label>
                    <input id="partner-company" name="company" type="text" autocomplete="organization" required placeholder="Acme Labs" class="input-dark" aria-describedby="partner-company-err" />
                    <p id="partner-company-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="partner-email" class="field-label">Work email <span class="req-mark" aria-hidden="true">*</span></label>
                    <input id="partner-email" name="email" type="email" autocomplete="email" required placeholder="name@company.com" class="input-dark" aria-describedby="partner-email-err" />
                    <p id="partner-email-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="partner-package-select" class="field-label">Sponsorship tier</label>
                    <select id="partner-package-select" name="package" class="input-dark">
                      <option value="Mid-Roll Episode Integration">Mid-Roll Episode Integration</option>
                      <option value="Dedicated Episode Partner">Dedicated Episode Partner</option>
                      <option value="Site & Dispatch Feature">Site &amp; Dispatch Feature</option>
                      <option value="Ask Anything / Custom Message">Ask Anything / Custom Message</option>
                    </select>
                  </div>
                  <div class="field-group" style="grid-column:1/-1;">
                    <label for="partner-message" class="field-label">Campaign details <span class="req-mark" aria-hidden="true">*</span></label>
                    <textarea id="partner-message" name="message" rows="3" required placeholder="Target launch dates, product link, and campaign objectives..." class="input-dark" aria-describedby="partner-message-err"></textarea>
                    <p id="partner-message-err" class="field-error" role="alert"></p>
                  </div>
                  <div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
                    <button type="submit" class="btn btn-amber btn-lg btn-shimmer">Send Sponsorship Inquiry</button>
                    <button type="button" data-partner-mode="ask" class="btn btn-glass">Or Ask Anything →</button>
                  </div>
                `
                }
              </form>

              <div class="form-compose-host"></div>

              <div class="direct-inbox-bar">
                <span>Direct studio inbox: <strong style="color:var(--ink-white);">${esc(data.config.contactEmail)}</strong></span>
                <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
                  <button type="button" class="btn btn-glass btn-sm js-copy-email">Copy Email</button>
                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(data.config.contactEmail)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-glass btn-sm"
                  >
                    Open Gmail ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    const scrollToForm = (focusFieldSelector) => {
      const box = document.getElementById('sponsor-inquiry');
      if (box) {
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        const target = focusFieldSelector ? document.querySelector(focusFieldSelector) : null;
        if (target) target.focus({ preventScroll: true });
      }, 280);
    };

    stage()
      .querySelectorAll('[data-partner-mode]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.partnerMode;
          if (nextMode && nextMode !== partnerFormMode) {
            partnerFormMode = nextMode;
            renderPartners();
            bindForms(stage());
            bindSpotlights(stage());
            initReveals(stage());
            scrollToForm(nextMode === 'ask' ? '#sponsor-inquiry textarea' : '#sponsor-inquiry input[name="company"]');
          }
        });
      });

    stage()
      .querySelectorAll('[data-jump-form]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetMode = btn.dataset.jumpForm || 'sponsor';
          const pkgName = btn.dataset.package || '';
          const changed = targetMode !== partnerFormMode;
          partnerFormMode = targetMode;

          if (changed) {
            renderPartners();
            bindForms(stage());
            bindSpotlights(stage());
            initReveals(stage());
          }

          if (pkgName) {
            const sel = document.getElementById('partner-package-select');
            if (sel) {
              const opt = Array.from(sel.options).find((o) => o.value === pkgName || o.textContent.trim() === pkgName);
              if (opt) sel.value = opt.value;
            }
          }

          scrollToForm(targetMode === 'ask' ? '#sponsor-inquiry textarea' : '#sponsor-inquiry input[name="company"]');
        });
      });

    const pSyncBtn = document.getElementById('partners-sync-btn');
    if (pSyncBtn) {
      pSyncBtn.addEventListener('click', () => {
        pSyncBtn.disabled = true;
        pSyncBtn.textContent = 'Syncing Stats...';
        syncYouTubeEpisodes({ forceRefresh: true, notifyIfNew: true });
      });
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 8: POLICY, ABOUT & CONTACT SUITE
  // --------------------------------------------------------------------------
  function renderPolicyPage(key) {
    const data = D();
    const policies = data.policies;
    const isContact = key === 'contact';
    const rawDoc = isContact
      ? {
          title: 'Contact @FalseNow',
          paragraphs: [
            `For sponsorships, licensing, press, or viewer questions, reach the studio directly at ${data.config.contactEmail} or submit the form below.`
          ]
        }
      : policies[key] || policies.about;

    const doc =
      key === 'about'
        ? {
            ...rawDoc,
            paragraphs: [
              rawDoc.paragraphs[0],
              rawDoc.paragraphs[1],
              `To date, ${data.config.handle} has generated ${data.channelStats.totalViews} total views and ${data.channelStats.subscribers} subscribers across ${data.episodes.length} original episodes, led by its breakout film (“${data.channelStats.breakoutTitle || "Humans Weren't the First Civilization on Earth"}”, ${data.channelStats.breakoutViews || '248K+'} views). New episodes premiere every 6 days on YouTube.`
            ]
          }
        : rawDoc;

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
                <form class="js-inquiry-form" novalidate style="display:flex;flex-direction:column;gap:0.9rem;margin-top:1.75rem;">
                  <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off" />
                  <input type="hidden" name="mode" value="contact" />
                  <div class="form-error-summary" role="alert" tabindex="-1"></div>
                  <div class="field-group">
                    <label for="contact-name" class="field-label">Your name <span class="req-mark" aria-hidden="true">*</span></label>
                    <input id="contact-name" name="name" type="text" autocomplete="name" required placeholder="Your name" class="input-dark" aria-describedby="contact-name-err" />
                    <p id="contact-name-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="contact-email" class="field-label">Your email <span class="req-mark" aria-hidden="true">*</span></label>
                    <input id="contact-email" name="email" type="email" autocomplete="email" required placeholder="you@domain.com" class="input-dark" aria-describedby="contact-email-err" />
                    <p id="contact-email-err" class="field-error" role="alert"></p>
                  </div>
                  <div class="field-group">
                    <label for="contact-message" class="field-label">Message <span class="req-mark" aria-hidden="true">*</span></label>
                    <textarea id="contact-message" name="message" rows="4" required placeholder="Your message for @FalseNow..." class="input-dark" aria-describedby="contact-message-err"></textarea>
                    <p id="contact-message-err" class="field-error" role="alert"></p>
                  </div>
                  <button type="submit" class="btn btn-amber btn-lg btn-shimmer" style="align-self:flex-start;">Send Message</button>
                </form>
                <div class="form-compose-host"></div>
                <div class="direct-inbox-bar">
                  <span>Email: <strong style="color:var(--ink-white);">${esc(data.config.contactEmail)}</strong></span>
                  <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
                    <button type="button" class="btn btn-glass btn-sm js-copy-email">Copy Email</button>
                    <a
                      href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(data.config.contactEmail)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn btn-glass btn-sm"
                    >
                      Open Gmail ↗
                    </a>
                  </div>
                </div>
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
      const active = el.dataset.route === routeBase;
      el.classList.toggle('active', active);
      if (active) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    });
  }

  function renderCurrentRoute({ preserveScroll = false } = {}) {
    if (preserveScroll && stage().querySelector('.yt-facade iframe')) {
      return;
    }
    const prevY = preserveScroll ? window.scrollY || 0 : 0;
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
    window.scrollTo({ top: prevY, behavior: 'auto' });
  }

  let hasRenderedOnce = false;
  function router() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hasRenderedOnce && !reduced && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => renderCurrentRoute());
    } else {
      renderCurrentRoute();
    }
    hasRenderedOnce = true;
  }

  function initGlobalShell() {
    const data = D();
    document.getElementById('footer-disclosure').textContent = data.policies.aiAndAffiliateDisclosure;
    document.getElementById('header-yt-subscribe').href = data.config.youtubeSubscribeUrl;

    const modal = document.getElementById('notify-modal');
    const closeBtn = document.getElementById('close-notify-btn');
    const notifyForm = document.getElementById('notify-form');
    const modalComposeHost = document.getElementById('notify-compose-fallback');

    const closeModal = () => {
      closeDialog(modal);
      if (modalComposeHost) modalComposeHost.innerHTML = '';
    };

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    attachLiveFieldValidation(notifyForm);
    notifyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateFormFields(notifyForm)) return;
      const email = notifyForm.querySelector('input[type="email"]').value.trim();
      const btn = notifyForm.querySelector('button[type="submit"]');
      if (!email) return;

      const orig = btn.textContent;
      const subject = `New @FalseNow Premiere Alert Subscriber: ${email}`;
      const payload = {
        _subject: subject,
        form_type: 'Premiere Drop Alert',
        subscriber_email: email,
        email
      };
      btn.disabled = true;
      btn.textContent = 'Preparing...';
      try {
        const result = await sendToOwnerEmail(payload);
        if (result.status === 'sent') {
          closeModal();
          notifyForm.reset();
          showToast(`Premiere alert registered for ${email}.`);
        } else {
          renderComposeDrawer(
            modalComposeHost,
            subject,
            payload,
            `Ready to register ${email}`,
            `Tap "Send via Gmail" or "Open Mail App" to send your alert request to ${data.config.contactEmail}.`
          );
          showToast('Tap Gmail or Mail App below to send your alert.');
        }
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
    syncYouTubeEpisodes({ notifyIfNew: true });

    setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncYouTubeEpisodes({ forceRefresh: false, notifyIfNew: false });
      }
    }, 90 * 1000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - ytLastSyncAtMs > 60 * 1000) {
        syncYouTubeEpisodes({ forceRefresh: true, notifyIfNew: false });
      }
    });
  });
})();
