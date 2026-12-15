(function (rootScope, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', function () {
            api.initPortfolio(window, document);
        });
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const LEGACY_HASH_REDIRECTS = {
        tax_privacy: 'apps/pak-tax-advisor/',
        niama_policy: 'apps/abc-magic/',
        arithmetic_magic: 'apps/arithmetic-magic/',
        arabic_words: 'apps/arabic-magic/',
    };

    const SECTION_ANCHORS = ['systems', 'experience', 'stack', 'apps', 'contact'];
    const VALID_PAGES = ['intro', 'portfolio_pulse', 'tos'];

    const PAGE_TITLES = {
        intro: 'Amir Qayyum Khan · Lead Full-Stack Engineer | Swift Workflow',
        portfolio_pulse: 'PortfolioPulse · Amir Qayyum Khan · Swift Workflow',
        tos: 'Terms of Service · Swift Workflow',
    };

    const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

    /**
     * Resolve URL hash into a navigation action without breaking in-page section anchors.
     */
    function resolveHashAction(rawHash) {
        const clean = typeof rawHash === 'string' ? rawHash.replace(/^#/, '') : '';
        if (!clean || clean === 'intro') {
            return { type: 'view', pageId: 'intro', replaceHash: false };
        }
        if (Object.prototype.hasOwnProperty.call(LEGACY_HASH_REDIRECTS, clean)) {
            return { type: 'redirect', url: LEGACY_HASH_REDIRECTS[clean] };
        }
        if (SECTION_ANCHORS.indexOf(clean) !== -1) {
            return { type: 'anchor', pageId: 'intro', anchorId: clean };
        }
        if (VALID_PAGES.indexOf(clean) !== -1) {
            return { type: 'view', pageId: clean, replaceHash: false };
        }
        return { type: 'view', pageId: 'intro', replaceHash: true };
    }

    /**
     * Validate a YouTube video ID and construct a privacy-enhanced embed URL.
     */
    function buildYoutubeEmbedSrc(videoId) {
        if (typeof videoId !== 'string' || !YOUTUBE_ID_PATTERN.test(videoId)) {
            return null;
        }
        return 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&rel=0';
    }

    /**
     * Attach click-to-play YouTube iframe replacement to facade buttons.
     */
    function wireYoutubeFacades(root) {
        if (!root || typeof root.querySelectorAll !== 'function') return;
        const buttons = root.querySelectorAll('[data-youtube-id]');
        buttons.forEach(function (button) {
            button.addEventListener('click', function () {
                const videoId = button.getAttribute('data-youtube-id');
                const embedSrc = buildYoutubeEmbedSrc(videoId);
                if (!embedSrc) return;

                const container = button.parentElement;
                if (!container) return;

                const doc = root.ownerDocument || (typeof document !== 'undefined' ? document : null);
                if (!doc) return;

                const iframe = doc.createElement('iframe');
                iframe.className = 'video-embed-frame';
                iframe.src = embedSrc;
                iframe.title = button.getAttribute('data-video-title') || 'Engineering demo video';
                iframe.allow =
                    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                iframe.allowFullscreen = true;

                container.replaceChildren(iframe);
            });
        });
    }

    /**
     * Initialize hash view routing and video facades on the portfolio page.
     */
    function initPortfolio(win, doc) {
        if (!win || !doc) return;

        const pages = doc.querySelectorAll('.page-content');

        function setActiveView(pageId) {
            pages.forEach(function (page) {
                const isTarget = page.id === pageId;
                page.hidden = !isTarget;
                page.classList.toggle('hidden', !isTarget);
            });
            doc.title = PAGE_TITLES[pageId] || PAGE_TITLES.intro;
        }

        function handleHash(options) {
            const scrollToTop = !options || options.scrollToTop !== false;
            const action = resolveHashAction(win.location.hash);

            if (action.type === 'redirect') {
                win.location.replace(action.url);
                return;
            }

            if (action.type === 'anchor') {
                setActiveView('intro');
                const targetEl = doc.getElementById(action.anchorId);
                if (targetEl && typeof targetEl.scrollIntoView === 'function') {
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                return;
            }

            if (action.replaceHash && win.history && typeof win.history.replaceState === 'function') {
                win.history.replaceState(null, '', '#intro');
            }

            setActiveView(action.pageId);
            if (scrollToTop && typeof win.scrollTo === 'function') {
                win.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        wireYoutubeFacades(doc);
        handleHash({ scrollToTop: false });
        win.addEventListener('hashchange', function () {
            handleHash({ scrollToTop: true });
        });
    }

    return {
        LEGACY_HASH_REDIRECTS: LEGACY_HASH_REDIRECTS,
        SECTION_ANCHORS: SECTION_ANCHORS,
        VALID_PAGES: VALID_PAGES,
        PAGE_TITLES: PAGE_TITLES,
        resolveHashAction: resolveHashAction,
        buildYoutubeEmbedSrc: buildYoutubeEmbedSrc,
        wireYoutubeFacades: wireYoutubeFacades,
        initPortfolio: initPortfolio,
    };
});
