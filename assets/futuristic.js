(function () {
    'use strict';
    var doc = document;
    var root = doc.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function ready(fn) {
        if (doc.readyState !== 'loading') fn();
        else doc.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        if (!reduce && 'IntersectionObserver' in window) root.classList.add('fx');

        initSky();
        initProgress();
        initHeader();
        initMenu();
        initReveal();
        initSpotlight();
    });


    function initSky() {
        var cv = doc.createElement('canvas');
        cv.className = 'fx-sky';
        cv.setAttribute('aria-hidden', 'true');
        doc.body.insertBefore(cv, doc.body.firstChild);
        var ctx = cv.getContext('2d');
        if (!ctx) return;
        var w, h, stars = [], shots = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
        var tints = ['255,255,255', '232,232,255', '255,232,255', '200,255,240'];

        function size() {
            w = window.innerWidth; h = window.innerHeight;
            cv.width = w * dpr; cv.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.round(Math.min(220, (w * h) / 6500));
            stars = [];
            for (var i = 0; i < n; i++) {
                stars.push({
                    x: Math.random() * w, y: Math.random() * h,
                    r: Math.random() * 1.4 + 0.3,
                    ph: Math.random() * 6.28, sp: Math.random() * 1.6 + 0.4,
                    c: tints[(Math.random() * tints.length) | 0]
                });
            }
        }

        function frame(t) {
            ctx.clearRect(0, 0, w, h);
            var s = t / 1000;
            for (var i = 0; i < stars.length; i++) {
                var st = stars[i];
                var a = reduce ? 0.7 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s * st.sp + st.ph));
                ctx.fillStyle = 'rgba(' + st.c + ',' + a.toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.2832); ctx.fill();
            }
            for (var k = shots.length - 1; k >= 0; k--) {
                var m = shots[k];
                m.x += m.vx; m.y += m.vy; m.life -= 0.016;
                var g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
                g.addColorStop(0, 'rgba(255,255,255,' + Math.max(0, m.life) + ')');
                g.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.strokeStyle = g; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
                if (m.life <= 0 || m.x > w + 50 || m.y > h + 50) shots.splice(k, 1);
            }
            if (!reduce) requestAnimationFrame(frame);
        }

        size();
        window.addEventListener('resize', function () { size(); if (reduce) frame(0); });
        if (reduce) { frame(0); return; }
        requestAnimationFrame(frame);
        setInterval(function () {
            if (doc.hidden) return;
            shots.push({ x: Math.random() * w * 0.6, y: Math.random() * h * 0.4, vx: 7 + Math.random() * 4, vy: 3 + Math.random() * 3, life: 1 });
        }, 3500);
    }

    function initProgress() {
        var bar = doc.createElement('div');
        bar.className = 'fx-progress';
        bar.setAttribute('aria-hidden', 'true');
        doc.body.appendChild(bar);
        var ticking = false;
        function update() {
            var max = root.scrollHeight - window.innerHeight;
            bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
            ticking = false;
        }
        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true });
        update();
    }

    function initHeader() {
        var header = doc.querySelector('.site-header');
        if (!header) return;
        function set() { header.classList.toggle('is-scrolled', window.scrollY > 12); }
        window.addEventListener('scroll', set, { passive: true });
        set();
    }

    function initMenu() {
        var inner = doc.querySelector('.header-inner');
        var nav = doc.querySelector('.site-nav');
        if (!inner || !nav) return;

        // Mirror the header buttons into the menu, since they hide on small screens.
        doc.querySelectorAll('.header-actions a').forEach(function (a) {
            var c = a.cloneNode(true);
            c.className = 'fx-nav-ext';
            nav.appendChild(c);
        });

        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'fx-burger';
        btn.setAttribute('aria-label', 'Menu');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = '<span></span><span></span><span></span>';
        inner.appendChild(btn);

        function setOpen(open) {
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            nav.classList.toggle('is-open', open);
        }
        btn.addEventListener('click', function () {
            setOpen(btn.getAttribute('aria-expanded') !== 'true');
        });
        nav.addEventListener('click', function (e) {
            if (e.target.closest('a')) setOpen(false);
        });
        doc.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setOpen(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 680) setOpen(false);
        });
    }

    function initReveal() {
        if (!root.classList.contains('fx')) return;
        var sel = '.section-header, .system-row, .timeline-item, .stack-column, .app-item, .catalog-card, ' +
            '.channel-link, .contact-panel, .fact-panel, .subview-card, .subpage-hero, .hero-summary, ' +
            '.hero-cta-row, .private-cta-banner';
        var els = doc.querySelectorAll(sel);
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-in');
                    io.unobserve(en.target);
                }
            });
        }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });

        els.forEach(function (el) {
            // Stagger siblings of grid-like parents.
            var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
            el.style.setProperty('--d', Math.min(idx, 3) * 40 + 'ms');
            el.setAttribute('data-fx', '');
            io.observe(el);
        });
    }

    function initSpotlight() {
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        var cards = doc.querySelectorAll('.app-item, .catalog-card, .channel-link, .subview-card, .fact-panel');
        cards.forEach(function (c) {
            c.classList.add('fx-spot');
            c.addEventListener('pointermove', function (e) {
                var r = c.getBoundingClientRect();
                c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                c.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
    }
})();
