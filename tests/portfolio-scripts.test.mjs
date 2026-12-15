import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function createFakeElement(attrs = {}) {
  const listeners = new Map();
  const classes = new Set(['hidden']);
  const children = [];
  return {
    textContent: '',
    href: '',
    src: '',
    title: '',
    allow: '',
    referrerPolicy: '',
    allowFullscreen: false,
    className: '',
    attributes: { ...attrs },
    children,
    classList: {
      add: (...names) => names.forEach((n) => classes.add(n)),
      remove: (...names) => names.forEach((n) => classes.delete(n)),
      contains: (name) => classes.has(name),
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    },
    setAttribute(name, val) {
      this.attributes[name] = String(val);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(type) {
      for (const fn of listeners.get(type) || []) {
        fn({ preventDefault() {} });
      }
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      children.length = 0;
      children.push(...nodes);
    },
  };
}

test('safe-contact decodes amir.qayyum.khan@gmail.com and uses engineering inquiry subject', () => {
  const safeContact = require('../assets/safe-contact.js');
  assert.equal(safeContact.decodeEmail(), 'amir.qayyum.khan@gmail.com');
  assert.equal(safeContact.DEFAULT_SUBJECT, 'Engineering Inquiry - Amir Qayyum Khan');
  assert.doesNotMatch(safeContact.DEFAULT_SUBJECT, /donate|donation|gpu/i);
});

test('safe-contact wires reveal, custom subject override, and copy callback', async () => {
  const safeContact = require('../assets/safe-contact.js');
  const revealBtn = createFakeElement();
  revealBtn.classList.remove('hidden');
  const panel = createFakeElement();
  const output = createFakeElement();
  const mailtoLink = createFakeElement();
  const copyBtn = createFakeElement();
  const copyStatus = createFakeElement();

  const elements = {
    '[data-reveal-email]': revealBtn,
    '[data-email-panel]': panel,
    '[data-email-output]': output,
    '[data-mailto-link]': mailtoLink,
    '[data-copy-email]': copyBtn,
    '[data-copy-status]': copyStatus,
  };

  const root = {
    getAttribute: (name) => (name === 'data-mailto-subject' ? 'Lead Full-Stack Role Inquiry' : null),
    querySelector: (selector) => elements[selector] || null,
  };

  let copiedValue = null;
  safeContact.wireSafeContact(root, (text) => {
    copiedValue = text;
    return Promise.resolve();
  });

  revealBtn.dispatchEvent('click');
  assert.equal(output.textContent, 'amir.qayyum.khan@gmail.com');
  assert.equal(
    mailtoLink.href,
    'mailto:amir.qayyum.khan@gmail.com?subject=' + encodeURIComponent('Lead Full-Stack Role Inquiry')
  );
  assert.equal(panel.classList.contains('hidden'), false);
  assert.equal(revealBtn.classList.contains('hidden'), true);

  copyBtn.dispatchEvent('click');
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(copiedValue, 'amir.qayyum.khan@gmail.com');
  assert.equal(copyStatus.textContent, 'Copied!');
});

test('safe-contact falls back to DEFAULT_SUBJECT when data-mailto-subject is absent', () => {
  const safeContact = require('../assets/safe-contact.js');
  const revealBtn = createFakeElement();
  const panel = createFakeElement();
  const output = createFakeElement();
  const mailtoLink = createFakeElement();
  const elements = {
    '[data-reveal-email]': revealBtn,
    '[data-email-panel]': panel,
    '[data-email-output]': output,
    '[data-mailto-link]': mailtoLink,
  };
  const root = {
    getAttribute: () => null,
    querySelector: (selector) => elements[selector] || null,
  };

  safeContact.wireSafeContact(root);
  revealBtn.dispatchEvent('click');
  assert.equal(
    mailtoLink.href,
    'mailto:amir.qayyum.khan@gmail.com?subject=' + encodeURIComponent('Engineering Inquiry - Amir Qayyum Khan')
  );
});

test('portfolio.js preserves legacy Play Store hash redirects', () => {
  const portfolio = require('../assets/portfolio.js');
  assert.deepEqual(portfolio.LEGACY_HASH_REDIRECTS, {
    tax_privacy: 'apps/pak-tax-advisor/',
    niama_policy: 'apps/abc-magic/',
    arithmetic_magic: 'apps/arithmetic-magic/',
    arabic_words: 'apps/arabic-magic/',
  });

  assert.deepEqual(portfolio.resolveHashAction('#tax_privacy'), {
    type: 'redirect',
    url: 'apps/pak-tax-advisor/',
  });
  assert.deepEqual(portfolio.resolveHashAction('#niama_policy'), {
    type: 'redirect',
    url: 'apps/abc-magic/',
  });
});

test('portfolio.js routes subviews, section anchors, and unknown hashes accurately', () => {
  const portfolio = require('../assets/portfolio.js');

  assert.deepEqual(portfolio.resolveHashAction('#portfolio_pulse'), {
    type: 'view',
    pageId: 'portfolio_pulse',
    replaceHash: false,
  });
  assert.deepEqual(portfolio.resolveHashAction('#tos'), {
    type: 'view',
    pageId: 'tos',
    replaceHash: false,
  });

  for (const anchor of ['systems', 'experience', 'stack', 'apps', 'contact']) {
    assert.deepEqual(portfolio.resolveHashAction('#' + anchor), {
      type: 'anchor',
      pageId: 'intro',
      anchorId: anchor,
    });
  }

  assert.deepEqual(portfolio.resolveHashAction(''), {
    type: 'view',
    pageId: 'intro',
    replaceHash: false,
  });
  assert.deepEqual(portfolio.resolveHashAction('#intro'), {
    type: 'view',
    pageId: 'intro',
    replaceHash: false,
  });
  assert.deepEqual(portfolio.resolveHashAction('#nonexistent'), {
    type: 'view',
    pageId: 'intro',
    replaceHash: true,
  });
});

test('portfolio.js validates YouTube IDs and builds privacy-enhanced embed URLs', () => {
  const portfolio = require('../assets/portfolio.js');

  assert.equal(
    portfolio.buildYoutubeEmbedSrc('_MHtawuTyDw'),
    'https://www.youtube-nocookie.com/embed/_MHtawuTyDw?autoplay=1&rel=0'
  );
  assert.equal(
    portfolio.buildYoutubeEmbedSrc('pB-3bgPdO_0'),
    'https://www.youtube-nocookie.com/embed/pB-3bgPdO_0?autoplay=1&rel=0'
  );
  assert.equal(
    portfolio.buildYoutubeEmbedSrc('qa8FPR0T5gs'),
    'https://www.youtube-nocookie.com/embed/qa8FPR0T5gs?autoplay=1&rel=0'
  );

  assert.equal(portfolio.buildYoutubeEmbedSrc(''), null);
  assert.equal(portfolio.buildYoutubeEmbedSrc('short'), null);
  assert.equal(portfolio.buildYoutubeEmbedSrc('../../etc/passwd'), null);
  assert.equal(portfolio.buildYoutubeEmbedSrc('abc12345678?evil=1'), null);
});
