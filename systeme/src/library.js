/* WWJ AI Library: wiki, cabinet and use-cases logic. Reads its data from #wwjlib-data. Safe to include once per page. */
(function () {
  'use strict';
  var root = document.querySelector('.wwjlib');
  if (!root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  // Password for /cabinet and /use-cases. A SIMPLE gate: it keeps casual visitors out,
  // but anyone who reads the page code can get past it. Keep client-confidential info off these pages.
  // To change it: put the SHA-256 hash of the new password here, rebuild, and paste again.
  var PASSWORD_HASH = '__PASSWORD_HASH__';
  var UNLOCK_KEY = 'ai-library-unlocked';
  var URL_WIKI = '/wiki', URL_CABINET = '/cabinet', URL_CASES = '/use-cases';

  var DATA;
  try { DATA = JSON.parse(document.getElementById('wwjlib-data').textContent); } catch (e) { return; }
  var PAGE = root.getAttribute('data-wwj-page');

  /* ---------- helpers ---------- */
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function norm(s) { return String(s || '').toLowerCase(); }
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] == null) return;
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function list(items) { return el('ul', null, items.map(function (s) { return el('li', { text: s }); })); }
  function deptName(d) { return d === 'marketing' ? 'Marketing' : 'Operations'; }
  function badge(a) { return el('span', { class: 'badge ' + (a.dept === 'marketing' ? 'mkt' : 'ops'), text: deptName(a.dept) }); }

  function chips(box, options, onChange) {
    var current = options[0].value;
    options.forEach(function (o) {
      var b = el('button', { type: 'button', class: 'chip', 'aria-pressed': o.value === current ? 'true' : 'false', text: o.label });
      b.addEventListener('click', function () {
        current = o.value;
        [].forEach.call(box.querySelectorAll('.chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        onChange();
      });
      box.appendChild(b);
    });
    return {
      get: function () { return current; },
      reset: function () { var f = box.querySelector('.chip'); if (f && current !== options[0].value) f.click(); }
    };
  }

  function stats(items) {
    var box = $('wwjlib-stats');
    items.forEach(function (t) { box.appendChild(el('span', { text: t })); });
  }

  function scrollToHash() {
    if (!location.hash) return;
    var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t && root.contains(t)) t.scrollIntoView();
  }

  // If a link points at a card that a filter hides, clear the filters, then scroll to it.
  function followHash(resetFilters, render) {
    function go() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (id && !document.getElementById(id)) { resetFilters(); render(); }
      scrollToHash();
    }
    window.addEventListener('hashchange', go);
    go();
  }

  /* ---------- wiki tags with hover / focus definitions ---------- */
  var wikiIdx = {};
  (DATA.wiki ? DATA.wiki.terms : []).forEach(function (t) { wikiIdx[norm(t.term)] = t; });

  function wikiTags(terms) {
    return el('div', { class: 'rel' }, terms.map(function (t) {
      var entry = wikiIdx[norm(t)];
      return el('a', { class: 'wtag', href: URL_WIKI + '#t-' + slug(t), 'data-def': entry ? entry.def : null, text: t });
    }));
  }

  function initTips() {
    var tip = null;
    function hide() { if (tip) { tip.remove(); tip = null; } }
    function show(target) {
      var def = target.getAttribute('data-def');
      if (!def) return;
      hide();
      tip = el('div', { class: 'lib-tip', role: 'tooltip' }, [el('b', { text: target.textContent }), def]);
      document.body.appendChild(tip);
      var r = target.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var top = r.top - th - 8;
      if (top < 80) top = r.bottom + 8; // stay clear of the fixed site header
      tip.style.left = Math.min(Math.max(8, r.left), window.innerWidth - tw - 8) + 'px';
      tip.style.top = top + 'px';
    }
    root.addEventListener('mouseover', function (e) { var t = e.target.closest && e.target.closest('.wtag'); if (t) show(t); });
    root.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('.wtag')) hide(); });
    root.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('wtag')) show(e.target); });
    root.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true });
  }

  /* ---------- password gate ---------- */
  function sha256(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  // Inside the systeme.io editor the gate is skipped, so it never covers Save / Publish.
  function inEditor() {
    var host = location.hostname, p = /^https?:$/.test(location.protocol) ? location.pathname : '';
    return (/(^|\.)systeme\.io$/i.test(host) && !/^jocel\.systeme\.io$/i.test(host)) ||
      /\/(dashboard|editor|page-editor|builder)(\/|$)/i.test(p) ||
      (window.self !== window.top && /systeme\.io/i.test(document.referrer || ''));
  }

  function gate(title) {
    return new Promise(function (resolve) {
      var ok = false;
      try { ok = sessionStorage.getItem(UNLOCK_KEY) === PASSWORD_HASH; } catch (e) {}
      if (ok || inEditor()) { resolve(); return; }

      root.classList.add('locked');
      var input = el('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Password', 'aria-label': 'Password' });
      var err = el('p', { class: 'err', role: 'alert' });
      var form = el('form', null, [
        el('p', { class: 'kicker', text: 'AI Library · Private' }),
        el('h2', { text: title }),
        el('p', { text: 'Enter the password to open the agent cards and use cases.' }),
        input,
        el('button', { type: 'submit', text: 'Open' }),
        err,
        el('a', { href: URL_WIKI, text: 'Go to the public AI Wiki instead' })
      ]);
      var box = el('div', { class: 'lib-gate' }, [form]);
      root.appendChild(box);
      input.focus();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!(window.crypto && crypto.subtle)) { err.textContent = 'This browser cannot check the password. Open the page over https.'; return; }
        sha256(input.value.trim()).then(function (h) {
          if (h !== PASSWORD_HASH) { err.textContent = 'That password is not right. Try again.'; input.select(); return; }
          try { sessionStorage.setItem(UNLOCK_KEY, h); } catch (e2) {}
          box.remove();
          root.classList.remove('locked');
          resolve();
        });
      });
    });
  }

  /* ---------- page: wiki ---------- */
  function pageWiki() {
    var wiki = DATA.wiki, main = $('wwjlib-main'), q = $('wwjlib-q'), count = $('wwjlib-count');
    stats([wiki.terms.length + ' terms', wiki.groups.length + ' groups']);
    var group = chips($('wwjlib-groups'), [{ value: 'all', label: 'All' }].concat(wiki.groups.map(function (g) { return { value: g.id, label: g.name }; })), render);

    function render() {
      var term = norm(q.value.trim()), g = group.get(), shown = 0;
      main.textContent = '';
      wiki.groups.forEach(function (grp) {
        if (g !== 'all' && g !== grp.id) return;
        var items = wiki.terms.filter(function (t) {
          return t.group === grp.id && (!term || norm(t.term + ' ' + t.def + ' ' + t.example).indexOf(term) !== -1);
        }).sort(function (a, b) { return a.term.localeCompare(b.term); });
        if (!items.length) return;
        shown += items.length;
        main.appendChild(el('section', { class: 'lib-sec', id: 'g-' + grp.id }, [
          el('div', { class: 'lib-sec-head' }, [el('h2', { text: grp.name }), el('p', { text: items.length + (items.length === 1 ? ' term' : ' terms') })]),
          el('div', { class: 'lib-grid' }, items.map(function (t) {
            return el('article', { class: 'term', id: 't-' + slug(t.term) }, [
              el('h3', { text: t.term }),
              el('p', { class: 'def', text: t.def }),
              el('p', { class: 'ex' }, [el('b', { text: 'Example: ' }), t.example]),
              t.related && t.related.length ? el('div', { class: 'rel' }, t.related.map(function (r) {
                var e = wikiIdx[norm(r)];
                return el('a', { class: 'wtag', href: '#t-' + slug(r), 'data-def': e ? e.def : null, text: r });
              })) : null
            ]);
          }))
        ]));
      });
      count.textContent = shown + ' of ' + wiki.terms.length + ' terms';
      if (!shown) main.appendChild(el('p', { class: 'lib-empty', text: 'No term matches "' + q.value.trim() + '". Try a shorter word.' }));
    }
    q.addEventListener('input', render);
    initTips();
    render();
    followHash(function () { q.value = ''; group.reset(); }, render);
  }

  /* ---------- page: cabinet ---------- */
  function cardText(a) {
    return [
      a.name + ' (' + deptName(a.dept) + ')', a.job, '',
      'Skills:', a.skills.map(function (s) { return '- ' + s; }).join('\n'), '',
      'In: ' + a.inputs.join(', '),
      'Out: ' + a.outputs.join(', '),
      'Tools: ' + a.tools.join(', '),
      'Example (' + a.example.industry + '): ' + a.example.text
    ].join('\n');
  }

  function agentCard(a) {
    var note = el('span', { class: 'copied', 'aria-live': 'polite' });
    var copy = el('button', { type: 'button', class: 'btn btn-line btn-sm', text: 'Copy card' });
    copy.addEventListener('click', function () {
      if (!(navigator.clipboard && navigator.clipboard.writeText)) { note.textContent = 'Copy is not available here'; return; }
      navigator.clipboard.writeText(cardText(a)).then(function () {
        note.textContent = 'Copied'; setTimeout(function () { note.textContent = ''; }, 1800);
      }, function () { note.textContent = 'Copy blocked by the browser'; });
    });
    return el('article', { class: 'agent' + (a.core ? '' : ' sug'), id: a.id, 'data-dept': a.dept }, [
      el('div', { class: 'agent-head' }, [
        el('div', { class: 'badges' }, [badge(a), a.core ? null : el('span', { class: 'badge sug', text: 'Suggested' })]),
        el('h3', { text: a.name }),
        el('p', { class: 'agent-job', text: a.job })
      ]),
      el('div', null, [el('h4', { text: 'Skills' }), list(a.skills)]),
      el('div', { class: 'io' }, [
        el('div', null, [el('h4', { text: 'In' }), el('p', { text: a.inputs.join(', ') })]),
        el('span', { class: 'arr', 'aria-hidden': 'true', text: '→' }),
        el('div', null, [el('h4', { text: 'Out' }), el('p', { text: a.outputs.join(', ') })])
      ]),
      el('div', null, [el('h4', { text: 'Tools' }), el('div', { class: 'tools' }, a.tools.map(function (t) { return el('span', { text: t }); }))]),
      el('p', { class: 'agent-ex' }, [el('b', { text: 'Example (' + a.example.industry + '): ' }), a.example.text]),
      a.wiki && a.wiki.length ? el('div', null, [el('h4', { text: 'Wiki terms' }), wikiTags(a.wiki)]) : null,
      el('div', { class: 'acts' }, [
        el('a', { class: 'btn btn-ind btn-sm', href: URL_CASES + '#uc-' + a.id, text: 'See use case →' }),
        copy, note
      ])
    ]);
  }

  function variantCard(v) {
    return el('article', { class: 'variant', id: 'variant-' + slug(v.name) }, [
      el('div', { class: 'badges' }, [el('span', { class: 'badge ind', text: 'Industry version · ' + v.industry })]),
      el('h3', { text: v.name }),
      el('div', { class: 'variant-cols' }, [
        el('div', null, [el('p', { class: 'lib-sub', text: 'Searches for' }), list(v.searches)]),
        el('div', null, [el('p', { class: 'lib-sub', text: 'Checks' }), list(v.checks)])
      ]),
      el('p', { class: 'out', text: 'Output: ' + v.output })
    ]);
  }

  function deptChips() {
    var d = DATA.agents.departments;
    return [{ value: 'all', label: 'All departments' }].concat(d.map(function (x) { return { value: x.id, label: x.name }; }));
  }

  function pageCabinet() {
    var data = DATA.agents, main = $('wwjlib-main'), q = $('wwjlib-q'), count = $('wwjlib-count');
    var core = data.agents.filter(function (a) { return a.core; }).length;
    stats([data.agents.length + ' agents', core + ' core · ' + (data.agents.length - core) + ' suggested', data.departments.length + ' departments']);
    var dept = chips($('wwjlib-dept'), deptChips(), render);
    var ind = chips($('wwjlib-ind'), [{ value: 'all', label: 'All industries' }].concat(
      data.industries.filter(function (i) { return i !== 'Other service'; }).map(function (i) { return { value: i, label: i }; })), render);

    function matches(a, term, i) {
      if (i !== 'all' && [a.example.industry, a.useCase && a.useCase.industry, a.variant && a.variant.industry].indexOf(i) === -1) return false;
      if (!term) return true;
      return norm([a.name, a.job, a.skills.join(' '), a.inputs.join(' '), a.outputs.join(' '), a.tools.join(' '), a.example.text,
        a.variant ? a.variant.searches.concat(a.variant.checks).join(' ') : ''].join(' ')).indexOf(term) !== -1;
    }

    function render() {
      var term = norm(q.value.trim()), d = dept.get(), i = ind.get(), shown = 0;
      main.textContent = '';
      data.departments.forEach(function (dp) {
        if (d !== 'all' && d !== dp.id) return;
        var agents = data.agents.filter(function (a) { return a.dept === dp.id && matches(a, term, i); });
        if (!agents.length) return;
        shown += agents.length;
        var sec = el('section', { class: 'lib-sec', id: 'd-' + dp.id }, [
          el('div', { class: 'lib-sec-head' }, [el('h2', { text: dp.name }), el('p', { text: dp.tagline })])
        ]);
        [true, false].forEach(function (isCore) {
          var group = agents.filter(function (a) { return !!a.core === isCore; });
          if (!group.length) return;
          if (!isCore) sec.appendChild(el('p', { class: 'lib-sub', text: 'Suggested extras' }));
          var grid = el('div', { class: 'lib-grid' });
          group.forEach(function (a) { grid.appendChild(agentCard(a)); if (a.variant) grid.appendChild(variantCard(a.variant)); });
          sec.appendChild(grid);
        });
        main.appendChild(sec);
      });
      count.textContent = shown + ' of ' + data.agents.length + ' agents';
      if (!shown) main.appendChild(el('p', { class: 'lib-empty', text: 'No agent matches. Clear the search or pick "All".' }));
    }
    q.addEventListener('input', render);
    initTips();
    render();
    followHash(function () { q.value = ''; dept.reset(); ind.reset(); }, render);
  }

  /* ---------- page: use cases ---------- */
  function caseCard(a) {
    var u = a.useCase;
    return el('article', { class: 'case', id: 'uc-' + a.id, 'data-dept': a.dept }, [
      el('div', { class: 'badges' }, [badge(a), el('span', { class: 'badge ind', text: u.industry }), a.core ? null : el('span', { class: 'badge sug', text: 'Suggested' })]),
      el('h3', { text: a.name }),
      el('p', { class: 'scn', text: u.scenario }),
      el('div', { class: 'ba' }, [
        el('div', { class: 'bef' }, [el('h4', { text: 'Before' }), u.before]),
        el('div', { class: 'aft' }, [el('h4', { text: 'After' }), u.after])
      ]),
      el('p', { class: 'benefit', text: u.benefit }),
      el('div', { class: 'acts' }, [el('a', { class: 'btn btn-line btn-sm', href: URL_CABINET + '#' + a.id, text: 'See agent card →' })])
    ]);
  }

  function pageCases() {
    var data = DATA.agents, main = $('wwjlib-main'), q = $('wwjlib-q'), count = $('wwjlib-count');
    var inds = {}, order = [];
    data.agents.forEach(function (a) {
      if (!a.useCase) return;
      var k = a.useCase.industry;
      if (!inds[k]) { inds[k] = 0; order.push(k); }
      inds[k]++;
    });
    stats(order.map(function (k) { return inds[k] + ' ' + k; }));
    var dept = chips($('wwjlib-dept'), deptChips(), render);
    var ind = chips($('wwjlib-ind'), [{ value: 'all', label: 'All industries' }].concat(order.map(function (i) { return { value: i, label: i }; })), render);

    function render() {
      var term = norm(q.value.trim()), d = dept.get(), i = ind.get(), shown = 0;
      main.textContent = '';
      data.departments.forEach(function (dp) {
        if (d !== 'all' && d !== dp.id) return;
        var agents = data.agents.filter(function (a) {
          if (a.dept !== dp.id || !a.useCase) return false;
          if (i !== 'all' && a.useCase.industry !== i) return false;
          var u = a.useCase;
          return !term || norm([a.name, u.scenario, u.before, u.after, u.benefit].join(' ')).indexOf(term) !== -1;
        });
        if (!agents.length) return;
        shown += agents.length;
        main.appendChild(el('section', { class: 'lib-sec', id: 'd-' + dp.id }, [
          el('div', { class: 'lib-sec-head' }, [el('h2', { text: dp.name }), el('p', { text: dp.tagline })]),
          el('div', { class: 'lib-grid' }, agents.map(caseCard))
        ]));
      });
      count.textContent = shown + (shown === 1 ? ' use case' : ' use cases');
      if (!shown) main.appendChild(el('p', { class: 'lib-empty', text: 'No use case matches. Clear the search or pick "All".' }));
    }
    q.addEventListener('input', render);
    render();
    followHash(function () { q.value = ''; dept.reset(); ind.reset(); }, render);
  }

  if (PAGE === 'wiki') pageWiki();
  else if (PAGE === 'cabinet') gate('Cabinet of Skills').then(pageCabinet);
  else if (PAGE === 'use-cases') gate('Use Cases').then(pageCases);
})();
