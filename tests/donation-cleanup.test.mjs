import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('donate/index.html is a noindex redirect to root without donation asks', () => {
  const html = fs.readFileSync(path.join(ROOT, 'donate', 'index.html'), 'utf8');
  assert.match(html, /<meta[^>]+name=["']robots["'][^>]+content=["']noindex["']/i);
  assert.match(html, /<meta[^>]+http-equiv=["']refresh["'][^>]+content=["']0;\s*url=\/["']/i);
  assert.match(html, /window\.location\.replace\(['"]\/['"]\)/);
  assert.doesNotMatch(html, /donation|NVIDIA GPU|Support Swift Workflow/i);
});

test('swifttales/index.html removes donation CTA while preserving YouTube and home links', () => {
  const html = fs.readFileSync(path.join(ROOT, 'swifttales', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /donate/i);
  assert.doesNotMatch(html, /Support \/ Donate/i);
  assert.match(html, /https:\/\/www\.youtube\.com\/channel\/UChmkZDBavCfaxIceNkABJuQ/);
  assert.match(html, /href="\.\.\/"/);
});

test('sitemap.xml removes /donate/ while keeping core portfolio and app URLs', () => {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert.doesNotMatch(xml, /\/donate\//i);
  for (const expected of [
    'https://site.swiftwf.com/',
    'https://site.swiftwf.com/apps/pak-tax-advisor/',
    'https://site.swiftwf.com/apps/abc-magic/',
    'https://site.swiftwf.com/apps/arithmetic-magic/',
    'https://site.swiftwf.com/apps/arabic-magic/',
    'https://site.swiftwf.com/swifttales/',
  ]) {
    assert.ok(xml.includes(expected), `Missing sitemap URL: ${expected}`);
  }
});
