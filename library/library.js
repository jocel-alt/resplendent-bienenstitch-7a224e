/* AI Library — shared helpers for wiki.html, cabinet.html, use-cases.html */
(function () {
  'use strict';

  // ── Password for the private pages (Cabinet of Skills + Use Cases) ──
  // This is a SIMPLE gate: it keeps casual visitors out, but anyone who reads
  // the page code can get past it. Keep client-confidential info off these pages.
  // To change the password: replace this value with the SHA-256 hash of the new one.
  var PASSWORD_HASH = '5d6129e7a09eca69d318951b512155758cb6043b883bc0c75be633bd1618f7b1';
  var UNLOCK_KEY = 'ai-library-unlocked';

  var L = (window.AILib = {});

  L.slug = function (s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  L.el = function (tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };

  L.load = function (path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  };

  L.norm = function (s) { return String(s || '').toLowerCase(); };

  // ── Mobile nav ──
  L.initNav = function () {
    var btn = document.querySelector('.lib-menu-btn');
    var links = document.querySelector('.lib-links');
    if (!btn || !links) return;
    btn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  };

  // ── Chip group (single select) ──
  L.chips = function (container, options, onChange) {
    var current = options[0].value;
    options.forEach(function (o) {
      var b = L.el('button', { type: 'button', class: 'chip', 'aria-pressed': o.value === current ? 'true' : 'false', text: o.label });
      b.addEventListener('click', function () {
        current = o.value;
        container.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        onChange(current);
      });
      container.appendChild(b);
    });
    return function () { return current; };
  };

  // ── Password gate ──
  function sha256(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  L.gate = function () {
    return new Promise(function (resolve) {
      var ok = false;
      try { ok = sessionStorage.getItem(UNLOCK_KEY) === PASSWORD_HASH; } catch (e) {}
      if (ok) { document.body.classList.remove('locked'); resolve(); return; }

      document.body.classList.add('locked');
      var input = L.el('input', { type: 'password', id: 'gate-pass', autocomplete: 'current-password', placeholder: 'Password', 'aria-label': 'Password' });
      var err = L.el('p', { class: 'err', role: 'alert' });
      var form = L.el('form', null, [
        L.el('p', { class: 'lib-eyebrow', text: 'AI Library · Private' }),
        L.el('h1', { text: 'Cabinet of Skills' }),
        L.el('p', { text: 'Enter the password to open the agent cards and use cases.' }),
        input,
        L.el('button', { type: 'submit', text: 'Open' }),
        err,
        L.el('a', { href: 'wiki.html', text: 'Go to the public AI Wiki instead' })
      ]);
      var gate = L.el('div', { class: 'gate' }, [form]);
      document.body.appendChild(gate);
      input.focus();

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        sha256(input.value.trim()).then(function (h) {
          if (h === PASSWORD_HASH) {
            try { sessionStorage.setItem(UNLOCK_KEY, h); } catch (e2) {}
            gate.remove();
            document.body.classList.remove('locked');
            resolve();
          } else {
            err.textContent = 'That password is not right. Try again.';
            input.select();
          }
        }).catch(function () {
          err.textContent = 'This browser cannot check the password. Open the page over https.';
        });
      });
    });
  };

  // ── Wiki term tags with hover / focus definitions ──
  L.wikiTags = function (terms, wikiIndex) {
    var wrap = L.el('div', { class: 'rel' });
    terms.forEach(function (t) {
      var entry = wikiIndex[L.norm(t)];
      var a = L.el('a', { class: 'wtag', href: 'wiki.html#t-' + L.slug(t), text: t });
      if (entry) a.setAttribute('data-def', entry.def);
      wrap.appendChild(a);
    });
    return wrap;
  };

  L.initTips = function () {
    var tip = null;
    function show(target) {
      var def = target.getAttribute('data-def');
      if (!def) return;
      hide();
      tip = L.el('div', { class: 'tip', role: 'tooltip' }, [L.el('b', { text: target.textContent }), def]);
      document.body.appendChild(tip);
      var r = target.getBoundingClientRect();
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var left = Math.min(Math.max(8, r.left), window.innerWidth - tw - 8);
      var top = r.top - th - 8;
      if (top < 68) top = r.bottom + 8;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    }
    function hide() { if (tip) { tip.remove(); tip = null; } }
    document.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('.wtag'); if (t) show(t); });
    document.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('.wtag')) hide(); });
    document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('wtag')) show(e.target); });
    document.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true });
  };

  L.wikiIndex = function (wiki) {
    var idx = {};
    wiki.terms.forEach(function (t) { idx[L.norm(t.term)] = t; });
    return idx;
  };

  // Scroll to #hash after content renders
  L.scrollToHash = function () {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t) t.scrollIntoView();
  };
})();
