import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const CORE_PAGES = [
  {
    rel: 'index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/og-image.png',
    isApp: false,
  },
  {
    rel: 'apps/pak-tax-advisor/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/tax-assistant-feature-banner-1024x500.png',
    isApp: true,
    expectedAlternateName: 'Pak Salaried Tax Advisor',
  },
  {
    rel: 'apps/abc-magic/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/abc-feature-graphic-1024x500.png',
    isApp: true,
    expectedAlternateName: 'ABC Magic: Kids English Learn',
  },
  {
    rel: 'apps/arithmetic-magic/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/math_arithmetic_magic_banner_1024x500.png',
    isApp: true,
  },
  {
    rel: 'apps/arabic-magic/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/arabic-eature-graphic-1024x500.png',
    isApp: true,
    expectedAlternateName: 'Arabic Magic: Daily Words',
  },
  {
    rel: 'swifttales/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/og-image.png',
    isApp: false,
  },
  {
    rel: 'ai-video/index.html',
    expectedOgImage: 'https://site.swiftwf.com/assets/og-image.png',
    isApp: false,
  },
];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function getMetaDescription(html) {
  const m =
    html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i) ||
    html.match(/<meta[^>]+content="([^"]*)"[^>]+name="description"/i);
  return m ? m[1].trim() : '';
}

function getJsonLdNodes(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  const nodes = [];
  for (const b of blocks) {
    const parsed = JSON.parse(b[1]);
    if (Array.isArray(parsed['@graph'])) {
      nodes.push(...parsed['@graph']);
    } else {
      nodes.push(parsed);
    }
  }
  return nodes;
}

test('all core pages have concise meta descriptions (<= 160 chars) and complete social tags', () => {
  for (const page of CORE_PAGES) {
    const html = read(page.rel);
    const desc = getMetaDescription(html);
    assert.ok(desc.length >= 100 && desc.length <= 160, `${page.rel} description length ${desc.length} outside 100..160`);
    assert.ok(html.includes(`property="og:image" content="${page.expectedOgImage}"`), `${page.rel} missing expected og:image`);
    assert.match(html, /property="og:image:alt"/, `${page.rel} missing og:image:alt`);
    assert.match(html, /name="twitter:title"/, `${page.rel} missing twitter:title`);
    assert.match(html, /name="twitter:description"/, `${page.rel} missing twitter:description`);
    assert.ok(html.includes(`name="twitter:image" content="${page.expectedOgImage}"`), `${page.rel} missing expected twitter:image`);
  }
});

test('all core pages include explicit width/height on images and preconnect for Google Fonts', () => {
  for (const page of CORE_PAGES) {
    const html = read(page.rel);
    assert.match(html, /rel="preconnect"\s+href="https:\/\/fonts\.googleapis\.com"/, `${page.rel} missing fonts.googleapis.com preconnect`);
    assert.match(html, /rel="preconnect"\s+href="https:\/\/fonts\.gstatic\.com"/, `${page.rel} missing fonts.gstatic.com preconnect`);

    const imgs = [...html.matchAll(/<img\s+([^>]+)>/gi)];
    assert.ok(imgs.length > 0, `${page.rel} expected at least one image`);
    for (const img of imgs) {
      assert.match(img[1], /\bwidth="/, `${page.rel} image missing width: ${img[0]}`);
      assert.match(img[1], /\bheight="/, `${page.rel} image missing height: ${img[0]}`);
    }
  }
});

test('homepage JSON-LD aligns Play Store alternateNames for ABC Magic and Arabic Magic', () => {
  const nodes = getJsonLdNodes(read('index.html'));
  const abc = nodes.find((n) => n['@type'] === 'MobileApplication' && n.name === 'ABC Magic: Kids Spelling Game');
  const arabic = nodes.find((n) => n['@type'] === 'MobileApplication' && n.name === 'Arabic Magic: Learn Arabic');
  assert.equal(abc?.alternateName, 'ABC Magic: Kids English Learn');
  assert.equal(arabic?.alternateName, 'Arabic Magic: Daily Words');
});

test('app pages include enriched MobileApplication + BreadcrumbList JSON-LD and cross-links', () => {
  const appSlugs = ['pak-tax-advisor', 'abc-magic', 'arithmetic-magic', 'arabic-magic'];
  for (const page of CORE_PAGES.filter((p) => p.isApp)) {
    const html = read(page.rel);
    const nodes = getJsonLdNodes(html);

    const appNode = nodes.find((n) => n['@type'] === 'MobileApplication');
    assert.ok(appNode, `${page.rel} missing MobileApplication JSON-LD`);
    assert.equal(appNode.image, page.expectedOgImage, `${page.rel} MobileApplication missing image`);
    assert.ok(typeof appNode.description === 'string' && appNode.description.length > 40, `${page.rel} MobileApplication missing description`);
    if (page.expectedAlternateName) {
      assert.equal(appNode.alternateName, page.expectedAlternateName, `${page.rel} MobileApplication alternateName mismatch`);
    }

    const breadcrumb = nodes.find((n) => n['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumb && Array.isArray(breadcrumb.itemListElement) && breadcrumb.itemListElement.length >= 2, `${page.rel} missing BreadcrumbList JSON-LD`);

    const currentSlug = page.rel.split('/')[1];
    const siblingSlugs = appSlugs.filter((s) => s !== currentSlug);
    for (const slug of siblingSlugs) {
      assert.ok(html.includes(`../${slug}/`), `${page.rel} missing cross-link to ../${slug}/`);
    }
  }
});

test('swifttales page includes Organization and BreadcrumbList JSON-LD', () => {
  const nodes = getJsonLdNodes(read('swifttales/index.html'));
  const org = nodes.find((n) => n['@type'] === 'Organization' && n.name === 'SwiftTales Studio');
  assert.ok(org, 'swifttales/index.html missing Organization JSON-LD');
  assert.ok(Array.isArray(org.sameAs) && org.sameAs.some((u) => u.includes('UChmkZDBavCfaxIceNkABJuQ')), 'SwiftTales JSON-LD missing YouTube sameAs');
  const breadcrumb = nodes.find((n) => n['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb && Array.isArray(breadcrumb.itemListElement) && breadcrumb.itemListElement.length >= 2, 'swifttales/index.html missing BreadcrumbList JSON-LD');
});

test('sitemap.xml includes lastmod timestamps for all URLs', () => {
  const xml = read('sitemap.xml');
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(urls.length, 7);
  assert.ok(xml.includes('https://site.swiftwf.com/ai-video/'), 'sitemap.xml missing ai-video URL');
  for (const u of urls) {
    assert.match(u[1], /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, `Missing <lastmod> in ${u[0]}`);
  }
});

test('all core pages use static portfolio.css without runtime Tailwind CDN or legacy galaxy assets', () => {
  for (const page of CORE_PAGES) {
    const html = read(page.rel);
    assert.match(html, /portfolio\.css/, `${page.rel} must load static portfolio.css`);
    assert.doesNotMatch(html, /cdn\.tailwindcss\.com/i, `${page.rel} must not load runtime Tailwind CDN`);
    assert.doesNotMatch(html, /assets\/theme\.css/i, `${page.rel} must not load legacy theme.css`);
    assert.doesNotMatch(html, /assets\/galaxy\.js/i, `${page.rel} must not load legacy galaxy.js`);
    assert.doesNotMatch(html, /text-gradient/i, `${page.rel} must not use gradient text`);
  }
});

test('cinema.swiftwf.com is showcased in homepage apps grid, JSON-LD, and all subpage cross-links', () => {
  const home = read('index.html');
  assert.match(home, /class="app-item"[^>]*href="https:\/\/cinema\.swiftwf\.com\/"/, 'Homepage #apps grid missing Cinema for AI Creators card');

  const homeNodes = getJsonLdNodes(home);
  const cinemaSite = homeNodes.find((n) => n['@type'] === 'WebSite' && n.url === 'https://cinema.swiftwf.com/');
  assert.ok(cinemaSite, 'Homepage JSON-LD missing WebSite node for https://cinema.swiftwf.com/');

  for (const page of CORE_PAGES.filter((p) => p.rel !== 'index.html')) {
    const html = read(page.rel);
    assert.ok(html.includes('href="https://cinema.swiftwf.com/"'), `${page.rel} missing cross-link to https://cinema.swiftwf.com/`);
  }
});
