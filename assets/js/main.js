/* CX Khaleej landing page — behaviour. No dependencies. */
(function () {
  'use strict';

  var CFG = window.CXK_CONFIG || {};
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
   * Contact: track email clicks, offer "Copy address" where supported
   * ------------------------------------------------------------------ */
  function initContact() {
    $$('[data-mail]').forEach(function (a) {
      a.addEventListener('click', function () { Analytics.track('Email click'); });
    });
    var btn = $('[data-copy]');
    var status = $('[data-copy-status]');
    if (!btn || !navigator.clipboard || !window.isSecureContext) return;
    btn.hidden = false;
    var timer = null;
    function flash(label, message) {
      btn.textContent = label;
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(function () {
        btn.textContent = 'Copy address';
        if (status) status.textContent = '';
      }, 2500);
    }
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(function () {
        flash('Copied', 'Email address copied.');
        Analytics.track('Email copied');
      }, function () {
        // Copying blocked by the browser: select the address so it can be copied by hand
        var mail = $('.contact__mail');
        var sel = window.getSelection && window.getSelection();
        if (mail && sel && document.createRange) {
          var range = document.createRange();
          range.selectNodeContents(mail);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        flash('Address selected', 'Email address selected. Copy it to use in your email.');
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
    initContact();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
