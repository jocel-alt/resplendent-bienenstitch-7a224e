#!/usr/bin/env node
/* Builds the 3 paste-ready systeme.io Raw HTML snippets for the AI Library.
   Run:  node systeme/build.js
   Content lives in library/data/*.json. Edit the JSON, run this again, paste the new file into systeme.io. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'paste-into-systeme');
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');

// sha256("cabinet-2026"). To change the password: replace this with the SHA-256 hash of the new one and rebuild.
const PASSWORD_HASH = '5d6129e7a09eca69d318951b512155758cb6043b883bc0c75be633bd1618f7b1';

const wiki = JSON.parse(fs.readFileSync(path.join(ROOT, 'library/data/wiki.json'), 'utf8'));
const agents = JSON.parse(fs.readFileSync(path.join(ROOT, 'library/data/agents.json'), 'utf8'));

const css = read('site.css') + '\n' + read('library.css');
const header = read('header.html');
const footer = read('footer.html');
const siteJs = read('site.js');
const libJs = read('library.js').replace('__PASSWORD_HASH__', PASSWORD_HASH);
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">';
const today = new Date().toISOString().slice(0, 10);

const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const tabs = (cur) => '<div class="lib-actions">' + [
  ['wiki', '/wiki', 'AI Wiki'], ['cabinet', '/cabinet', 'Cabinet of Skills'], ['use-cases', '/use-cases', 'Use Cases']
].map(([id, href, label]) => id === cur
  ? `<a class="btn btn-ghost" href="${href}" aria-current="page" style="background:rgba(255,255,255,.12)">${label}</a>`
  : `<a class="btn btn-ghost" href="${href}">${label}</a>`).join('') + '</div>';

const PAGES = {
  wiki: {
    title: 'AI Wiki',
    hero: `<p class="kicker">AI Library · Wiki</p>
   <h1>AI words, in <em>plain English</em></h1>
   <p>The terms you hear when people talk about AI agents, Claude, automation, marketing and CRMs. Each one has a short definition and a real small-business example.</p>
   <div class="lib-stats" id="wwjlib-stats"></div>
   <div class="lib-actions"><a class="btn btn-cta" href="https://www.workwithjocel.com/discovery-call-page" data-wwj-cta="wiki_hero">Book a discovery call <span aria-hidden="true">→</span></a><a class="btn btn-ghost" href="https://www.workwithjocel.com/service-map">See the service map</a></div>`,
    tools: `<label class="lib-search">${searchIcon}<input type="search" id="wwjlib-q" placeholder="Search a term, e.g. webhook" aria-label="Search terms"></label>
   <div class="lib-row" id="wwjlib-groups" role="group" aria-label="Filter by group"></div>
   <span class="lib-count" id="wwjlib-count" aria-live="polite"></span>`,
    data: { wiki },
    cta: `<section class="lib-cta"><div class="wrap">
  <p class="kicker">Next step</p>
  <h2>Thinking about an AI agent for your business?</h2>
  <p>I build and test AI agents, CRM workflows and automations for local service businesses, so they work before your customers ever use them.</p>
  <div class="lib-actions"><a class="btn btn-cta" href="https://www.workwithjocel.com/discovery-call-page" data-wwj-cta="wiki_footer_band">Book a discovery call <span aria-hidden="true">→</span></a><a class="btn btn-ghost" href="https://www.workwithjocel.com/services">Services &amp; packages</a></div>
 </div></section>`
  },
  cabinet: {
    title: 'Cabinet of Skills',
    hero: `<p class="kicker">AI Library · Private</p>
   <h1>Cabinet of <em>Skills</em></h1>
   <p>Every agent I can build, by department: what it does, what it needs, what it gives back, and the tools it uses. Hover a wiki tag to see its definition.</p>
   <div class="lib-stats" id="wwjlib-stats"></div>
   ${tabs('cabinet')}`,
    tools: `<label class="lib-search">${searchIcon}<input type="search" id="wwjlib-q" placeholder="Search skills, tools, outputs…" aria-label="Search agents"></label>
   <div class="lib-row" id="wwjlib-dept" role="group" aria-label="Department"><span class="lib-row-label">Department</span></div>
   <div class="lib-row" id="wwjlib-ind" role="group" aria-label="Industry"><span class="lib-row-label">Industry</span></div>
   <span class="lib-count" id="wwjlib-count" aria-live="polite"></span>`,
    data: { wiki, agents },
    cta: ''
  },
  'use-cases': {
    title: 'Use Cases',
    hero: `<p class="kicker">AI Library · Private</p>
   <h1>Use <em>Cases</em></h1>
   <p>One real-world example for every agent in the Cabinet: the problem, before and after, and how it helps the business. Filter by industry to prepare for a client call.</p>
   <div class="lib-stats" id="wwjlib-stats"></div>
   ${tabs('use-cases')}`,
    tools: `<label class="lib-search">${searchIcon}<input type="search" id="wwjlib-q" placeholder="Search problems and benefits…" aria-label="Search use cases"></label>
   <div class="lib-row" id="wwjlib-dept" role="group" aria-label="Department"><span class="lib-row-label">Department</span></div>
   <div class="lib-row" id="wwjlib-ind" role="group" aria-label="Industry"><span class="lib-row-label">Industry</span></div>
   <span class="lib-count" id="wwjlib-count" aria-live="polite"></span>`,
    data: { agents },
    cta: ''
  }
};

// JSON inside a <script> tag: escape "</" and the two JS line separators so nothing can break out of it.
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));

fs.mkdirSync(OUT, { recursive: true });
for (const [id, p] of Object.entries(PAGES)) {
  const html = `<!-- WWJ AI Library · ${p.title} (/${id}) · paste into ONE systeme.io Raw HTML block · built ${today} -->
${FONTS}
<style>
${css}
</style>

<div class="wwjlib" data-wwj-page="${id}">
${header}
<div class="lib-page">
 <section class="lib-hero"><div class="wrap">
   ${p.hero}
 </div></section>
 <div class="lib-tools"><div class="wrap">
   ${p.tools}
 </div></div>
 <main class="lib-main"><div class="wrap" id="wwjlib-main"><p class="lib-empty">Loading…</p></div></main>
 ${p.cta}
</div>
${footer}
</div>
<script type="application/json" id="wwjlib-data">${safeJson(p.data)}</script>
<script>
${libJs}
</script>
<script>
${siteJs}
</script>
`;
  fs.writeFileSync(path.join(OUT, id + '.html'), html);
  console.log(`${id}.html  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
}
