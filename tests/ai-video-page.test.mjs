import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function readAiVideoPage() {
  return fs.readFileSync(path.join(ROOT, 'ai-video', 'index.html'), 'utf8');
}

test('ai-video/index.html uses static portfolio.css and safe-contact.js without portfolio.js or eager iframes', () => {
  const html = readAiVideoPage();
  assert.match(html, /<link rel="canonical" href="https:\/\/site\.swiftwf\.com\/ai-video\/">/);
  assert.match(html, /href="\.\.\/assets\/portfolio\.css"/);
  assert.match(html, /src="\.\.\/assets\/safe-contact\.js"/);
  assert.doesNotMatch(html, /assets\/portfolio\.js/i);
  assert.doesNotMatch(html, /<iframe/i);
  assert.doesNotMatch(html, /donate|donation|NVIDIA GPU|cdn\.tailwindcss\.com|4200954|\+92/i);
});

test('ai-video/index.html includes valid CollectionPage and BreadcrumbList JSON-LD', () => {
  const html = readAiVideoPage();
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'Expected JSON-LD script block');
  const schema = JSON.parse(ldMatch[1]);
  assert.ok(Array.isArray(schema['@graph']), 'Expected @graph array');

  const collection = schema['@graph'].find((n) => n['@type'] === 'CollectionPage');
  assert.ok(collection, 'Expected CollectionPage node in JSON-LD');
  assert.equal(collection.url, 'https://site.swiftwf.com/ai-video/');

  const breadcrumb = schema['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
  assert.ok(
    breadcrumb && Array.isArray(breadcrumb.itemListElement) && breadcrumb.itemListElement.length >= 2,
    'Expected BreadcrumbList with at least 2 items'
  );
});

test('ai-video/index.html showcases both live websites and all three open-source repositories', () => {
  const html = readAiVideoPage();
  for (const href of [
    'https://cinema.swiftwf.com/',
    'https://content.swiftwf.com/',
    'https://github.com/amir-qayyum-khan/cinema-skill',
    'https://github.com/amir-qayyum-khan/cinema-guide',
    'https://github.com/amir-qayyum-khan/muslim-names-tts',
    'https://youtu.be/pB-3bgPdO_0',
  ]) {
    assert.ok(html.includes(`href="${href}"`), `Missing expected public link: ${href}`);
  }
});

test('ai-video/index.html lists all 5 private repos with Private Repo status, descriptions, and contact CTA without dead GitHub links', () => {
  const html = readAiVideoPage();
  const privateRepos = [
    'flow-mcp',
    'cowriter-skill',
    'intro-skill',
    'cast-design-skill',
    'blender-skill',
  ];

  for (const repo of privateRepos) {
    assert.ok(html.includes(repo), `Missing private repository entry: ${repo}`);
    assert.doesNotMatch(
      html,
      new RegExp(`href="https://github\\.com/amir-qayyum-khan/${repo}`, 'i'),
      `Private repo ${repo} must not link directly to a 404 GitHub URL`
    );
  }

  const privateBadges = html.match(/Private Repo/g) || [];
  assert.ok(privateBadges.length >= 5, `Expected at least 5 Private Repo badges, found ${privateBadges.length}`);
  assert.match(html, /#contact-video/);
  assert.ok(html.includes('href="https://youtu.be/r0khvjZ_WaI"'), 'Missing cowriter-skill YouTube intro link');
  assert.ok(html.includes('href="https://www.agensi.io/skills/intro-video"'), 'Missing intro-skill Agensi link');
  assert.ok(html.includes('href="https://youtu.be/qa8FPR0T5gs"'), 'Missing intro-skill YouTube demo link');
});

test('ai-video/index.html includes safe-contact inquiry section, LinkedIn link, and home/app cross-links', () => {
  const html = readAiVideoPage();
  assert.match(html, /id="contact-video"/);
  assert.match(html, /data-safe-contact/);
  assert.match(html, /data-mailto-subject="AI Video Skills &amp; Custom Workflow Inquiry"|data-mailto-subject="AI Video Skills & Custom Workflow Inquiry"/);
  for (const attr of [
    'data-reveal-email',
    'data-email-panel',
    'data-email-output',
    'data-mailto-link',
    'data-copy-email',
    'data-copy-status',
  ]) {
    assert.ok(html.includes(attr), `Missing safe-contact attribute: ${attr}`);
  }
  assert.ok(html.includes('href="https://www.linkedin.com/in/amir-qayyum-khan/"'));
  assert.ok(html.includes('href="../"'));
  assert.ok(html.includes('href="../swifttales/"'));
  assert.ok(html.includes('href="../apps/pak-tax-advisor/"'));
});
