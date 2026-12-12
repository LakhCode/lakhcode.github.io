/* Prevail landing page — interactions */
(function () {
    'use strict';

    document.documentElement.classList.add('js-reveal');

    var nav = document.getElementById('nav');
    var burger = document.getElementById('navBurger');
    var drawer = document.getElementById('drawer');
    var body = document.body;
    var mobileCta = document.querySelector('.mobile-cta');

    function closeDrawer() {
        if (!drawer || !burger) return;
        drawer.classList.remove('open');
        burger.classList.remove('active');
        burger.setAttribute('aria-expanded', 'false');
        body.style.overflow = '';
    }

    function toggleDrawer() {
        if (!drawer || !burger) return;
        var open = drawer.classList.toggle('open');
        burger.classList.toggle('active', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        body.style.overflow = open ? 'hidden' : '';
    }

    if (burger) {
        burger.addEventListener('click', toggleDrawer);
    }
    if (drawer) {
        drawer.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeDrawer);
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDrawer();
    });

    /* Nav elevation + sticky CTA visibility on scroll */
    function onScroll() {
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 18);
        if (mobileCta) mobileCta.classList.toggle('show', window.scrollY > 420);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Waitlist → opens a pre-filled email */
    var form = document.getElementById('waitlistForm');
    var note = document.getElementById('formNote');

    window.joinWaitlist = function (event) {
        event.preventDefault();
        var input = document.getElementById('waitlistEmail');
        var email = input ? input.value.trim() : '';
        if (!email) return false;

        var subject = encodeURIComponent('Prevail early access request');
        var bodyText = encodeURIComponent(
            'Hi Prevail team,\n\nPlease add me to the early access list.\n\nEmail: ' + email +
            '\n\nThanks!'
        );
        window.location.href = 'mailto:lakhtech20@gmail.com?subject=' + subject + '&body=' + bodyText;

        if (note) {
            note.textContent = 'Opening your email app — hit send and you are on the list.';
            note.classList.add('ok');
        }
        return false;
    };

    if (form) {
        form.addEventListener('submit', window.joinWaitlist);
    }

    /* Currency toggle — default by region, remember manual choice */
    var pricing = document.getElementById('pricing');
    var currencyButtons = document.querySelectorAll('.currency-btn');

    function setCurrency(currency, persist) {
        if (!pricing) return;
        pricing.classList.toggle('inr', currency === 'inr');
        pricing.classList.toggle('usd', currency === 'usd');
        currencyButtons.forEach(function (btn) {
            var active = btn.getAttribute('data-currency') === currency;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (persist) {
            try { localStorage.setItem('prevail-currency', currency); } catch (e) { /* noop */ }
        }
    }

    if (currencyButtons.length) {
        currencyButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                setCurrency(btn.getAttribute('data-currency') || 'inr', true);
            });
        });

        var savedCurrency = null;
        try { savedCurrency = localStorage.getItem('prevail-currency'); } catch (e) { /* noop */ }

        if (savedCurrency !== 'inr' && savedCurrency !== 'usd') {
            var india = false;
            try {
                var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
                india = tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
            } catch (e) { /* noop */ }
            if (!india) {
                india = /^en-IN\b/i.test(navigator.language || '') ||
                    /^hi\b/i.test(navigator.language || '');
            }
            savedCurrency = india ? 'inr' : 'usd';
        }
        setCurrency(savedCurrency, false);
    }

    /* Screenshot lightbox */
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxKicker = document.getElementById('lightboxKicker');
    var lightboxTitle = document.getElementById('lightboxTitle');
    var lightboxCount = document.getElementById('lightboxCount');
    var shotLinks = Array.prototype.slice.call(document.querySelectorAll('.shot-link[data-full]'));
    var lightboxIndex = 0;

    function showShot(index) {
        if (!lightbox || !shotLinks.length) return;
        lightboxIndex = (index + shotLinks.length) % shotLinks.length;
        var link = shotLinks[lightboxIndex];
        var img = link.querySelector('img');
        if (lightboxImg) {
            lightboxImg.src = link.getAttribute('data-full') || link.getAttribute('href');
            lightboxImg.alt = img ? img.getAttribute('alt') || '' : '';
        }
        if (lightboxKicker) lightboxKicker.textContent = link.getAttribute('data-kicker') || '';
        if (lightboxTitle) lightboxTitle.textContent = link.getAttribute('data-title') || '';
        if (lightboxCount) lightboxCount.textContent = (lightboxIndex + 1) + ' / ' + shotLinks.length;
    }

    function openLightbox(index) {
        if (!lightbox || typeof lightbox.showModal !== 'function') return false;
        showShot(index);
        if (!lightbox.open) lightbox.showModal();
        body.classList.add('lightbox-open');
        return true;
    }

    function closeLightbox() {
        if (!lightbox || !lightbox.open) return;
        lightbox.close();
    }

    if (lightbox) {
        lightbox.addEventListener('close', function () {
            body.classList.remove('lightbox-open');
        });

        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) closeLightbox();
        });

        var closeBtn = lightbox.querySelector('[data-lightbox-close]');
        var prevBtn = lightbox.querySelector('[data-lightbox-prev]');
        var nextBtn = lightbox.querySelector('[data-lightbox-next]');
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if (prevBtn) prevBtn.addEventListener('click', function () { showShot(lightboxIndex - 1); });
        if (nextBtn) nextBtn.addEventListener('click', function () { showShot(lightboxIndex + 1); });

        lightbox.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                showShot(lightboxIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                showShot(lightboxIndex + 1);
            }
        });
    }

    shotLinks.forEach(function (link, index) {
        link.addEventListener('click', function (e) {
            if (openLightbox(index)) e.preventDefault();
        });
    });

    /* Reveal on scroll */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* Footer year */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
})();
