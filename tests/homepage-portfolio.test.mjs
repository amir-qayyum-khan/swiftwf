import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function readHomepage() {
  return fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
}

test('homepage establishes Amir Qayyum Khan identity and Swift Workflow studio brand', () => {
  const html = readHomepage();
  assert.match(html, /<title>[^<]*Amir Qayyum Khan[^<]*Swift Workflow[^<]*<\/title>/);
  assert.match(html, /<h1[^>]*>\s*Amir Qayyum Khan\s*<\/h1>/);
  assert.match(html, /Lead Full-Stack Engineer/);
  assert.match(html, /Swift Workflow/);
  assert.match(html, /src="assets\/logo\.png"/);
});

test('homepage excludes donation asks, Tailwind CDN, and personal phone number', () => {
  const html = readHomepage();
  assert.doesNotMatch(html, /donate|donation|NVIDIA GPU|cdn\.tailwindcss\.com|4200954|\+92/i);
  assert.match(html, /href="assets\/portfolio\.css"/);
  assert.match(html, /src="assets\/safe-contact\.js"/);
  assert.match(html, /src="assets\/portfolio\.js"/);
});

test('homepage includes personal LinkedIn, GitHub, and valid Person + Organization JSON-LD', () => {
  const html = readHomepage();
  assert.match(html, /https:\/\/www\.linkedin\.com\/in\/amir-qayyum-khan\//);
  assert.match(html, /https:\/\/github\.com\/amir-qayyum-khan\?tab=repositories/);

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'Expected JSON-LD script block');
  const schema = JSON.parse(ldMatch[1]);
  assert.ok(Array.isArray(schema['@graph']), 'Expected @graph array');

  const person = schema['@graph'].find((node) => node['@type'] === 'Person');
  assert.ok(person, 'Expected Person node in JSON-LD');
  assert.equal(person.name, 'Amir Qayyum Khan');
  assert.match(person.jobTitle, /Lead Full-Stack Engineer/);
  assert.ok(
    Array.isArray(person.sameAs) &&
      person.sameAs.includes('https://www.linkedin.com/in/amir-qayyum-khan/') &&
      person.sameAs.includes('https://github.com/amir-qayyum-khan?tab=repositories'),
    'Person sameAs must include personal LinkedIn and GitHub'
  );

  const org = schema['@graph'].find((node) => node['@type'] === 'Organization');
  assert.ok(org, 'Expected Organization node in JSON-LD');
  assert.equal(org.name, 'Swift Workflow');

  const apps = schema['@graph'].filter((node) => node['@type'] === 'MobileApplication');
  assert.equal(apps.length, 4);
});

test('homepage features all 7 flagship systems and click-to-play YouTube facades without eager iframes', () => {
  const html = readHomepage();
  for (const snippet of [
    'https://github.com/amir-qayyum-khan/qa-skill',
    'https://github.com/amir-qayyum-khan/cinema-skill',
    'https://cinema.swiftwf.com/',
    'https://github.com/amir-qayyum-khan/coding-mentor',
    'https://www.agensi.io/skills/coding-mentor',
    'https://youtu.be/GCc3upcIm6M',
    'apps/pak-tax-advisor/',
    'Income Tax Ordinance',
    'RAG',
    'n8n',
    'PostgreSQL',
    'Redis',
    'OpenAPI',
    '#portfolio_pulse',
    'intro-video',
  ]) {
    assert.ok(html.includes(snippet), `Missing flagship system detail: ${snippet}`);
  }

  assert.doesNotMatch(html, /<iframe/i, 'Homepage static HTML should use click-to-play facades instead of eager iframes');
  for (const id of ['_MHtawuTyDw', 'pB-3bgPdO_0', 'GCc3upcIm6M', 'qa8FPR0T5gs']) {
    assert.ok(html.includes(`data-youtube-id="${id}"`), `Missing YouTube facade for ${id}`);
  }
  assert.match(
    html,
    /<nav class="site-nav"[^>]*>[\s\S]*?href="ai-video\/"[\s\S]*?<\/nav>/,
    'Homepage primary nav missing AI Video link'
  );
  assert.match(
    html,
    /class="app-item"[^>]*href="ai-video\/"/,
    'Homepage #apps grid missing AI Video & Cinema Skills card'
  );
  assert.match(
    html,
    /class="app-item"[^>]*href="https:\/\/www\.agensi\.io\/skills\/coding-mentor"/,
    'Homepage #apps grid missing Coding Mentor Skill card'
  );
});

test('homepage includes career highlights, stack, subviews, and valid local asset/subpage targets', () => {
  const html = readHomepage();
  for (const careerToken of [
    'Contour Software',
    'Arbisoft',
    'Open edX',
    'Khaleef Technologies',
    'Sr. Software Engineer &amp; Team Lead',
    'Feb 2014 - Dec 2014',
    'Confiz Limited',
    'Jun 2012 - Jan 2014',
    'Technosoft Solution',
    'Mar 2011 - May 2012',
    'FAST-NU',
  ]) {
    assert.ok(html.includes(careerToken), `Missing career entity: ${careerToken}`);
  }
  const timelineItems = html.match(/<article class="timeline-item">/g) || [];
  assert.equal(timelineItems.length, 6, 'Expected 6 separate timeline entries (5 roles + education)');

  assert.match(html, /id="portfolio_pulse"[^>]*class="[^"]*page-content/);
  assert.match(html, /id="tos"[^>]*class="[^"]*page-content/);

  const requiredLocalPaths = [
    'assets/portfolio.css',
    'assets/safe-contact.js',
    'assets/portfolio.js',
    'assets/logo.png',
    'assets/tax.webp',
    'assets/tax-assistant-feature-banner-1024x500.webp',
    'assets/portfolio_logo2.webp',
    'assets/portfolio_graphics2.webp',
    'assets/abc_magic.png',
    'assets/arithmetic.png',
    'assets/arabic-icon-512.webp',
    'assets/swifttales-icon.png',
    'apps/pak-tax-advisor/',
    'apps/abc-magic/',
    'apps/arithmetic-magic/',
    'apps/arabic-magic/',
    'swifttales/',
    'ai-video/',
    'swifttales/privacy/',
    'swifttales/terms/',
    'tos/index.html',
    'pak-salaried-tax-advisor/privacy-policy.html',
    'abc_magic/tax-privacy.html',
    'arith_magic/privacy-policy.html',
    'PortfolioPulse/privacy.html',
    'arabic_magic/index.html',
  ];

  for (const rel of requiredLocalPaths) {
    assert.ok(html.includes(rel), `Expected reference in index.html: ${rel}`);
    const fullPath = path.join(ROOT, rel);
    assert.ok(fs.existsSync(fullPath), `Expected local target to exist on disk: ${rel}`);
  }
});

test('assets/portfolio.css defines slate/jade design tokens without banned AI defaults', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets', 'portfolio.css'), 'utf8');
  assert.match(css, /#0c0f14/i);
  assert.match(css, /#2cc5a0/i);
  assert.match(css, /Schibsted Grotesk/);
  assert.match(css, /Source Sans 3/);
  assert.doesNotMatch(css, /background-clip:\s*text/i);
  assert.doesNotMatch(css, /font-family:[^;]*\bInter\b/i);
});
