/* ==========================================================================
   Bugatti Bolide · Design Stage, Sketch Projector, W16 Map, IMAX Carousel & Specs
   ========================================================================== */
(function () {
  'use strict';

  /* 1. Design 3-State Cinema Stage Switcher */
  var designStage = document.querySelector('[data-stage="design"]');
  if (designStage) {
    var stageTabs = Array.prototype.slice.call(designStage.querySelectorAll('.stage-tab[data-target]'));
    var layers = Array.prototype.slice.call(designStage.querySelectorAll('.cinema-stage__layer[data-layer]'));
    var titleEl = designStage.querySelector('[data-stage-title]');
    var copyEl = designStage.querySelector('[data-stage-copy]');

    stageTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-target');
        stageTabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        layers.forEach(function (layer) {
          var isOn = layer.getAttribute('data-layer') === target;
          layer.classList.toggle('is-active', isOn);
          var vid = layer.querySelector('video');
          if (vid) {
            if (isOn) {
              var p = vid.play();
              if (p && p.catch) p.catch(function () {});
            } else {
              vid.pause();
            }
          }
        });
        if (titleEl && tab.getAttribute('data-title')) titleEl.textContent = tab.getAttribute('data-title');
        if (copyEl && tab.getAttribute('data-copy')) copyEl.textContent = tab.getAttribute('data-copy');
      });
    });
  }

  /* 2. Frameless Black Sketch Projector + Lightbox */
  var sketchBtns = Array.prototype.slice.call(document.querySelectorAll('.sketch-tab-btn'));
  var sketchWrap = document.getElementById('sketchCanvasWrap');
  var sketchImg = document.getElementById('sketchStageImg');
  var sketchTitle = document.getElementById('sketchCapTitle');
  var sketchDesc = document.getElementById('sketchCapDesc');

  if (sketchBtns.length && sketchImg) {
    sketchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        sketchBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        sketchImg.src = btn.getAttribute('data-src');
        sketchImg.alt = btn.getAttribute('data-title') || '';
        if (sketchTitle) sketchTitle.textContent = btn.getAttribute('data-title') || '';
        if (sketchDesc) sketchDesc.textContent = btn.getAttribute('data-desc') || '';
      });
    });
  }

  if (sketchWrap && sketchImg) {
    sketchWrap.addEventListener('click', function () {
      if (window.BolideLightbox) {
        window.BolideLightbox.open(
          sketchImg.src,
          sketchImg.alt,
          (sketchTitle ? sketchTitle.textContent + ' — ' : '') + (sketchDesc ? sketchDesc.textContent : '')
        );
      }
    });
  }

  var whiteSketch = document.getElementById('whiteSketchPlate');
  if (whiteSketch) {
    whiteSketch.addEventListener('click', function () {
      var img = whiteSketch.querySelector('img');
      if (img && window.BolideLightbox) {
        window.BolideLightbox.open(img.src, img.alt, img.alt);
      }
    });
  }

  /* 3. W16 Drivetrain Interactive Technical Map */
  var dtPins = Array.prototype.slice.call(document.querySelectorAll('.hs-pin[data-part]'));
  var dtTabs = Array.prototype.slice.call(document.querySelectorAll('.drivetrain-tab[data-part]'));
  var dtTitle = document.getElementById('dtTitle');
  var dtDesc = document.getElementById('dtDesc');

  function activateDrivetrainPart(idx) {
    var activeBtn = dtTabs.find(function (b) { return b.getAttribute('data-part') === String(idx); }) || dtTabs[0];
    if (!activeBtn) return;
    dtPins.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-part') === String(idx)); });
    dtTabs.forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-part') === String(idx)); });
    if (dtTitle) dtTitle.textContent = activeBtn.getAttribute('data-title') || '';
    if (dtDesc) dtDesc.textContent = activeBtn.getAttribute('data-desc') || '';
  }

  dtPins.concat(dtTabs).forEach(function (el) {
    el.addEventListener('click', function () {
      activateDrivetrainPart(el.getAttribute('data-part'));
    });
  });

  /* 4. Track Chronicle IMAX Continuous Constant-Velocity Filmstrip (#worldTrack) */
  var track = document.getElementById('worldTrack');
  if (track) {
    var carouselWrap = document.getElementById('chronicle');
    var origSlides = Array.prototype.slice.call(track.querySelectorAll('.imax-slide'));
    var prevBtn = document.getElementById('worldPrev');
    var nextBtn = document.getElementById('worldNext');
    var playBtn = document.getElementById('worldPlayBtn');
    var countEl = document.getElementById('worldCounter');
    var progEl = document.getElementById('worldProgressBar');
    var lightboxEl = document.getElementById('lightbox') || document.querySelector('.lightbox');
    var reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    if (origSlides.length) {
      var origCount = origSlides.length;
      var reel = document.createElement('div');
      reel.className = 'imax-reel';

      origSlides.forEach(function (s) {
        reel.appendChild(s);
      });
      origSlides.forEach(function (s) {
        var clone = s.cloneNode(true);
        clone.classList.add('is-clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('tabindex', '-1');
        var cImg = clone.querySelector('img');
        if (cImg) cImg.loading = 'eager';
        reel.appendChild(clone);
      });
      track.appendChild(reel);

      var firstClone = reel.children[origCount] || null;
      var loopWidth = 0;
      var offset = 0;
      var currentSpeed = 0;
      var nudgeDelta = 0;
      var inView = !('IntersectionObserver' in window);
      var isDragging = false;
      var userPaused = false;
      var lastTs = 0;
      var rafId = null;

      function pad2(n) {
        return n < 10 ? '0' + n : String(n);
      }

      function isReducedMotion() {
        return !!(reducedQuery && reducedQuery.matches);
      }

      function isLightboxOpen() {
        return !!(lightboxEl && (lightboxEl.classList.contains('is-open') || !lightboxEl.hasAttribute('hidden')));
      }

      function getBaseSpeed() {
        return window.innerWidth <= 600 ? 36 : 56;
      }

      function wrapOffset(v) {
        if (loopWidth <= 0) return 0;
        var r = v % loopWidth;
        return r < 0 ? r + loopWidth : r;
      }

      function applyVisual() {
        if (loopWidth <= 0) return;
        reel.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px, 0, 0)';
        if (progEl) {
          progEl.style.setProperty('--prog', (offset / loopWidth).toFixed(4));
        }
        if (countEl) {
          var stepW = loopWidth / origCount;
          if (stepW > 0) {
            var activeIdx = Math.floor(wrapOffset(offset + stepW * 0.35) / stepW) % origCount;
            countEl.textContent = pad2(activeIdx + 1) + ' / ' + pad2(origCount);
          }
        }
      }

      function measureLoop() {
        var prevLoop = loopWidth;
        var nextLoop = 0;
        if (firstClone && origSlides[0]) {
          nextLoop = firstClone.offsetLeft - origSlides[0].offsetLeft;
        }
        if (nextLoop > 10) {
          if (prevLoop > 10 && Math.abs(prevLoop - nextLoop) > 1) {
            offset = wrapOffset(offset * (nextLoop / prevLoop));
          }
          loopWidth = nextLoop;
          applyVisual();
        }
      }

      function shouldCruise() {
        return (
          origCount > 1 &&
          inView &&
          !document.hidden &&
          !userPaused &&
          !isDragging &&
          !isLightboxOpen() &&
          !isReducedMotion()
        );
      }

      function wakeLoop() {
        if (rafId === null) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(onFrame);
        }
      }

      function onFrame(now) {
        rafId = null;
        if (loopWidth <= 0) measureLoop();
        if (!lastTs) lastTs = now;
        var dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;

        var targetSpeed = shouldCruise() ? getBaseSpeed() : 0;
        currentSpeed += (targetSpeed - currentSpeed) * Math.min(1, dt * 10);
        if (Math.abs(currentSpeed - targetSpeed) < 0.25) {
          currentSpeed = targetSpeed;
        }

        if (Math.abs(nudgeDelta) > 0.3) {
          var nudgeStep = nudgeDelta * Math.min(1, dt * 8);
          offset = wrapOffset(offset + nudgeStep);
          nudgeDelta -= nudgeStep;
        } else if (nudgeDelta !== 0) {
          offset = wrapOffset(offset + nudgeDelta);
          nudgeDelta = 0;
        }

        if (currentSpeed > 0) {
          offset = wrapOffset(offset + currentSpeed * dt);
        }

        applyVisual();

        if (shouldCruise() || currentSpeed > 0.25 || Math.abs(nudgeDelta) > 0.3) {
          rafId = requestAnimationFrame(onFrame);
        }
      }

      function syncState() {
        var cruising = shouldCruise();
        if (carouselWrap) {
          carouselWrap.classList.toggle('is-paused', !cruising);
        }
        if (playBtn) {
          playBtn.classList.toggle('is-paused', userPaused);
          playBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
          var lbl = userPaused
            ? (playBtn.getAttribute('data-lbl-play') || 'Resume gallery autoplay')
            : (playBtn.getAttribute('data-lbl-pause') || 'Pause gallery autoplay');
          playBtn.setAttribute('aria-label', lbl);
        }
        if (cruising || currentSpeed > 0.25 || Math.abs(nudgeDelta) > 0.3) {
          wakeLoop();
        }
      }

      function nudgeBy(dir) {
        measureLoop();
        if (loopWidth <= 0) return;
        var stepW = loopWidth / origCount;
        if (isReducedMotion()) {
          offset = wrapOffset(offset + dir * stepW);
          applyVisual();
          return;
        }
        nudgeDelta += dir * stepW;
        wakeLoop();
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          nudgeBy(-1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          nudgeBy(1);
        });
      }

      if (playBtn) {
        playBtn.addEventListener('click', function () {
          userPaused = !userPaused;
          syncState();
        });
      }

      if (carouselWrap) {
        carouselWrap.addEventListener('keydown', function (e) {
          if (isLightboxOpen()) return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            nudgeBy(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            nudgeBy(-1);
          }
        });
      }

      var dragLastX = 0;
      var dragMoved = 0;
      var capturedDrag = false;
      var suppressClickUntil = 0;

      track.addEventListener('dragstart', function (e) {
        e.preventDefault();
      });

      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        isDragging = true;
        dragLastX = e.clientX;
        dragMoved = 0;
        capturedDrag = false;
        nudgeDelta = 0;
        currentSpeed = 0;
        track.classList.add('is-dragging');
        syncState();
      });

      window.addEventListener('pointermove', function (e) {
        if (!isDragging) return;
        var dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragMoved += Math.abs(dx);
        if (!capturedDrag && dragMoved > 6 && track.setPointerCapture) {
          capturedDrag = true;
          try { track.setPointerCapture(e.pointerId); } catch (_) {}
        }
        offset = wrapOffset(offset - dx);
        applyVisual();
      }, { passive: true });

      function endDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('is-dragging');
        if (capturedDrag && track.releasePointerCapture && e && e.pointerId !== undefined) {
          try { track.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        capturedDrag = false;
        if (dragMoved > 8) {
          suppressClickUntil = performance.now() + 240;
        }
        syncState();
      }

      window.addEventListener('pointerup', endDrag, { passive: true });
      window.addEventListener('pointercancel', endDrag, { passive: true });

      track.addEventListener('click', function (e) {
        if (performance.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);

      track.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          nudgeDelta = 0;
          offset = wrapOffset(offset + e.deltaX);
          applyVisual();
        }
      }, { passive: false });

      reel.addEventListener('click', function (ev) {
        if (performance.now() < suppressClickUntil) return;
        var s = ev.target.closest('.imax-slide');
        if (!s || !window.BolideLightbox) return;
        var img = s.querySelector('img');
        var h3 = s.querySelector('h3');
        var p = s.querySelector('p');
        if (img) {
          window.BolideLightbox.open(
            img.src,
            img.alt,
            (h3 ? h3.textContent + ' — ' : '') + (p ? p.textContent : '')
          );
        }
      });

      if ('IntersectionObserver' in window) {
        var obsTarget = carouselWrap || track;
        var trackObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting !== inView) {
              inView = entry.isIntersecting;
              if (inView) measureLoop();
              syncState();
            }
          });
        }, { threshold: 0.1 });
        trackObserver.observe(obsTarget);
      }

      if ('ResizeObserver' in window) {
        var reelObserver = new ResizeObserver(measureLoop);
        reelObserver.observe(reel);
      }
      window.addEventListener('resize', measureLoop);

      if (lightboxEl && 'MutationObserver' in window) {
        var lbObserver = new MutationObserver(syncState);
        lbObserver.observe(lightboxEl, { attributes: true, attributeFilter: ['class', 'hidden'] });
      }

      document.addEventListener('visibilitychange', syncState);
      if (reducedQuery && reducedQuery.addEventListener) {
        reducedQuery.addEventListener('change', syncState);
      }

      measureLoop();
      syncState();
    }
  }

  /* 5. Filterable Specifications Ledger */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.spec-filter-btn[data-filter]'));
  var specItems = Array.prototype.slice.call(document.querySelectorAll('.ledger-item[data-cat]'));

  if (filterBtns.length && specItems.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        specItems.forEach(function (item) {
          var show = f === 'all' || item.getAttribute('data-cat') === f;
          if (show) item.removeAttribute('hidden');
          else item.setAttribute('hidden', '');
        });
      });
    });
  }
})();
