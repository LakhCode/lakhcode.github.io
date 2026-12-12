/* Prevail landing page — interactions */
(function () {
    'use strict';

    document.documentElement.classList.add('js-reveal');

    var nav = document.getElementById('nav');
    var burger = document.getElementById('navBurger');
    var drawer = document.getElementById('drawer');
    var body = document.body;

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

    /* Nav elevation on scroll */
    function onScroll() {
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 18);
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

    /* Currency toggle */
    var pricing = document.getElementById('pricing');
    document.querySelectorAll('.currency-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var currency = btn.getAttribute('data-currency') || 'inr';
            document.querySelectorAll('.currency-btn').forEach(function (b) {
                var active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            if (pricing) {
                pricing.classList.remove('inr', 'usd');
                pricing.classList.add(currency);
            }
        });
    });

    /* Gallery arrows + drag to scroll */
    var track = document.getElementById('galleryTrack');
    window.scrollGallery = function (dir) {
        if (!track) return;
        var amount = Math.max(240, Math.floor(track.clientWidth * 0.55));
        track.scrollBy({ left: dir * amount, behavior: 'smooth' });
    };

    if (track) {
        var isDown = false;
        var startX = 0;
        var startScroll = 0;

        track.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            isDown = true;
            startX = e.clientX;
            startScroll = track.scrollLeft;
            track.classList.add('dragging');
            track.setPointerCapture(e.pointerId);
        });
        track.addEventListener('pointermove', function (e) {
            if (!isDown) return;
            var delta = e.clientX - startX;
            if (Math.abs(delta) > 4) {
                track.scrollLeft = startScroll - delta;
            }
        });
        function endDrag(e) {
            if (!isDown) return;
            isDown = false;
            track.classList.remove('dragging');
            try { track.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
        }
        track.addEventListener('pointerup', endDrag);
        track.addEventListener('pointercancel', endDrag);
        track.addEventListener('pointerleave', function (e) {
            if (isDown) endDrag(e);
        });
    }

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
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* Footer year */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
})();
