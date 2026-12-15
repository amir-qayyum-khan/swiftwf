# Engineering Portfolio Redesign Specification (`site.swiftwf.com`)

**Date:** 2026-12-15  
**Owner:** Amir Qayyum Khan  
**Brand Umbrella:** Swift Workflow  
**Branch:** `feat/engineering-portfolio` (preview locally before merging/deploying to `main`)

---

## 1. Purpose & Success Criteria

Transform `https://site.swiftwf.com/` from an anonymous consumer app & donation landing page into **Amir Qayyum Khan's** national- and international-standard software engineering portfolio suitable for CV presentation, while preserving the **Swift Workflow** studio name, existing logos, app subpages (`apps/*`, `swifttales/`), and Google Play legal/privacy routes.

### Critical Fixes Addressing CV Review
1. **Clear Personal Attribution:** Put **Amir Qayyum Khan — Lead Full-Stack Engineer (React, TypeScript, Python)** front-and-center in `<title>`, `<h1>`, hero summary, navigation, and `Person` Schema.org JSON-LD.
2. **Engineering Depth Over Consumer Blurbs:** Lead with 6 Flagship Engineering & Open-Source Systems featuring problem statements, architecture, stack tags, code/live links, and click-to-play video previews, backed by compact career highlights and a 4-pillar technical stack matrix.
3. **Zero Donation Asks:** Remove all donation CTAs, GPU requests, and `/donate/` links from `index.html`, `swifttales/index.html`, `sitemap.xml`, and `assets/safe-contact.js`; replace `donate/index.html` with an instant `noindex` redirect to `/`.
4. **Preserve Live Products & Legal Routes:** Keep `apps/pak-tax-advisor/`, `apps/abc-magic/`, `apps/arithmetic-magic/`, `apps/arabic-magic/`, `swifttales/`, `#portfolio_pulse`, `#tos`, legacy hash redirects (`#tax_privacy`, `#niama_policy`, `#arithmetic_magic`, `#arabic_words`), and all Play Store privacy/terms pages intact.
5. **Privacy Hygiene:** Expose spam-safe click-to-reveal email (`amir.qayyum.khan@gmail.com`) via `assets/safe-contact.js`, personal LinkedIn (`https://www.linkedin.com/in/amir-qayyum-khan/`), and personal GitHub (`https://github.com/amir-qayyum-khan?tab=repositories`). Omit personal phone number from public HTML.

---

## 2. Technical Architecture

- **Zero-Build Static Architecture:** Plain HTML5, CSS3 (`assets/portfolio.css`), and progressive vanilla JS (`assets/safe-contact.js`, `assets/portfolio.js`) served directly from GitHub Pages with zero build step or runtime CSS compiler (`cdn.tailwindcss.com` removed from `index.html`).
- **Scoped Stylesheet:** `assets/portfolio.css` powers the homepage (`index.html`), leaving `assets/theme.css` and `assets/galaxy.js` untouched so existing app subpages (`apps/*`, `swifttales/`) continue rendering without regression.
- **Visual Direction & Craft Standards:**
  - **Typography:** `Schibsted Grotesk` (600, 700) for headings/navigation, `Source Sans 3` (400, 500, 600) for body/UI, `JetBrains Mono` (500) strictly for CLI commands (`/qa`, `/cinema`, `/intro-video`). Explicit `body { font-size: 16px; line-height: 1.65; }`, clear heading step scale (`h1` `2.75rem` desktop / `2.125rem` mobile, `h2` `1.875rem`, `h3` `1.25rem`), `text-wrap: balance`, `max-width: 68ch` on prose, minimum text size `0.8125rem` (`13px`).
  - **Color System:** Deep slate/graphite ground `#0C0F14`, elevated panels `#121720` / `#171F2B`, hairline border `#253041`, primary ink `#F3F5F8`, cool secondary ink `#B2BDCC`, Signal Jade primary accent `#2CC5A0` (`#061A14` dark ink on filled primary buttons), warm brass `#E5A94B` secondary accent. Zero purple/violet gradients, zero `background-clip: text`, zero glow halos or blinking/pulsing decorations.
  - **No Eyebrows or Card-in-Card Clutter:** Subtitles sit below headings; editorial 2-column case-study rows separated by crisp hairlines replace icon-tile grids; every CTA carries a specific, non-repeated label.
  - **Browser Surface Polish:** Custom `::selection`, `:focus-visible`, `scrollbar-color`, `text-underline-offset: 0.2em`, and `tabular-nums` for dates and metrics.

---

## 3. Information Architecture (`index.html`)

1. **Sticky Header:** `assets/logo.png`, **Amir Qayyum Khan · Swift Workflow**, section links (`Systems`, `Experience`, `Stack`, `Apps`, `Contact`), plus personal GitHub (`https://github.com/amir-qayyum-khan?tab=repositories`) and LinkedIn (`https://www.linkedin.com/in/amir-qayyum-khan/`).
2. **Executive Hero:**
   - `<h1>Amir Qayyum Khan</h1>`
   - Role subtitle: `Lead Full-Stack Engineer (React, TypeScript, Python)`
   - Bio grounded strictly in CV facts: 15+ years shipping web, mobile, and AI-powered products across Europe and global markets; leads a 4-developer UI team inside an 18-person cross-functional team on WeCor; founder of **Swift Workflow**, an independent engineering studio & open-source lab.
   - Structured fact list (`<dl>`): `Lahore, Pakistan`, `Remote: US Eastern & EMEA overlap`, `15+ Years Experience`, `Principal Software Engineer`, `BS CS, FAST-NU`.
   - Primary CTAs (`Explore Systems`, `GitHub Repositories`, `LinkedIn Profile`) + spam-safe click-to-reveal email control (`Reveal Email` -> `amir.qayyum.khan@gmail.com`).
3. **Tier 1 (`#systems`) — 6 Flagship Engineering & Open-Source Systems:**
   1. **`qa-skill` (Open-Source AI QA Agent):** Automated feature QA for Claude Code, Cursor, and Antigravity (`/qa`, `/qa-init`, `/qa-files`); runs lint/security scans, proves bugs with failing unit tests, records Playwright E2E walkthrough videos, runs k6 load tests, and outputs an 8-tab offline HTML report. Links: `https://github.com/amir-qayyum-khan/qa-skill` + click-to-play YouTube facade (`_MHtawuTyDw`).
   2. **`cinema-skill` & `cinema.swiftwf.com` (Cinematography Prompt Compiler & Visual Guide):** Open-source `/cinema` and `/cinema audit` skill backed by a 177-technique cinematography catalogue (shot sizes, angles, lenses, camera movement, lighting, conflict checks) for Kling, Google Flow, and Runway. Links: `https://cinema.swiftwf.com/`, `https://github.com/amir-qayyum-khan/cinema-skill` + click-to-play YouTube facade (`pB-3bgPdO_0`).
   3. **Pakistan Salary Tax Calculator (Offline Tax Engine + Legal RAG):** Android app (`apps/pak-tax-advisor/`, Play Store `com.swiftwf.pak_tax_advisor`) for FY 2026-27 combining a deterministic offline tax calculator with AI/RAG personalized tax-saving workflows over Pakistan's Income Tax Ordinance. Visual: `assets/tax-assistant-feature-banner-1024x500.webp` + `assets/tax.webp`.
   4. **Self-Hosted n8n Distributed Automation Platform:** Queue-mode n8n cluster with worker nodes, PostgreSQL, and Redis on Railway behind an OpenAPI webhook gateway powering stock portfolio tracking, voice-over synthesis, multi-platform video publishing, and tax advisory pipelines. Visual: inline authored SVG architecture diagram (`Webhook Gateway -> Redis Queue -> Worker Pool + PostgreSQL`).
   5. **PortfolioPulse (Local-First Investment Risk Analyzer):** Android app (`#portfolio_pulse`, Play Store `com.swiftwf.PortfolioPulse`) keeping portfolio allocations 100% on-device while analyzing macro-economic impact, market sentiment, SIP allocation, and rule-based rebalance signals. Visual: `assets/portfolio_graphics2.webp` + `assets/portfolio_logo2.webp`.
   6. **AI Video Orchestration Pipeline & `intro-video` CLI Skill:** ~80%-automated Python orchestration pipeline (topic research, episode scripting, Google Flow / Kling image and video generation with human-in-the-loop review) powering `swifttales/`, alongside `/intro-video` (repo analysis, scripted narration via default voice or ElevenLabs/MCP, and captioned MP4 rendering). Links: `swifttales/`, `https://www.agensi.io/skills/intro-video` (`View intro-video on Agensi ↗`) + click-to-play YouTube facade (`qa8FPR0T5gs`).
4. **Career Highlights & Education (`#experience`):**
   - `2018 - Present`: **Principal Software Engineer · Contour Software, Lahore** — Leads UI team of 4 within an 18-person cross-functional team on WeCor (European transportation management product); led and trained 5 developers on a legacy UI unit-testing initiative; built Electron/React test-runner dashboard with offline Qwen3 via `node-llama-cpp`, offline Nordic-to-English Jira/Confluence translation tooling, and Contour HR GPT (Gemini + Pinecone semantic search over PDF policies).
   - `2015 - 2018`: **Principal Software Engineer · Arbisoft, Lahore** — Full-stack Python/Django and React engineer on MITx / Open edX platforms (MicroMasters, SGA, CCX, LORE); led a team of 5 customizing edX for hiring assessments and employee training.
   - `2011 - 2014`: **Senior & Software Engineer · Khaleef Technologies, Confiz Solution, Techno-soft** — Android applications, Python/Django server backends, and Java/Spring enterprise web systems.
   - `2007 - 2011`: **BS in Computer Science · National University of Computer and Emerging Sciences (FAST-NU), Lahore**.
5. **Technical Stack (`#stack`):** 4-column specification matrix (*Frontend & Desktop*, *Backend & Data*, *Testing & Automation*, *AI Systems & Local Models*).
6. **Tier 2 (`#apps`) — More Swift Workflow Apps & Web Tools:** Compact directory preserving logos and links for `Content Radar` (`https://content.swiftwf.com/`), `DietFlow` (`https://dietflow.swiftwf.com/`), `Fat Loss Guide` (`https://fatloss.swiftwf.com/`), `SwiftTales Studio` (`swifttales/`), `ABC Magic` (`apps/abc-magic/`), `Arithmetic Magic` (`apps/arithmetic-magic/`), and `Arabic Magic` (`apps/arabic-magic/`).
7. **Contact & Legal Footer (`#contact`):** LinkedIn, GitHub Repositories, click-to-reveal email, Google Play developer profile (`8885232437139658586`), YouTube (`@Swift_workflow`), and Play Store privacy/terms links (`tos/index.html`, `#tos`, and all app privacy pages).
8. **Preserved Hash Subviews:** `#portfolio_pulse` and `#tos` inside `.page-content` containers with clean return links to `#intro`, plus legacy hash redirects (`#tax_privacy`, `#niama_policy`, `#arithmetic_magic`, `#arabic_words`).
