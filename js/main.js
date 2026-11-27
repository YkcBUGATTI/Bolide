/* ==========================================================================
   Bugatti Bolide · Core Preloader, Adaptive Polarity Header, Video & Parallax
   ========================================================================== */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isEN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  /* 1. Preloader */
  var preloader = document.getElementById('preloader');
  if (preloader) {
    if (prefersReduced) {
      preloader.classList.add('is-done');
    } else {
      requestAnimationFrame(function () {
        preloader.classList.add('is-filling');
      });
      var closePre = function () { preloader.classList.add('is-done'); };
      setTimeout(closePre, 540);
      preloader.addEventListener('click', closePre);
    }
  }

  /* 2. Adaptive Dark/Light Header Polarity & Progress Bar */
  var header = document.getElementById('siteHeader');
  var polaritySections = Array.prototype.slice.call(document.querySelectorAll('section[data-polarity], .sketch-gallery[data-polarity], .drivetrain-lab[data-polarity], .cinema-stage[data-polarity]'));

  function syncChrome() {
    var y = window.scrollY || window.pageYOffset || 0;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;

    if (header) {
      header.style.setProperty('--scroll-p', pct.toFixed(4));
      header.classList.toggle('is-scrolled', y > 36);

      /* Check which surface polarity sits behind header midpoint (y + 32px) */
      var isLight = false;
      for (var i = 0; i < polaritySections.length; i++) {
        var r = polaritySections[i].getBoundingClientRect();
        if (r.top <= 32 && r.bottom >= 32) {
          isLight = polaritySections[i].getAttribute('data-polarity') === 'light';
        }
      }
      header.classList.toggle('is-light', isLight);
    }
  }

  window.addEventListener('scroll', syncChrome, { passive: true });
  window.addEventListener('resize', syncChrome, { passive: true });
  syncChrome();

  /* 3. Scroll-Illuminated Manifesto Lines */
  var lines = Array.prototype.slice.call(document.querySelectorAll('.manifesto__line'));
  function syncManifesto() {
    if (!lines.length) return;
    var triggerY = window.innerHeight * 0.80;
    lines.forEach(function (line) {
      line.classList.toggle('is-lit', line.getBoundingClientRect().top < triggerY);
    });
  }
  window.addEventListener('scroll', syncManifesto, { passive: true });
  syncManifesto();

  /* 4. Fullscreen Navigation Index Overlay */
  var menuBtn = document.getElementById('menuBtn');
  var overlay = document.getElementById('indexOverlay');
  var closeBtn = document.getElementById('closeMenuBtn');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.index-link'));

  function setMenu(open) {
    if (!overlay || !menuBtn) return;
    overlay.classList.toggle('is-open', open);
    if (open) overlay.removeAttribute('hidden');
    else overlay.setAttribute('hidden', '');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(!(overlay && overlay.classList.contains('is-open')));
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  navLinks.forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });

  /* 5. Smooth Reveals (Fade & Curtain) + Scroll Fallback */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal-fade, .reveal-curtain'));
  function revealVisible() {
    var vh = window.innerHeight || 900;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      if (el.getBoundingClientRect().top <= vh * 1.05) el.classList.add('is-in');
    });
  }
  if (!prefersReduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });
    reveals.forEach(function (el) { io.observe(el); });
    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 6. Viewport-Aware Video Autoplay / Pause */
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  if ('IntersectionObserver' in window && videos.length) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        var parentLayer = v.closest('.cinema-stage__layer');
        var layerActive = !parentLayer || parentLayer.classList.contains('is-active');
        if (entry.isIntersecting && layerActive) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.1 });
    videos.forEach(function (v) { vio.observe(v); });
  }

  /* 7. Restrained Scroll Parallax (Strictly Clamped [-14px, +14px]) */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!prefersReduced && parallaxEls.length) {
    var pxPending = false;
    var updateParallax = function () {
      pxPending = false;
      var vh = window.innerHeight || 900;
      parallaxEls.forEach(function (el) {
        var host = el.closest('section, .cinema-stage, .fullbleed-plate, .epilogue-stage') || el.parentElement;
        if (!host) return;
        var rect = host.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) return;
        var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh + rect.height);
        var shift = Math.max(-14, Math.min(14, progress * 24));
        el.style.setProperty('--px-y', shift.toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () {
      if (!pxPending) {
        pxPending = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
    updateParallax();
  }

  /* 8. One-Shot Numeric Roll-Up on Key Statistics */
  var countEls = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!prefersReduced && countEls.length && 'IntersectionObserver' in window) {
    var animateCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var prefix = el.getAttribute('data-prefix') || '';
      var suffixHtml = el.getAttribute('data-suffix') || '';
      var useComma = el.getAttribute('data-comma') === 'true';
      var start = performance.now();
      var dur = 850;
      var frame = function (now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        var val = target * eased;
        var str = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
        if (useComma && decimals === 0) str = Number(str).toLocaleString('en-US');
        el.innerHTML = prefix + str + suffixHtml;
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    countEls.forEach(function (el) { cio.observe(el); });
  }

  /* 9. Lightbox Modal */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbCap = document.getElementById('lightboxCap');
  var lbClose = document.getElementById('lightboxClose');

  function openLightbox(src, alt, cap) {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || (isEN ? 'Bugatti Bolide photography' : '布加迪 Bolide 实拍大图');
    if (lbCap) lbCap.textContent = cap || '';
    lightbox.removeAttribute('hidden');
    requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    setTimeout(function () {
      if (!lightbox.classList.contains('is-open')) lightbox.setAttribute('hidden', '');
    }, 280);
    document.body.style.overflow = '';
  }

  window.BolideLightbox = { open: openLightbox, close: closeLightbox };
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (overlay && overlay.classList.contains('is-open')) setMenu(false);
      if (lightbox && lightbox.classList.contains('is-open')) closeLightbox();
    }
  });
})();
