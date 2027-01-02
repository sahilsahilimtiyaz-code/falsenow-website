/* ==========================================================================
   FalseNow Observatory — Core utilities, icons, dialogs, forms, players
   ========================================================================== */

(function () {
  'use strict';

  const FN = (window.FN = window.FN || {});

  FN.D = function () {
    return window.FALSENOW_DATA;
  };

  FN.esc = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const esc = FN.esc;

  FN.q = (sel, root) => (root || document).querySelector(sel);
  FN.qa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     Icons
     ------------------------------------------------------------------------ */

  const ICONS = {
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M5 20h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.6 4.2 4.2L19 7.4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/>',
    spark: '<path d="m12 3 1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    volume: '<path d="M5 10v4h3l4 3.5V6.5L8 10z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    expand: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'
  };

  FN.icon = function (name, size, className) {
    const paths = ICONS[name] || '';
    return (
      '<svg class="' + (className || '') + '" width="' + (size || 16) + '" height="' + (size || 16) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      '</svg>'
    );
  };

  /* ------------------------------------------------------------------------
     YouTube thumbnails & facade player
     ------------------------------------------------------------------------ */

  FN.thumbHigh = (id) => 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
  FN.thumbFallback = (id) => 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';

  FN.thumbImg = function (ep, options) {
    const opts = options || {};
    const cls = opts.className ? ' class="' + esc(opts.className) + '"' : '';
    const loading = opts.eager ? 'eager' : 'lazy';
    return (
      '<img src="' + FN.thumbHigh(ep.id) + '" alt="' + esc(ep.title) + '"' + cls +
      ' loading="' + loading + '" decoding="async" data-thumb-fallback="' + FN.thumbFallback(ep.id) + '">'
    );
  };

  // Fallback thumbnail handling without inline event handlers.
  document.addEventListener(
    'error',
    function (e) {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.thumbFallback) return;
      const fallback = img.dataset.thumbFallback;
      delete img.dataset.thumbFallback;
      img.src = fallback;
    },
    true
  );

  FN.facadeMarkup = function (ep, options) {
    const opts = options || {};
    return (
      '<div class="yt-facade" data-yt-id="' + esc(ep.id) + '" data-yt-title="' + esc(ep.title) +
      '" role="button" tabindex="0" aria-label="Play ' + esc(ep.title) + '">' +
      FN.thumbImg(ep, { eager: !!opts.eager }) +
      '<span class="yt-play" aria-hidden="true">' + FN.icon('play', 24) + '</span>' +
      '<span class="yt-duration">' + esc(ep.duration) + '</span>' +
      '</div>'
    );
  };

  FN.mountYouTubeIframe = function (facadeEl, startSeconds) {
    if (!facadeEl) return;
    const id = facadeEl.dataset.ytId;
    const title = facadeEl.dataset.ytTitle || 'FalseNow Episode';
    const sec = Math.max(0, Math.floor(Number(startSeconds) || 0));
    const start = sec > 0 ? '&start=' + sec : '';
    const oldIframe = facadeEl.querySelector('iframe');
    if (oldIframe) oldIframe.remove();
    const iframe = document.createElement('iframe');
    iframe.src =
      'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + start;
    iframe.title = title;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    facadeEl.innerHTML = '';
    facadeEl.appendChild(iframe);
    facadeEl.removeAttribute('role');
    facadeEl.removeAttribute('tabindex');
    facadeEl.style.cursor = 'default';
  };

  FN.bindFacades = function (root) {
    FN.qa('.yt-facade', root).forEach(function (el) {
      if (el.dataset.bound === '1') return;
      el.dataset.bound = '1';
      const trigger = function () {
        if (!el.querySelector('iframe')) FN.mountYouTubeIframe(el, 0);
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  let toastTimer = null;
  FN.toast = function (message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 4200);
  };

  /* ------------------------------------------------------------------------
     Dialogs (notify modal & wallpaper lightbox)
     ------------------------------------------------------------------------ */

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  FN.getFocusable = function (root) {
    return FN.qa(FOCUSABLE, root).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length;
    });
  };

  FN.openDialog = function (modal, opener) {
    if (!modal) return;
    modal._opener = opener || document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const focusFirst = function () {
      const target =
        modal.querySelector('input:not([type="hidden"]):not(.hp-field), textarea') ||
        modal.querySelector('.modal-close') ||
        modal;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    };
    setTimeout(focusFirst, 80);
    // Some browsers ignore focus while the dialog is still transitioning in.
    setTimeout(function () {
      if (modal.classList.contains('open') && document.activeElement === modal._opener) focusFirst();
    }, 380);
  };

  FN.closeDialog = function (modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
    const opener = modal._opener;
    if (opener && typeof opener.focus === 'function') {
      setTimeout(function () {
        opener.focus({ preventScroll: true });
      }, 60);
    }
  };

  document.addEventListener('keydown', function (e) {
    const openModal = document.querySelector('.modal.open');
    if (!openModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      if (typeof FN.onBeforeLightboxClose === 'function' && openModal.id === 'lightbox') {
        FN.onBeforeLightboxClose();
      }
      FN.closeDialog(openModal);
      return;
    }

    if (e.key === 'Tab') {
      const items = FN.getFocusable(openModal);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Form validation
     ------------------------------------------------------------------------ */

  function fieldLabel(field) {
    if (field.id) {
      const label = document.querySelector('label[for="' + field.id + '"]');
      if (label) return label.textContent.replace('*', '').trim();
    }
    return field.getAttribute('aria-label') || field.getAttribute('placeholder') || 'this field';
  }

  function errorTarget(field) {
    const described = field.getAttribute('aria-describedby');
    if (described) {
      const byId = document.getElementById(described.split(/\s+/)[0]);
      if (byId) return byId;
    }
    const wrapper = field.closest('.field') || field.parentElement;
    return wrapper ? wrapper.querySelector('.field-error') : null;
  }

  FN.setFieldError = function (field, message) {
    const target = errorTarget(field);
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (target) target.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (target) target.textContent = '';
    }
  };

  FN.getFieldError = function (field) {
    const value = String(field.value || '').trim();
    const type = field.getAttribute('type');
    if (field.required && !value) {
      const label = fieldLabel(field).toLowerCase().replace(/^your\s+/, '');
      return 'Please add your ' + label + '.';
    }
    if (type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return 'Enter a valid email address.';
    }
    if (field.hasAttribute('minlength') && value.length < Number(field.getAttribute('minlength'))) {
      return 'Please add at least ' + field.getAttribute('minlength') + ' characters.';
    }
    return '';
  };

  FN.attachLiveValidation = function (form) {
    if (!form || form.dataset.validationBound === '1') return;
    form.dataset.validationBound = '1';
    FN.qa('input:not([type="hidden"]):not([name="_honey"]), textarea, select', form).forEach(function (field) {
      field.addEventListener('blur', function () {
        if (!field.value && !field.hasAttribute('aria-invalid')) return;
        FN.setFieldError(field, FN.getFieldError(field));
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') FN.setFieldError(field, '');
      });
      field.addEventListener('change', function () {
        if (field.getAttribute('aria-invalid') === 'true') FN.setFieldError(field, '');
      });
    });
  };

  FN.validateForm = function (form) {
    let firstInvalid = null;
    const invalid = [];
    FN.qa('input:not([type="hidden"]):not([type="submit"]):not([name="_honey"]), textarea, select', form).forEach(
      function (field) {
        if (field.disabled || field.type === 'submit' || field.type === 'button') return;
        const message = FN.getFieldError(field);
        FN.setFieldError(field, message);
        if (message) {
          invalid.push({ field: field, message: message });
          if (!firstInvalid) firstInvalid = field;
        }
      }
    );
    const summary = form.querySelector('.form-error-summary');
    if (summary) {
      summary.innerHTML = invalid.length
        ? 'Please check ' + invalid.length + ' field' + (invalid.length > 1 ? 's' : '') + ' before sending.'
        : '';
    }
    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      return false;
    }
    return true;
  };

  /* ------------------------------------------------------------------------
     Email delivery (Web3Forms → Formspree → user's mail app)
     ------------------------------------------------------------------------ */

  FN.sendToOwnerEmail = async function (payload) {
    const cfg = FN.D().config;
    const body = Object.assign({}, payload);

    if (cfg.web3formsAccessKey) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(Object.assign({ access_key: cfg.web3formsAccessKey }, body))
        });
        const json = await res.json().catch(function () { return {}; });
        if (res.ok && json && json.success !== false) return { status: 'sent' };
      } catch (err) {
        /* fall through to next delivery option */
      }
    }

    if (cfg.formspreeEndpoint) {
      try {
        const res = await fetch(cfg.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body)
        });
        if (res.ok) return { status: 'sent' };
      } catch (err) {
        /* fall through */
      }
    }

    return { status: 'manual' };
  };

  function prettyKey(key) {
    return String(key)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  FN.buildComposeLinks = function (subject, payload) {
    const to = FN.D().config.contactEmail;
    const lines = Object.keys(payload)
      .filter(function (key) { return !['_subject', '_honey', 'access_key', 'form_type'].includes(key); })
      .map(function (key) { return prettyKey(key) + ': ' + payload[key]; });
    const bodyText = lines.join('\n') + '\n\n— Sent from FalseNow Observatory';
    return {
      to: to,
      subject: subject,
      bodyText: bodyText,
      gmailUrl:
        'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) +
        '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText),
      mailtoUrl: 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText)
    };
  };

  FN.renderCompose = function (host, subject, payload, title, copy) {
    if (!host) return;
    const links = FN.buildComposeLinks(subject, payload);
    host.innerHTML =
      '<div class="compose-box">' +
      '<strong>' + esc(title) + '</strong>' +
      '<p>' + esc(copy) + '</p>' +
      '<div class="compose-actions">' +
      '<a href="' + links.gmailUrl + '" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">Send via Gmail ' + FN.icon('arrowUpRight', 13) + '</a>' +
      '<a href="' + links.mailtoUrl + '" class="btn btn-ghost btn-sm">Open Mail App</a>' +
      '<button type="button" class="btn btn-ghost btn-sm js-copy-compose">Copy message</button>' +
      '</div></div>';

    const copyBtn = host.querySelector('.js-copy-compose');
    if (copyBtn) {
      copyBtn.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText('To: ' + links.to + '\nSubject: ' + links.subject + '\n\n' + links.bodyText);
          copyBtn.textContent = 'Copied';
          FN.toast('Message copied to clipboard.');
        } catch (err) {
          FN.toast('Copy failed. Select the fields and copy them manually.');
        }
      });
    }
  };

  function showSuccess(host, message) {
    if (!host) return;
    host.innerHTML =
      '<div class="success-note">' + FN.icon('check', 16) + '<span>' + esc(message) + '</span></div>';
  }

  function setLoading(btn, loading, label) {
    if (!btn) return;
    if (loading) {
      btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = label || 'Sending…';
    } else {
      btn.disabled = false;
      if (btn.dataset.originalHtml) {
        btn.innerHTML = btn.dataset.originalHtml;
        delete btn.dataset.originalHtml;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Newsletter forms (dispatch + notify modal)
     ------------------------------------------------------------------------ */

  FN.bindNewsletterForms = function (root) {
    FN.qa('.js-newsletter-form', root).forEach(function (form) {
      if (form.dataset.bound === '1') return;
      form.dataset.bound = '1';
      FN.attachLiveValidation(form);

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!FN.validateForm(form)) return;

        const emailInput = form.querySelector('input[type="email"]');
        const btn = form.querySelector('button[type="submit"]');
        const email = emailInput ? emailInput.value.trim() : '';
        const card = form.closest('.capture-form-card') || form.parentElement;
        const unlockBox = card ? card.querySelector('.js-dossier-unlocked') : null;
        const composeHost = card ? card.querySelector('.form-compose-host') : null;

        const subject = 'New @FalseNow Dossier Subscriber: ' + email;
        const payload = {
          _subject: subject,
          form_type: 'Dossier & Premiere Dispatch Signup',
          subscriber_email: email,
          email: email
        };

        setLoading(btn, true, 'Sending…');
        const result = await FN.sendToOwnerEmail(payload);
        setLoading(btn, false);

        if (unlockBox) unlockBox.classList.add('is-visible');

        if (result.status === 'sent') {
          form.reset();
          if (composeHost) composeHost.innerHTML = '';
          showSuccess(composeHost, 'You are on the list. Your free PDF Dossier is unlocked below.');
          FN.toast('Subscribed. Your free PDF Dossier is unlocked below.');
        } else {
          FN.renderCompose(
            composeHost,
            subject,
            payload,
            'Your free PDF is unlocked below — send the alert to join the dispatch',
            'Tap "Send via Gmail" or "Open Mail App" to send your alert request to ' + FN.D().config.contactEmail + '.'
          );
          FN.toast('PDF Dossier unlocked. Send the alert with Gmail or your mail app.');
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     Inquiry forms (partners, ask anything, contact)
     ------------------------------------------------------------------------ */

  FN.bindInquiryForms = function (root) {
    FN.qa('.js-inquiry-form', root).forEach(function (form) {
      if (form.dataset.bound === '1') return;
      form.dataset.bound = '1';
      FN.attachLiveValidation(form);

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!FN.validateForm(form)) return;

        const submitBtn = form.querySelector('button[type="submit"]');
        const fd = new FormData(form);
        const mode = String(fd.get('mode') || (fd.get('package') ? 'sponsor' : 'contact'));
        const senderLabel = fd.get('company') || fd.get('name') || fd.get('email') || 'Visitor';

        let subject;
        if (mode === 'ask') subject = '[Ask @FalseNow] ' + (fd.get('topic') || 'Question') + ' from ' + senderLabel;
        else if (mode === 'sponsor') subject = '[Sponsorship Inquiry] ' + senderLabel + ' — ' + (fd.get('package') || 'Partner');
        else subject = '[Studio Contact] Message from ' + senderLabel;

        const payload = {
          _subject: subject,
          form_type:
            mode === 'ask'
              ? 'Ask Anything (Partners Open Inbox)'
              : mode === 'sponsor'
                ? 'Sponsor / Partnership Inquiry'
                : 'Studio Contact Message'
        };
        fd.forEach(function (value, key) {
          if (key !== '_honey' && key !== 'mode') payload[key] = String(value);
        });

        const host = form.parentElement;
        const composeHost = host ? host.querySelector('.form-compose-host') : null;
        const statusHost = host ? host.querySelector('.form-status') : null;
        if (composeHost) composeHost.innerHTML = '';
        if (statusHost) statusHost.innerHTML = '';

        setLoading(submitBtn, true, 'Sending…');
        const result = await FN.sendToOwnerEmail(payload);
        setLoading(submitBtn, false);

        if (result.status === 'sent') {
          form.reset();
          if (statusHost) showSuccess(statusHost, 'Message sent to ' + FN.D().config.contactEmail + '. Expect a reply within 48 hours.');
          FN.toast('Sent directly to ' + FN.D().config.contactEmail + '.');
        } else {
          FN.renderCompose(
            composeHost,
            subject,
            payload,
            'Your message for ' + FN.D().config.contactEmail + ' is ready',
            'Tap "Send via Gmail" or "Open Mail App" to send immediately with everything pre-filled.'
          );
          FN.toast('Message prepared. Send it with Gmail or your mail app.');
        }
      });
    });
  };

  FN.bindCopyEmail = function (root) {
    const email = FN.D().config.contactEmail;
    FN.qa('.js-copy-email', root).forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(email);
          const original = btn.textContent;
          btn.textContent = 'Email Copied';
          FN.toast('Copied ' + email + ' to clipboard.');
          setTimeout(function () { btn.textContent = original; }, 2000);
        } catch (err) {
          FN.toast(email);
        }
      });
    });
  };

  FN.bindAllForms = function (root) {
    FN.bindNewsletterForms(root);
    FN.bindInquiryForms(root);
    FN.bindCopyEmail(root);
  };

  /* ------------------------------------------------------------------------
     Scroll reveals & spotlight hovers
     ------------------------------------------------------------------------ */

  let revealObserver = null;

  FN.initReveals = function (root) {
    const items = FN.qa('[data-reveal]', root).filter(function (el) {
      return el.dataset.revealBound !== '1';
    });
    if (!items.length) return;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.dataset.revealBound = '1';
        el.classList.add('revealed');
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: '0px 0px -36px 0px' }
      );
    }

    items.forEach(function (el) {
      el.dataset.revealBound = '1';
      revealObserver.observe(el);
    });
  };

  FN.bindSpotlights = function (root) {
    FN.qa('.spot', root).forEach(function (panel) {
      if (panel.dataset.spotBound === '1') return;
      panel.dataset.spotBound = '1';
      panel.addEventListener('pointermove', function (e) {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', (e.clientX - rect.left).toFixed(1) + 'px');
        panel.style.setProperty('--my', (e.clientY - rect.top).toFixed(1) + 'px');
      });
    });
  };
})();
