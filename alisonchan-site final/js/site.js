/* ==========================================================================
   Alison Chan · portfolio script
   Plain JavaScript, no libraries. Each part only runs if its HTML is on the page.

   1. Helpers
   2. Page transitions: the intro, the curve back home, the "file opening" cover
   3. Homepage: selected work, filters, photo posts, portrait
   4. Case studies: chapter bar, switchers, app tour
   ========================================================================== */
(function () {
  'use strict';

  /* 1. Helpers ------------------------------------------------------------- */
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  // sessionStorage can throw in private windows, so every call is wrapped.
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  var timers = [];
  function later(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function reflow(el) { return el.offsetWidth; }

  // Only animate plain left-clicks; let people open links in new tabs as usual.
  function isPlainClick(e) {
    return !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
  }

  function scrollToId(id, smooth) {
    var el = id ? document.getElementById(id) : null;
    var top = el ? el.getBoundingClientRect().top + window.pageYOffset : 0;
    if (el) {
      var margin = parseInt(getComputedStyle(el).scrollMarginTop, 10) || 0;
      top -= margin;
    }
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMotion ? 'smooth' : 'instant' });
  }

  /* 2. Page transitions ---------------------------------------------------- */
  var curtain = $('.curtain');

  function curtainSet(classes) { if (curtain) curtain.className = 'curtain ' + classes; }
  function curtainOff() { if (curtain) curtain.className = 'curtain'; }

  // The intro: name on dark, the curve sweeps in, then sweeps away to show the page.
  function playIntro() {
    if (!curtain) return;
    clearTimers();
    root.classList.remove('intro-pending');
    if (reduceMotion) { curtainOff(); return; }
    store.set('ac-intro-seen', '1');
    curtainSet('is-on');
    reflow(curtain);
    later(80, function () { curtain.classList.add('show-name'); });
    later(1400, function () { curtain.classList.add('is-in'); });
    later(2550, function () { curtain.classList.remove('is-in'); curtain.classList.add('is-out'); });
    later(3700, curtainOff);
  }

  // Arriving on the homepage from a case study: the curve already covers the
  // page (set in the <head>), so jump to the section asked for, then sweep it away.
  function arriveFromCase(target, afterJump) {
    root.classList.remove('arrive-curve');
    curtainSet('is-on no-name no-anim is-in');
    requestAnimationFrame(function () {
      if (afterJump) afterJump();
      scrollToId(target, false);
      later(120, function () { scrollToId(target, false); });
      later(420, function () {
        curtain.classList.remove('no-anim', 'is-in');
        curtain.classList.add('is-out');
      });
      later(1650, curtainOff);
    });
  }

  // Leaving a case study for the homepage: the curve sweeps in, then the homepage loads.
  function leaveForHome(href, target) {
    if (reduceMotion || !curtain) { window.location.href = href + (target ? '#' + target : ''); return; }
    store.set('ac-back', '1');
    if (target) store.set('ac-goto', target); else store.del('ac-goto');
    curtainSet('is-on no-name');
    reflow(curtain);
    curtain.classList.add('is-in');
    later(1150, function () { window.location.href = href; });
  }

  // "File opening": a card (or the bottom of the screen) grows to fill the
  // screen in the project's colour, then the case study loads under that colour.
  function openPage(href, rect, bg, img) {
    if (reduceMotion) { window.location.href = href; return; }
    var cover = document.createElement('div');
    cover.className = 'opener';
    cover.setAttribute('aria-hidden', 'true');
    cover.style.background = bg;
    cover.style.left = rect.left + 'px';
    cover.style.top = rect.top + 'px';
    cover.style.width = rect.width + 'px';
    cover.style.height = rect.height + 'px';
    if (img) {
      var im = document.createElement('img');
      im.src = img; im.alt = '';
      cover.appendChild(im);
    }
    // The ac face appears in the middle of the cover and winks before the page changes.
    var face = document.createElement('div');
    face.className = 'opener-face';
    face.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#10222B"/>' +
      '<circle cx="42" cy="50" r="10" fill="none" stroke="#3CC0C4" stroke-width="7"/>' +
      '<path d="M52 40 V60" stroke="#3CC0C4" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="ac-c" d="M84.4 42.3 A10 10 0 1 0 84.4 57.7" fill="none" stroke="#3CC0C4" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M36 78 Q60 100 84 78" fill="none" stroke="#3CC0C4" stroke-width="7" stroke-linecap="round"/></svg>';
    cover.appendChild(face);
    document.body.appendChild(cover);
    reflow(cover);
    cover.style.left = '0px';
    cover.style.top = '0px';
    cover.style.width = '100vw';
    cover.style.height = '100vh';
    cover.style.borderRadius = '0px';
    cover.classList.add('is-full');
    store.set('ac-cover', bg);
    later(reduceMotion ? 0 : 820, function () { window.location.href = href; });
  }

  // Arriving on a case study through a cover: lift the colour away.
  function liftCover() {
    if (!root.classList.contains('has-cover')) return;
    store.del('ac-cover');
    var c = $('.page-cover');
    if (!c) { root.classList.remove('has-cover'); return; }
    later(260, function () { c.classList.add('is-lifting'); });
    later(1040, function () { root.classList.remove('has-cover'); c.classList.remove('is-lifting'); });
  }

  // Links that lead home from a case study: <a data-home="about" href="../index.html#about">
  $$('a[data-home]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      leaveForHome(a.getAttribute('href').split('#')[0], a.getAttribute('data-home'));
    });
  });

  // "Next case study" links: <a data-next data-bg="#8E1240" href="girls-trip.html">
  $$('a[data-next]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      openPage(a.getAttribute('href'),
        { left: 0, top: window.innerHeight, width: window.innerWidth, height: window.innerHeight },
        a.getAttribute('data-bg') || '#10222B');
    });
  });

  // Coming back with the browser's back button: clear any leftover overlays.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    clearTimers();
    curtainOff();
    $$('.opener').forEach(function (el) { el.remove(); });
    root.classList.remove('has-cover', 'arrive-curve', 'intro-pending');
  });

  /* 3. Homepage ------------------------------------------------------------ */
  function initWork() {
    var sec = $('#work');
    if (!sec) return null;
    var HEADER = 64;
    var track = $('.work-track', sec);
    var viewport = $('.work-viewport', sec);
    var cards = $$('.work-card', sec);
    var texts = $$('.work-texts > div', sec);
    var dotsEl = $('.work-dots', sec);
    var prevBtn = $('[data-work-prev]', sec);
    var nextBtn = $('[data-work-next]', sec);
    var readBtn = $('[data-work-read]', sec);
    var filters = $$('[data-filter]', sec);

    var state = { filter: 'all', idx: 0, mode: '', swapping: false };
    var lockIdx = null, lockUntil = 0, ticking = false;

    function visible() {
      return cards.filter(function (c) {
        return state.filter === 'all' || (' ' + c.getAttribute('data-tags') + ' ').indexOf(' ' + state.filter + ' ') > -1;
      });
    }
    function textFor(key) { return texts.filter(function (t) { return t.getAttribute('data-key') === key; })[0]; }

    function render() {
      var list = visible();
      var n = list.length;
      state.idx = Math.max(0, Math.min(state.idx, n - 1));
      var active = list[state.idx];
      cards.forEach(function (c) { c.hidden = list.indexOf(c) < 0; });
      texts.forEach(function (t) {
        var key = t.getAttribute('data-key');
        var shown = list.some(function (c) { return c.getAttribute('data-key') === key; });
        t.hidden = !shown;
        var on = active && key === active.getAttribute('data-key');
        t.classList.toggle('is-active', !!on);
        t.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      if (active) {
        sec.style.backgroundColor = active.getAttribute('data-bg');
        readBtn.setAttribute('href', active.getAttribute('href'));
      }
      // Dots
      if (dotsEl.children.length !== n) {
        dotsEl.innerHTML = '';
        list.forEach(function (c, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Show project ' + (i + 1) + ' of ' + n);
          b.appendChild(document.createElement('span'));
          b.addEventListener('click', function () { go(i); });
          dotsEl.appendChild(b);
        });
      }
      $$('button', dotsEl).forEach(function (b, i) { b.setAttribute('aria-current', i === state.idx ? 'true' : 'false'); });
      prevBtn.disabled = state.idx <= 0;
      nextBtn.disabled = state.idx >= n - 1;
    }

    function setIdx(i) { if (i !== state.idx) { state.idx = i; render(); } }

    function sizeSection() {
      var n = visible().length;
      sec.style.height = state.mode === 'pin' ? 'calc(100vh - ' + HEADER + 'px + ' + ((n - 1) * 85) + 'vh)' : '';
    }

    function measure() {
      var mode = window.innerWidth < 768 ? 'swipe' : 'pin';
      if (mode !== state.mode) {
        state.mode = mode;
        sec.classList.toggle('is-pin', mode === 'pin');
        sec.classList.toggle('is-swipe', mode === 'swipe');
        track.style.transform = '';
        viewport.scrollLeft = 0;
        state.idx = 0;
        render();
      }
      sizeSection();
      update();
    }

    // How far through the pinned section the reader has scrolled, 0 to 1.
    function progress() {
      var rect = sec.getBoundingClientRect();
      var travel = sec.offsetHeight - (window.innerHeight - HEADER);
      if (travel <= 0) return 0;
      return Math.max(0, Math.min(1, (HEADER - rect.top) / travel));
    }
    function shift() {
      var list = visible();
      if (list.length < 2) return 0;
      return list[list.length - 1].offsetLeft - list[0].offsetLeft;
    }

    function update() {
      if (state.mode !== 'pin') return;
      var n = visible().length;
      var p = progress();
      track.style.transform = 'translate3d(' + (-p * shift()) + 'px, 0, 0)';
      var i = n > 1 ? Math.round(p * (n - 1)) : 0;
      if (lockIdx !== null) {
        // A dot, arrow or filter was clicked: hold that project while the page
        // scrolls to it, so the ones in between don't flash past.
        if (i === lockIdx || Date.now() > lockUntil) lockIdx = null;
        else return;
      }
      setIdx(i);
    }

    function go(i) {
      var list = visible();
      var n = list.length;
      var k = Math.max(0, Math.min(n - 1, i));
      if (state.mode === 'pin' && n > 1) {
        var travel = sec.offsetHeight - (window.innerHeight - HEADER);
        var top = window.pageYOffset + sec.getBoundingClientRect().top - HEADER + travel * (k / (n - 1));
        lockIdx = k; lockUntil = Date.now() + 1400;
        setIdx(k);
        window.scrollTo({ top: top, behavior: reduceMotion ? 'instant' : 'smooth' });
      } else if (state.mode === 'swipe' && list[k]) {
        viewport.scrollTo({ left: list[k].offsetLeft - 20, behavior: reduceMotion ? 'instant' : 'smooth' });
        setIdx(k);
      }
    }

    function onSwipe() {
      if (state.mode !== 'swipe') return;
      var list = visible();
      var i = 0;
      if (list.length > 1) {
        var step = list[1].offsetLeft - list[0].offsetLeft;
        var max = viewport.scrollWidth - viewport.clientWidth;
        i = viewport.scrollLeft >= max - 4 ? list.length - 1 : Math.round(viewport.scrollLeft / step);
      }
      setIdx(i);
    }

    // Filters: the projects fade down and out, the list changes while nothing
    // is visible, then the new set fades back up.
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        if (f === state.filter || state.swapping) return;
        filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        var apply = function () {
          lockIdx = 0; lockUntil = Date.now() + 1400;
          if (state.mode === 'pin') {
            var top = sec.getBoundingClientRect().top;
            if (top < HEADER) window.scrollTo({ top: window.pageYOffset + top - HEADER, behavior: 'instant' });
          }
          state.filter = f; state.idx = 0;
          dotsEl.innerHTML = '';
          track.style.transform = '';
          viewport.scrollLeft = 0;
          render();
          sizeSection();
          state.swapping = false;
          sec.classList.remove('is-swapping');
        };
        if (reduceMotion) { apply(); return; }
        state.swapping = true;
        sec.classList.add('is-swapping');
        setTimeout(apply, 260);
      });
    });

    prevBtn.addEventListener('click', function () { go(state.idx - 1); });
    nextBtn.addEventListener('click', function () { go(state.idx + 1); });
    viewport.addEventListener('scroll', onSwipe, { passive: true });

    // Opening a project: the card itself grows into the case study.
    function openCard(card) {
      openPage(card.getAttribute('href'), card.getBoundingClientRect(), card.getAttribute('data-bg'),
        $('img', card).getAttribute('src'));
    }
    cards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        openCard(card);
      });
    });
    readBtn.addEventListener('click', function (e) {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      openCard(visible()[state.idx]);
    });

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', measure);

    measure();
    return { measure: measure };
  }

  function initPosts() {
    $$('.post').forEach(function (post) {
      var scroller = $('.post-scroller', post);
      var imgs = $$('img', scroller);
      var count = $('.post-count', post);
      var dots = $$('.post-dots i', post);
      var caption = $('.post-caption span', post);
      var prev = $('.post-arrow.prev', post);
      var next = $('.post-arrow.next', post);
      var cur = -1;
      function show(i) {
        if (i === cur) return;
        cur = i;
        count.textContent = (i + 1) + '/' + imgs.length;
        dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
        caption.textContent = imgs[i].alt;
        prev.hidden = i <= 0;
        next.hidden = i >= imgs.length - 1;
      }
      function go(i) {
        var k = Math.max(0, Math.min(imgs.length - 1, i));
        scroller.scrollTo({ left: k * scroller.clientWidth, behavior: reduceMotion ? 'instant' : 'smooth' });
      }
      scroller.addEventListener('scroll', function () {
        show(Math.max(0, Math.min(imgs.length - 1, Math.round(scroller.scrollLeft / Math.max(1, scroller.clientWidth)))));
      }, { passive: true });
      scroller.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      });
      prev.addEventListener('click', function () { go(cur - 1); });
      next.addEventListener('click', function () { go(cur + 1); });
      show(0);
    });
  }

  function initPortrait() {
    var p = $('.portrait');
    if (!p) return;
    // Hover does it with CSS; a tap or Enter/Space toggles it for touch and keyboards.
    p.addEventListener('click', function () { p.classList.toggle('is-on'); });
    p.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.classList.toggle('is-on'); }
    });
    p.addEventListener('mouseleave', function () { p.classList.remove('is-on'); });
  }

  /* 4. Case studies -------------------------------------------------------- */
  function initChapters() {
    var side = $('.side-nav');
    var article = $('.case-article');
    var bar = $('.chapter-bar');
    if (!side || !article || !bar) return;
    var sideLinks = $$('a[href^="#"]', side);
    var chips = $$('.chapter-bar-chips a', bar);
    var barNav = $('nav', bar);
    var prog = $('.progress > div', bar);
    var ids = sideLinks.map(function (a) { return a.getAttribute('href').slice(1); });
    var active = ids[0], shown = false, lockUntil = 0, ticking = false;

    function setActive(id) {
      if (id === active) return;
      active = id;
      sideLinks.concat(chips).forEach(function (a) {
        a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false');
      });
      centreChip();
    }
    function centreChip() {
      if (!shown) return;
      var chip = chips.filter(function (c) { return c.getAttribute('href') === '#' + active; })[0];
      if (!chip) return;
      var left = chip.offsetLeft - (barNav.clientWidth - chip.offsetWidth) / 2;
      barNav.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'instant' : 'smooth' });
    }
    function setShown(on) {
      if (on === shown) return;
      shown = on;
      bar.classList.toggle('is-shown', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      $$('a', bar).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      centreChip();
    }

    function spy() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      prog.style.width = Math.min(100, (window.pageYOffset / max) * 100) + '%';
      // When does the bar appear?
      // Stacked (chapter list above the story): once that list has scrolled away.
      // Side by side: once the reader reaches the first chapter.
      var sr = side.getBoundingClientRect();
      var ar = article.getBoundingClientRect();
      var first = document.getElementById(ids[0]);
      setShown(sr.bottom <= ar.top + 1 ? sr.bottom <= 0 : first.getBoundingClientRect().top <= 0);
      if (Date.now() < lockUntil) return;
      var cur = ids[0];
      ids.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 96) cur = id;
      });
      if (window.pageYOffset >= max - 2) cur = ids[ids.length - 1];
      setActive(cur);
    }

    sideLinks.concat(chips).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('href').slice(1);
        lockUntil = Date.now() + (reduceMotion ? 50 : 900);
        setActive(id);
        scrollToId(id, true);
        if (history.replaceState) history.replaceState(null, '', '#' + id);
      });
    });

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; spy(); });
    }, { passive: true });
    window.addEventListener('resize', spy);
    setShown(true); setShown(false);
    spy();
  }

  // Switchers: a row of pills that changes a demo.
  //   <div data-switch="footer"> <button data-value="seo" aria-pressed="false">
  //   Anything with data-switch-target="footer" gets data-v="seo".
  //   Children of data-switch-panel="footer" with data-when="seo" fade in.
  var switchHooks = {};
  function setSwitch(name, value) {
    $$('[data-switch="' + name + '"] [data-value]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-value') === value ? 'true' : 'false');
    });
    $$('[data-switch-target="' + name + '"]').forEach(function (el) { el.setAttribute('data-v', value); });
    $$('[data-switch-panel="' + name + '"] > [data-when]').forEach(function (el) {
      var on = el.getAttribute('data-when') === value;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    if (switchHooks[name]) switchHooks[name](value);
  }
  function initSwitches() {
    $$('[data-switch]').forEach(function (group) {
      var name = group.getAttribute('data-switch');
      $$('[data-value]', group).forEach(function (b) {
        b.addEventListener('click', function () { setSwitch(name, b.getAttribute('data-value')); });
      });
      var start = $('[aria-pressed="true"]', group);
      if (start) setSwitch(name, start.getAttribute('data-value'));
    });
  }

  // Four footers: the score bar.
  switchHooks.footer = function (v) {
    var btn = $('[data-switch="footer"] [data-value="' + v + '"]');
    var bar = $('[data-score-bar]');
    if (btn && bar) bar.style.width = btn.getAttribute('data-bar');
  };

  // One system: six page thumbnails that drift apart (before) or line up (after).
  var DRIFT = [
    { h: 34, bg: '#1E3A30', t: 80, l: 55, bx: 0, bw: 64, bb: '#E39B31', br: 999 },
    { h: 18, bg: '#4A6A8A', t: 55, l: 85, bx: 34, bw: 48, bb: '#4A6A8A', br: 2 },
    { h: 48, bg: '#2B2B33', t: 92, l: 40, bx: 0, bw: 86, bb: '#2B2B33', br: 6 },
    { h: 26, bg: '#9DBBAC', t: 45, l: 70, bx: 18, bw: 54, bb: '#C8442F', br: 999 },
    { h: 40, bg: '#1E3A30', t: 68, l: 90, bx: 44, bw: 40, bb: '#9DBBAC', br: 2 },
    { h: 12, bg: '#E39B31', t: 85, l: 50, bx: 8, bw: 74, bb: '#1E3A30', br: 8 }
  ];
  var SAME = { h: 34, bg: '#1E3A30', t: 70, l: 60, bx: 0, bw: 64, bb: '#E39B31', br: 999 };
  switchHooks.compare = function (v) {
    $$('.thumb').forEach(function (th, i) {
      var d = v === 'after' ? SAME : DRIFT[i % DRIFT.length];
      var hdr = $('.t-hdr', th), title = $('.t-title', th), line = $('.t-var', th), btn = $('.t-btn', th);
      hdr.style.height = d.h + 'px'; hdr.style.backgroundColor = d.bg;
      title.style.width = d.t + '%';
      line.style.width = d.l + '%';
      btn.style.marginLeft = d.bx + 'px'; btn.style.width = d.bw + 'px';
      btn.style.backgroundColor = d.bb; btn.style.borderRadius = d.br + 'px';
    });
  };

  // Girls trip: tap a screen to open it full size, tap again to go back.
  switchHooks.tour = function (v) {
    $$('.phone-tile').forEach(function (t) {
      var on = t.getAttribute('data-screen') === v;
      t.classList.toggle('is-open', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
      t.setAttribute('aria-label', on
        ? t.getAttribute('data-label') + ' screen, open. Press to go back to all screens.'
        : 'Open the ' + t.getAttribute('data-label') + ' screen');
    });
  };
  function initTour() {
    $$('.phone-tile').forEach(function (t) {
      t.addEventListener('click', function () {
        setSwitch('tour', t.classList.contains('is-open') ? 'all' : t.getAttribute('data-screen'));
      });
    });
  }

  /* Start ------------------------------------------------------------------ */
  var work = initWork();
  initPosts();
  initPortrait();
  initChapters();
  initSwitches();
  initTour();

  if (curtain && $('#work')) {
    // Homepage
    var replay = $('[data-replay]');
    if (replay) replay.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'instant' }); playIntro(); });
    var skip = $('.curtain-skip');
    if (skip) skip.addEventListener('click', function () { clearTimers(); curtainOff(); });

    if (root.classList.contains('arrive-curve')) {
      var target = store.get('ac-goto') || '';
      store.del('ac-back'); store.del('ac-goto');
      arriveFromCase(target, function () { if (work) work.measure(); });
    } else if (root.classList.contains('intro-pending')) {
      playIntro();
    }
  }
  liftCover();
})();
