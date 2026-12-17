/* CX Khaleej landing page — behaviour. No dependencies. */
(function () {
  'use strict';

  var CFG = window.CXK_CONFIG || {};
  var CONTACT = 'raluca@cx-khaleej.org';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
   * Analytics: Plausible (cookieless) or GA4 (after cookie consent)
   * ------------------------------------------------------------------ */
  var Analytics = (function () {
    var a = CFG.analytics || {};
    var provider = (a.provider || '').toLowerCase();
    var queue = [];
    var ready = false;

    function loadScript(src, attrs) {
      var s = document.createElement('script');
      s.async = true; s.src = src;
      Object.keys(attrs || {}).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      document.head.appendChild(s);
    }

    function startPlausible() {
      if (!a.domain) return;
      window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
      loadScript('https://plausible.io/js/script.js', { 'data-domain': a.domain });
      ready = true; flush();
    }

    function startGA4() {
      if (!a.measurementId) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', a.measurementId, { anonymize_ip: true });
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(a.measurementId));
      ready = true; flush();
    }

    function send(name, props) {
      if (provider === 'plausible' && window.plausible) window.plausible(name, { props: props || {} });
      else if (provider === 'ga4' && window.gtag) window.gtag('event', name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), props || {});
    }
    function flush() { while (queue.length) send.apply(null, queue.shift()); }

    function initCookieNotice() {
      var box = $('[data-cookie]');
      var KEY = 'cxk_cookie_choice';
      var choice = null;
      try { choice = localStorage.getItem(KEY); } catch (e) {}
      if (choice === 'accepted') { startGA4(); return; }
      if (choice === 'declined' || !box) return;
      box.hidden = false;
      $('[data-cookie-accept]', box).addEventListener('click', function () {
        try { localStorage.setItem(KEY, 'accepted'); } catch (e) {}
        box.hidden = true; startGA4();
      });
      $('[data-cookie-decline]', box).addEventListener('click', function () {
        try { localStorage.setItem(KEY, 'declined'); } catch (e) {}
        box.hidden = true; queue.length = 0;
      });
    }

    return {
      init: function () {
        if (provider === 'plausible') startPlausible();
        else if (provider === 'ga4' && a.measurementId) initCookieNotice();
      },
      track: function (name, props) {
        if (ready) send(name, props); else if (provider) queue.push([name, props]);
      }
    };
  })();

  /* ------------------------------------------------------------------
   * Header: transparent over the hero, solid once the page scrolls
   * ------------------------------------------------------------------ */
  function initHeader() {
    var header = $('[data-header]');
    var hero = $('.hero');
    if (!header) return;
    var update = function () {
      var limit = hero ? hero.offsetHeight - header.offsetHeight - 40 : 40;
      header.classList.toggle('is-solid', window.scrollY > Math.max(40, limit));
    };
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------
   * "Request an invitation" buttons: track, scroll, move focus
   * ------------------------------------------------------------------ */
  function initCtas() {
    $$('[data-cta]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        Analytics.track('Request invitation click', { location: btn.getAttribute('data-cta') });
        var target = document.getElementById('request');
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        var heading = $('#request-title');
        if (heading) setTimeout(function () { heading.focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
        if (history.replaceState) history.replaceState(null, '', '#request');
      });
    });
  }

  /* ------------------------------------------------------------------
   * Scroll reveal
   * ------------------------------------------------------------------ */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
   * Legal links (supplied by the team)
   * ------------------------------------------------------------------ */
  function initLinks() {
    var map = { privacy: CFG.privacyPolicyUrl, terms: CFG.termsUrl };
    $$('[data-link]').forEach(function (a) {
      var url = map[a.getAttribute('data-link')];
      if (url) { a.href = url; return; }
      a.removeAttribute('target');
      a.addEventListener('click', function (e) { e.preventDefault(); });
    });
  }

  /* ------------------------------------------------------------------
   * Form
   * ------------------------------------------------------------------ */
  var DIAL_CODES = [
    ['United Arab Emirates', '+971'], ['Saudi Arabia', '+966'], ['Qatar', '+974'], ['Kuwait', '+965'],
    ['Bahrain', '+973'], ['Oman', '+968'], null,
    ['Algeria', '+213'], ['Australia', '+61'], ['Austria', '+43'], ['Belgium', '+32'], ['Brazil', '+55'],
    ['Cameroon', '+237'], ['Canada', '+1'], ['China', '+86'], ['Cyprus', '+357'], ['Czechia', '+420'],
    ['Denmark', '+45'], ['Egypt', '+20'], ['Finland', '+358'], ['France', '+33'], ['Germany', '+49'],
    ['Greece', '+30'], ['Hong Kong', '+852'], ['Hungary', '+36'], ['India', '+91'], ['Indonesia', '+62'],
    ['Iraq', '+964'], ['Ireland', '+353'], ['Italy', '+39'], ['Japan', '+81'], ['Jordan', '+962'],
    ['Kenya', '+254'], ['Lebanon', '+961'], ['Luxembourg', '+352'], ['Malaysia', '+60'], ['Malta', '+356'],
    ['Mexico', '+52'], ['Morocco', '+212'], ['Netherlands', '+31'], ['New Zealand', '+64'], ['Nigeria', '+234'],
    ['Norway', '+47'], ['Pakistan', '+92'], ['Philippines', '+63'], ['Poland', '+48'], ['Portugal', '+351'],
    ['Romania', '+40'], ['Singapore', '+65'], ['South Africa', '+27'], ['South Korea', '+82'], ['Spain', '+34'],
    ['Sri Lanka', '+94'], ['Sweden', '+46'], ['Switzerland', '+41'], ['Tunisia', '+216'], ['Türkiye', '+90'],
    ['United Kingdom', '+44'], ['United States', '+1'], ['Bangladesh', '+880'], ['Ethiopia', '+251']
  ];

  var MESSAGES = {
    invited: 'Please tell us whether you have received an invitation.',
    first_name: 'Please enter your first name.',
    last_name: 'Please enter your last name.',
    job_title: 'Please enter your job title.',
    organisation: 'Please enter your organisation.',
    industry: 'Please select your industry.',
    country: 'Please select your country.',
    email: 'Please enter your work email.',
    email_format: 'Please enter a valid email address, for example name@company.com.',
    mobile: 'Please enter your mobile number.',
    mobile_format: 'Please check your mobile number. Use digits only.',
    interests: 'Please choose at least one option.',
    consent_privacy: 'Please agree to the Privacy Policy so we can reply to your request.'
  };

  function dubaiTime(date) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(date || new Date()).reduce(function (o, p) { o[p.type] = p.value; return o; }, {});
      return parts.year + '-' + parts.month + '-' + parts.day + ' ' + parts.hour + ':' + parts.minute + ':' + parts.second + ' GST';
    } catch (e) { return new Date().toISOString(); }
  }

  function initForm() {
    var form = $('[data-form]');
    if (!form) return;
    var panel = form.parentNode;
    var thanks = $('[data-thanks]');
    var errorBox = $('[data-form-error]');
    var submitBtn = $('[data-submit]', form);
    var started = false;
    var turnstileId = null;
    var turnstileToken = null;
    var turnstileWaiters = [];

    /* Country-code picker */
    var dialSelect = $('[data-dial-select]', form);
    var dialDisplay = $('[data-dial-display]', form);
    var dialTouched = false;
    DIAL_CODES.forEach(function (row) {
      var opt = document.createElement('option');
      if (!row) { opt.disabled = true; opt.textContent = '──────────'; }
      else { opt.value = row[1]; opt.textContent = row[0] + ' (' + row[1] + ')'; opt.setAttribute('data-country', row[0]); }
      dialSelect.appendChild(opt);
    });
    dialSelect.selectedIndex = 0; // +971 by default
    function syncDial() { dialDisplay.textContent = dialSelect.value; }
    dialSelect.addEventListener('change', function () { dialTouched = true; syncDial(); });
    syncDial();

    // Follow the Country field until the person picks a code themselves
    var country = form.elements.country;
    country.addEventListener('change', function () {
      var dial = country.options[country.selectedIndex].getAttribute('data-dial');
      if (dial && !dialTouched) {
        for (var i = 0; i < dialSelect.options.length; i++) {
          if (dialSelect.options[i].value === dial) { dialSelect.selectedIndex = i; break; }
        }
        syncDial();
      }
    });

    /* Textarea counter */
    var area = form.elements.challenge;
    var count = $('[data-count]', form);
    area.addEventListener('input', function () { count.textContent = area.value.length; });

    /* Consent timestamps: stored with the time each box was ticked */
    ['consent_privacy', 'consent_updates'].forEach(function (name) {
      var box = form.elements[name];
      box.addEventListener('change', function () {
        form.elements[name + '_at'].value = box.checked ? dubaiTime() : '';
      });
    });

    /* Form started + lazy-load spam check */
    form.addEventListener('focusin', function () {
      if (started) return;
      started = true;
      Analytics.track('Form started');
      loadTurnstile();
    });

    /* Live re-validation once a field has shown an error */
    form.addEventListener('input', function (e) { revalidate(e.target); });
    form.addEventListener('change', function (e) { revalidate(e.target); });
    function revalidate(el) {
      var wrap = el && el.closest ? el.closest('[data-field]') : null;
      if (wrap && wrap.classList.contains('is-invalid')) validateField(wrap.getAttribute('data-field'));
    }

    function setError(name, msg) {
      var wrap = form.querySelector('[data-field="' + name + '"]');
      if (!wrap) return;
      var err = $('[data-error]', wrap);
      wrap.classList.toggle('is-invalid', !!msg);
      if (err) err.textContent = msg || '';
      $$('input, select, textarea', wrap).forEach(function (input) {
        if (input.type === 'hidden') return;
        if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      });
    }

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function validateField(name) {
      var els = form.elements;
      var v, msg = '';
      switch (name) {
        case 'invited':
          if (!form.querySelector('input[name="invited"]:checked')) msg = MESSAGES.invited; break;
        case 'first_name': case 'last_name': case 'job_title': case 'organisation': case 'industry': case 'country':
          if (!String(els[name].value || '').trim()) msg = MESSAGES[name]; break;
        case 'email':
          v = els.email.value.trim();
          if (!v) msg = MESSAGES.email; else if (!EMAIL_RE.test(v)) msg = MESSAGES.email_format; break;
        case 'mobile':
          v = els.mobile.value.trim();
          var digits = v.replace(/[\s\-().]/g, '');
          if (!v) msg = MESSAGES.mobile; else if (!/^\+?\d{6,15}$/.test(digits)) msg = MESSAGES.mobile_format; break;
        case 'interests':
          if (!form.querySelector('input[name="interests"]:checked')) msg = MESSAGES.interests; break;
        case 'consent_privacy':
          if (!els.consent_privacy.checked) msg = MESSAGES.consent_privacy; break;
      }
      setError(name, msg);
      return !msg;
    }

    var ORDER = ['invited', 'first_name', 'last_name', 'job_title', 'organisation', 'industry', 'country', 'email', 'mobile', 'interests', 'consent_privacy'];

    function validateAll() {
      var firstBad = null;
      ORDER.forEach(function (name) {
        if (!validateField(name) && !firstBad) firstBad = name;
      });
      if (firstBad) {
        var wrap = form.querySelector('[data-field="' + firstBad + '"]');
        var input = wrap && $('input:not([type=hidden]), select, textarea', wrap);
        if (wrap) wrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, reduceMotion ? 0 : 350);
      }
      return !firstBad;
    }

    /* Cloudflare Turnstile (invisible) */
    function loadTurnstile() {
      if (!CFG.turnstileSiteKey || window.turnstile || document.getElementById('cf-turnstile-js')) return;
      window.cxkTurnstileReady = function () {
        turnstileId = window.turnstile.render($('[data-turnstile]', form), {
          sitekey: CFG.turnstileSiteKey,
          execution: 'execute',
          appearance: 'interaction-only',
          callback: function (token) { turnstileToken = token; resolveTurnstile(token); },
          'error-callback': function () { resolveTurnstile(null); },
          'expired-callback': function () { turnstileToken = null; }
        });
      };
      var s = document.createElement('script');
      s.id = 'cf-turnstile-js';
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=cxkTurnstileReady';
      s.async = true; s.defer = true;
      document.head.appendChild(s);
    }
    function resolveTurnstile(token) { while (turnstileWaiters.length) turnstileWaiters.shift()(token); }
    function getTurnstileToken() {
      if (!CFG.turnstileSiteKey) return Promise.resolve('');
      if (turnstileToken) return Promise.resolve(turnstileToken);
      return new Promise(function (resolve) {
        turnstileWaiters.push(resolve);
        var tries = 0;
        (function exec() {
          if (window.turnstile && turnstileId !== null) { window.turnstile.execute(turnstileId); return; }
          if (tries++ > 40) { resolveTurnstile(null); return; }
          setTimeout(exec, 150);
        })();
        setTimeout(function () { resolveTurnstile(null); }, 15000);
      });
    }

    /* Hidden fields */
    function fillHidden() {
      var params = new URLSearchParams(window.location.search);
      var els = form.elements;
      els.submitted_at.value = dubaiTime();
      els.page_url.value = window.location.href;
      els.referrer.value = document.referrer || '';
      ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { els[k].value = params.get(k) || ''; });
    }

    function collect() {
      var els = form.elements;
      var checkedInterests = $$('input[name="interests"]:checked', form).map(function (i) { return i.value; });
      return {
        invited: (form.querySelector('input[name="invited"]:checked') || {}).value || '',
        first_name: els.first_name.value.trim(),
        last_name: els.last_name.value.trim(),
        job_title: els.job_title.value.trim(),
        organisation: els.organisation.value.trim(),
        industry: els.industry.value,
        country: els.country.value,
        email: els.email.value.trim(),
        mobile: (els.mobile_code.value + ' ' + els.mobile.value.trim()).trim(),
        interests: checkedInterests.join('; '),
        challenge: els.challenge.value.trim().slice(0, 500),
        consent_privacy: els.consent_privacy.checked ? 'Yes' : 'No',
        consent_privacy_at: els.consent_privacy_at.value,
        consent_updates: els.consent_updates.checked ? 'Yes' : 'No',
        consent_updates_at: els.consent_updates_at.value,
        submitted_at: els.submitted_at.value,
        page_url: els.page_url.value,
        referrer: els.referrer.value,
        utm_source: els.utm_source.value,
        utm_medium: els.utm_medium.value,
        utm_campaign: els.utm_campaign.value,
        company_website: els.company_website.value // honeypot
      };
    }

    function send(payload) {
      if (!CFG.endpoint) {
        // Preview mode: nothing is stored.
        return new Promise(function (resolve, reject) {
          setTimeout(function () {
            if (/[?&]demo=error\b/.test(window.location.search)) reject(new Error('demo'));
            else resolve({ ok: true });
          }, 900);
        });
      }
      // text/plain avoids a CORS preflight, which Apps Script cannot answer.
      return fetch(CFG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(function (json) {
        if (!json || json.ok !== true) throw new Error((json && json.error) || 'Rejected');
        return json;
      });
    }

    function showThanks(data) {
      var text = data.invited === 'Yes'
        ? 'Thank you, ' + data.first_name + '. Your place is noted, and Raluca will send you the details shortly.'
        : 'Thank you, ' + data.first_name + '. Raluca will be in touch personally.';
      $('[data-thanks-text]', thanks).textContent = text;
      form.hidden = true;
      thanks.hidden = false;
      panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      thanks.focus({ preventScroll: true });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errorBox.hidden = true;
      if (form.classList.contains('is-sending')) return;
      if (!validateAll()) return;

      // A ticked box keeps the moment it was ticked; fill in if ticked before JS loaded
      ['consent_privacy', 'consent_updates'].forEach(function (n) {
        if (form.elements[n].checked && !form.elements[n + '_at'].value) form.elements[n + '_at'].value = dubaiTime();
      });
      fillHidden();
      var data = collect();

      form.classList.add('is-sending');
      submitBtn.setAttribute('aria-busy', 'true');
      $('.btn__label', submitBtn).textContent = 'Sending';

      getTurnstileToken().then(function (token) {
        data.turnstile_token = token || '';
        return send(data);
      }).then(function () {
        Analytics.track('Form submitted', { invited: data.invited, interests: data.interests });
        showThanks(data);
      }).catch(function () {
        errorBox.hidden = false;
        if (window.turnstile && turnstileId !== null) { try { window.turnstile.reset(turnstileId); } catch (err) {} }
        turnstileToken = null;
      }).then(function () {
        form.classList.remove('is-sending');
        submitBtn.removeAttribute('aria-busy');
        $('.btn__label', submitBtn).textContent = 'Send my request';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  function init() {
    Analytics.init();
    initHeader();
    initCtas();
    initReveal();
    initLinks();
    initForm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
