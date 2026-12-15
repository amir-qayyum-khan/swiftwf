(function (rootScope, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', function () {
            document.querySelectorAll('[data-safe-contact]').forEach(function (container) {
                api.wireSafeContact(container);
            });
        });
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const ENCODED_CONTACT = [
        122, 124, 112, 59, 121, 118, 110, 122, 116, 77, 123, 110, 117, 120, 59, 122, 130, 134, 134, 110, 126, 59, 127, 118, 122, 110,
    ];
    const SHIFT = 13;
    const DEFAULT_SUBJECT = 'Engineering Inquiry - Amir Qayyum Khan';

    /**
     * Decode obfuscated char codes into a contact address.
     */
    function decodeEmail(encoded, shift) {
        const codes = Array.isArray(encoded) ? encoded : ENCODED_CONTACT;
        const offset = typeof shift === 'number' ? shift : SHIFT;
        return codes
            .map(function (n) {
                return String.fromCharCode(n - offset);
            })
            .reverse()
            .join('');
    }

    /**
     * Build a mailto URL with a pre-filled subject line.
     */
    function buildMailtoHref(email, subject) {
        const topic = typeof subject === 'string' && subject.length > 0 ? subject : DEFAULT_SUBJECT;
        return 'mailto:' + email + '?subject=' + encodeURIComponent(topic);
    }

    function defaultCopy(text) {
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        }
        return Promise.reject(new Error('Clipboard unavailable'));
    }

    /**
     * Attach click-to-reveal and copy handlers to a safe-contact container.
     */
    function wireSafeContact(root, copyFn) {
        if (!root || typeof root.querySelector !== 'function') return;

        const revealBtn = root.querySelector('[data-reveal-email]');
        const panel = root.querySelector('[data-email-panel]');
        const output = root.querySelector('[data-email-output]');
        const mailtoLink = root.querySelector('[data-mailto-link]');
        const copyBtn = root.querySelector('[data-copy-email]');
        const copyStatus = root.querySelector('[data-copy-status]');

        if (!revealBtn || !panel || !output) return;

        const copy = typeof copyFn === 'function' ? copyFn : defaultCopy;
        const subjectOverride =
            typeof root.getAttribute === 'function' ? root.getAttribute('data-mailto-subject') : null;
        let revealedEmail = null;

        revealBtn.addEventListener('click', function () {
            if (revealedEmail) return;
            revealedEmail = decodeEmail();
            output.textContent = revealedEmail;
            if (mailtoLink) {
                mailtoLink.href = buildMailtoHref(revealedEmail, subjectOverride);
            }
            panel.classList.remove('hidden');
            revealBtn.classList.add('hidden');
        });

        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                const value = revealedEmail || decodeEmail();
                Promise.resolve()
                    .then(function () {
                        return copy(value);
                    })
                    .then(function () {
                        if (copyStatus) copyStatus.textContent = 'Copied!';
                    })
                    .catch(function () {
                        if (copyStatus) {
                            copyStatus.textContent = 'Copy failed — select and copy the email above.';
                        }
                    });
            });
        }
    }

    return {
        DEFAULT_SUBJECT: DEFAULT_SUBJECT,
        decodeEmail: decodeEmail,
        buildMailtoHref: buildMailtoHref,
        wireSafeContact: wireSafeContact,
    };
});
