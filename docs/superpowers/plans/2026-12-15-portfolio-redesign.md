# Engineering Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert `site.swiftwf.com` into Amir Qayyum Khan's international-standard engineering portfolio while preserving Swift Workflow brand assets, live subpages, and Play Store legal routes, and previewing locally on a feature branch before deployment.

**Architecture:** Zero-build semantic HTML (`index.html`), dedicated design-token stylesheet (`assets/portfolio.css`), and modular vanilla JavaScript (`assets/safe-contact.js`, `assets/portfolio.js`) with Node's built-in `node:test` runner verifying scripts, donation cleanup, DOM structure, schema, and disk links. Existing `assets/theme.css` and `assets/galaxy.js` stay intact for `apps/*` and `swifttales/` subpages.

**Tech Stack:** HTML5, CSS3 custom properties, Vanilla ES5/UMD browser JS, Node.js (`v24`) `node:test`, Python `http.server` for local preview, `impeccable detect` for UI quality auditing.

**Spec:** [2026-12-15-portfolio-redesign-design.md](../specs/2026-12-15-portfolio-redesign-design.md)

## Global Constraints

- **No deployment:** Work strictly on local branch `feat/engineering-portfolio`; NEVER run `git push`.
- **Never stage `qa-agent/`:** Pass explicit file paths to `git add` in every commit.
- **Fonts:** `Schibsted Grotesk` (600, 700), `Source Sans 3` (400, 500, 600), `JetBrains Mono` (500 strictly for `<code>`). Never load `Inter` or `cdn.tailwindcss.com` on `index.html`.
- **Palette & Craft:** Ground `#0C0F14`, panels `#121720`/`#171F2B`, borders `#253041`, text `#F3F5F8`/`#B2BDCC`, accents `#2CC5A0` (jade) & `#E5A94B` (brass). Zero purple/violet gradients, zero `background-clip: text`, zero eyebrow chips above headings, zero section numbers, zero nested cards, zero zero-offset glows, zero generic repeated CTA labels, minimum `13px` (`0.8125rem`) text, padding `>= 24px` on bordered boxes.
- **Privacy & Accuracy:** Use verified facts from Amir's International CV only; no phone number in public HTML; zero donation asks anywhere.

## Review Focus

1. **In-page section anchor navigation (`#systems`, `#experience`, `#stack`, `#apps`, `#contact`)**: Clicking a section anchor must keep `#intro` visible and preserve the hash rather than resetting the URL to `#intro` and scrolling back to the top.
2. **Invalid or malicious YouTube video IDs in facade buttons**: `buildYoutubeEmbedSrc(videoId)` must strictly validate `/^[A-Za-z0-9_-]{11}$/` and return `null` on invalid inputs instead of interpolating untrusted strings into `iframe.src`.
3. **Custom email subject override on `safe-contact.js`**: `wireSafeContact` must use `data-mailto-subject` when set on the container and fall back to `'Engineering Inquiry - Amir Qayyum Khan'` without any donation/GPU wording.
4. **Legacy Play Store hash redirects & subviews (`#tax_privacy`, `#niama_policy`, `#arithmetic_magic`, `#arabic_words`, `#portfolio_pulse`, `#tos`)**: Must resolve cleanly without breaking Google Play listings.
5. **Broken local asset or subpage links**: Every relative `href`/`src` on `index.html` must exist on disk.

---

### Task 1: Contact & Portfolio Interaction Scripts (`assets/safe-contact.js`, `assets/portfolio.js`)

**Files:**
- Modify: `assets/safe-contact.js`
- Create: `assets/portfolio.js`
- Test: `tests/portfolio-scripts.test.mjs`

**Interfaces:**
- Produces in `assets/safe-contact.js`: `DEFAULT_SUBJECT`, `decodeEmail(encoded, shift) -> string`, `buildMailtoHref(email, subject) -> string`, `wireSafeContact(root, copyFn) -> void`.
- Produces in `assets/portfolio.js`: `LEGACY_HASH_REDIRECTS`, `SECTION_ANCHORS`, `VALID_PAGES`, `resolveHashAction(rawHash) -> { type, url?, pageId?, anchorId?, replaceHash? }`, `buildYoutubeEmbedSrc(videoId) -> string | null`, `wireYoutubeFacades(root) -> void`, `initPortfolio(win, doc) -> void`.

- [ ] **Step 1: Write the failing test in `tests/portfolio-scripts.test.mjs`**

Test `decodeEmail()`, `DEFAULT_SUBJECT`, `wireSafeContact` (including custom `data-mailto-subject` and fallback), `LEGACY_HASH_REDIRECTS`, `resolveHashAction` for legacy redirects, subviews, section anchors, and unknown hashes, plus `buildYoutubeEmbedSrc` valid and invalid IDs.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/portfolio-scripts.test.mjs`  
Expected: FAIL (`Cannot find module '../assets/portfolio.js'` and `decodeEmail()` mismatch).

- [ ] **Step 3: Implement `assets/safe-contact.js` and `assets/portfolio.js`**

Update `ENCODED_CONTACT`, `DEFAULT_SUBJECT`, and `data-mailto-subject` handling in `assets/safe-contact.js`. Create `assets/portfolio.js` as a clean UMD module handling hash routing, `.page-content` visibility via `hidden`, title updates, and click-to-play YouTube facade embedding with strict 11-char ID validation.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/portfolio-scripts.test.mjs`  
Expected: PASS (all assertions green).

- [ ] **Step 5: Commit**

```bash
git add tests/portfolio-scripts.test.mjs assets/safe-contact.js assets/portfolio.js
git commit -m "feat: update safe-contact email and add portfolio routing and video facade module"
```

---

### Task 2: Remove Donation Asks Across Subpages & Sitemap

**Files:**
- Modify: `donate/index.html`
- Modify: `swifttales/index.html`
- Modify: `sitemap.xml`
- Test: `tests/donation-cleanup.test.mjs`

**Interfaces:**
- Consumes: existing `swifttales/index.html`, `donate/index.html`, `sitemap.xml`.

- [ ] **Step 1: Write the failing test in `tests/donation-cleanup.test.mjs`**

Assert `donate/index.html` includes `noindex`, `http-equiv="refresh"`, `url=/` and excludes `/donation|NVIDIA GPU|Support Swift Workflow/i`; assert `swifttales/index.html` excludes `donate` / `Support / Donate` while retaining its YouTube and `../` links; assert `sitemap.xml` excludes `/donate/` while keeping all active app and SwiftTales URLs.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/donation-cleanup.test.mjs`  
Expected: FAIL on existing donation pages and sitemap entry.

- [ ] **Step 3: Update `donate/index.html`, `swifttales/index.html`, and `sitemap.xml`**

Replace `donate/index.html` with a minimal `noindex` HTML5 redirect to `/`; remove the `../donate/` link block from `swifttales/index.html`; remove the `/donate/` URL from `sitemap.xml`.

- [ ] **Step 4: Run tests to verify all pass**

Run: `node --test`  
Expected: PASS across both test files.

- [ ] **Step 5: Commit**

```bash
git add tests/donation-cleanup.test.mjs donate/index.html swifttales/index.html sitemap.xml
git commit -m "chore: remove donation CTAs and redirect /donate/ to portfolio root"
```

---

### Task 3: Engineering Portfolio Homepage & Design System (`assets/portfolio.css`, `index.html`)

**Files:**
- Create: `assets/portfolio.css`
- Modify: `index.html`
- Test: `tests/homepage-portfolio.test.mjs`

**Interfaces:**
- Consumes: `assets/safe-contact.js`, `assets/portfolio.js`, `assets/logo.png`, `assets/tax.webp`, `assets/tax-assistant-feature-banner-1024x500.webp`, `assets/portfolio_logo2.webp`, `assets/portfolio_graphics2.webp`, `assets/abc_magic.png`, `assets/arithmetic.png`, `assets/arabic-icon-512.webp`, `assets/swifttales-icon.png`.

- [ ] **Step 1: Write the failing test in `tests/homepage-portfolio.test.mjs`**

Verify title & `<h1>` (`Amir Qayyum Khan`), `Lead Full-Stack Engineer`, `Swift Workflow`, zero banned strings (`/donate|donation|NVIDIA GPU|cdn\.tailwindcss\.com|4200954|\+92/i`), personal LinkedIn & GitHub URLs, valid JSON-LD `Person` + `Organization` + 4 `MobileApplication` nodes, all 6 flagship systems, zero eager `<iframe>` tags, 3 YouTube facade IDs (`_MHtawuTyDw`, `pB-3bgPdO_0`, `qa8FPR0T5gs`), career entities (`Contour Software`, `Arbisoft`, `Open edX`, `FAST-NU`), `#portfolio_pulse` and `#tos` views, and that every local relative `href`/`src` resolves to a real file/directory on disk.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/homepage-portfolio.test.mjs`  
Expected: FAIL against legacy `index.html` and missing `assets/portfolio.css`.

- [ ] **Step 3: Create `assets/portfolio.css` and rewrite `index.html`**

Author `assets/portfolio.css` with all design tokens, responsive grids, editorial system rows, timeline, 4-column stack matrix, compact apps directory, video facade styles, `#portfolio_pulse` & `#tos` detail layout, themed browser surfaces, and reduced-motion rules. Author `index.html` with full semantic landmarks, Schema.org JSON-LD, all 6 flagship systems (including inline SVG architecture diagram for the n8n Queue Platform), career timeline, stack matrix, Tier 2 Swift Workflow apps, contact & legal footer, and `#portfolio_pulse` / `#tos` views.

- [ ] **Step 4: Run full test suite to verify pass**

Run: `node --test`  
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```bash
git add tests/homepage-portfolio.test.mjs assets/portfolio.css index.html
git commit -m "feat: redesign homepage as Amir Qayyum Khan engineering portfolio"
```

---

### Task 4: Local Preview Server, Impeccable Detector & Browser Verification

**Files:**
- Inspect/fix if needed: `index.html`, `assets/portfolio.css`

- [ ] **Step 1: Start local static server daemon on `127.0.0.1:8123`**

Run `python3 -m http.server 8123 --bind 127.0.0.1` with `IsDaemon: true`.

- [ ] **Step 2: Run `impeccable detect` statically and on live desktop & mobile viewports**

Run:
- `/home/amir/.gemini/config/skills/impeccable/scripts/impeccable detect index.html assets/portfolio.css swifttales/index.html`
- `/home/amir/.gemini/config/skills/impeccable/scripts/impeccable detect http://127.0.0.1:8123/`
- `/home/amir/.gemini/config/skills/impeccable/scripts/impeccable detect --viewport 390x844 http://127.0.0.1:8123/`

Fix any primary findings, re-run `node --test` and `impeccable detect` until exit code `0`, and commit fixes if any.

- [ ] **Step 3: Verify rendered preview in live browser via `browser` subagent**

Delegate to `browser` subagent (`Model: "flash"`) to open `http://127.0.0.1:8123/`, verify hero, email reveal, section anchors, video facade click-to-play, `#portfolio_pulse` subview & back navigation, `/donate/` redirect, and capture desktop & mobile screenshots.

- [ ] **Step 4: Final hygiene check (no push)**

Confirm `git status` shows only `qa-agent/` untracked, `git branch` is `feat/engineering-portfolio`, and `http://127.0.0.1:8123/` stays running for Amir's preview.
