/* WWJ shared header menu + GA4/UTM tracking. Safe to include once per page. */
(function () {
  if (window.__wwjSite) return; window.__wwjSite = true;
  var BOOKING = '/discovery-call-page';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var STORE = 'wwj_utm';

  /* ---------- 1. Remember the visitor's original UTMs for this session ---------- */
  function readStore() { try { return JSON.parse(sessionStorage.getItem(STORE) || '{}'); } catch (e) { return {}; } }
  try {
    var q = new URLSearchParams(location.search), found = {};
    UTM_KEYS.forEach(function (k) { if (q.get(k)) found[k] = q.get(k); });
    if (Object.keys(found).length) sessionStorage.setItem(STORE, JSON.stringify(found));
  } catch (e) {}

  /* ---------- 2. GA4 events (uses the site's gtag from systeme.io tracking code) ---------- */
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
      else (window.dataLayer = window.dataLayer || []).push(['event', name, params]);
    } catch (e) {}
  }
  var ctx = document.querySelector('[data-wwj-service]');
  var pageService = ctx ? ctx.getAttribute('data-wwj-service') : (document.querySelector('[data-wwj-page]') || {getAttribute: function(){return null}}).getAttribute('data-wwj-page');
  var pageBranch = ctx ? ctx.getAttribute('data-wwj-branch') : '';
  if (ctx) track('view_service', { service: pageService, branch: pageBranch });

  /* ---------- 3. Decorate booking links with the service that sent the visitor ---------- */
  function decorate(a, service, placement) {
    try {
      var u = new URL(a.href, location.href);
      if (u.pathname.replace(/\/$/, '') !== BOOKING) return;
      if (service) u.searchParams.set('wwj_service', service);
      if (placement) u.searchParams.set('wwj_cta', placement);
      var utm = readStore();
      UTM_KEYS.forEach(function (k) { if (utm[k] && !u.searchParams.get(k)) u.searchParams.set(k, utm[k]); });
      a.href = u.toString();
    } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var service = a.getAttribute('data-wwj-target-service') || pageService || '';
    var placement = a.getAttribute('data-wwj-cta');
    var menu = a.getAttribute('data-wwj-menu');
    if (placement) {
      decorate(a, service, placement);
      track('cta_click', { service: service, placement: placement, branch: a.getAttribute('data-wwj-branch') || pageBranch || '', link_url: a.href.split('?')[0] });
    } else if (menu) {
      track('menu_click', { menu: menu, service: a.getAttribute('data-wwj-target-service') || '', link_text: (a.textContent || '').trim().slice(0, 60), link_url: a.href.split('?')[0] });
    } else {
      decorate(a, service, 'inline');
    }
  }, true);

  /* ---------- 4. Header: dropdowns + mobile menu ---------- */
  var header = document.querySelector('.wwjh');
  if (!header) return;

  /* Pin the header only on the published page. Inside the systeme.io editor or dashboard
     (any *.systeme.io host except the public jocel.systeme.io, or a /dashboard/ or editor path),
     it stays in the page flow so it never covers Save/Publish. */
  var host = location.hostname, p = /^https?:$/.test(location.protocol) ? location.pathname : '';
  var inEditor = (/(^|\.)systeme\.io$/i.test(host) && !/^jocel\.systeme\.io$/i.test(host)) ||
    /\/(dashboard|editor|page-editor|builder)(\/|$)/i.test(p) ||
    (window.self !== window.top && /systeme\.io/i.test(document.referrer || ''));
  if (!inEditor) header.classList.add('is-live');
  var dds = [].slice.call(header.querySelectorAll('.wwjh-dd'));
  function closeAll(except) {
    dds.forEach(function (dd) {
      if (dd === except) return;
      dd.classList.remove('is-open');
      var t = dd.querySelector('.wwjh-trigger'); if (t) t.setAttribute('aria-expanded', 'false');
    });
  }
  dds.forEach(function (dd) {
    var t = dd.querySelector('.wwjh-trigger'), timer;
    function open() { clearTimeout(timer); closeAll(dd); dd.classList.add('is-open'); t.setAttribute('aria-expanded', 'true'); }
    function close() { dd.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); }
    var hoverAt = 0;
    t.addEventListener('click', function (e) {
      e.preventDefault();
      if (dd.classList.contains('is-open') && Date.now() - hoverAt > 600) close(); else open();
    });
    var canHover = window.matchMedia && window.matchMedia('(hover:hover)').matches;
    if (canHover) {
      dd.addEventListener('mouseenter', function () { if (!dd.classList.contains('is-open')) hoverAt = Date.now(); open(); });
      dd.addEventListener('mouseleave', function () { timer = setTimeout(close, 180); });
    }
    dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); t.focus(); } });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) closeAll(); });

  var burger = header.querySelector('.wwjh-burger'), mobile = header.querySelector('.wwjh-mobile');
  if (burger && mobile) {
    burger.addEventListener('click', function () {
      var on = !mobile.classList.contains('is-open');
      mobile.classList.toggle('is-open', on); burger.setAttribute('aria-expanded', String(on));
    });
    [].slice.call(mobile.querySelectorAll('.wwjh-acc>button')).forEach(function (b) {
      b.addEventListener('click', function () {
        var acc = b.parentElement, on = !acc.classList.contains('is-open');
        acc.classList.toggle('is-open', on); b.setAttribute('aria-expanded', String(on));
      });
    });
  }
})();
