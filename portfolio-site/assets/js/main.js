/* Stephen Wisdom — portfolio interactions
   GSAP + ScrollTrigger + Lenis (all self-hosted in /assets/js/vendor). */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  var hasGsap = !!window.gsap;
  if (!hasGsap) { root.classList.add('no-js'); }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (hasGsap && ST) gsap.registerPlugin(ST);

  /* ------------------------------------------------------------------ data */
  var PROJECTS = [
    { id: 'chowdeck', brand: 'Chowdeck', title: '“You don chow?”', len: '55s', color: 'rgba(12,80,60,0.9)',
      line: 'A documentary that tears open into colour.',
      idea: 'Food delivery is famously hard in Nigeria — Jumia shut its food arm in 2023. Chowdeck started in 2021 and stayed profitable. The ad tells that story as a Vox-style paper documentary, then rips the paper open into Chowdeck’s own colourful brand world.',
      made: ['Research and script from verified sources', 'Documentary narration and a Nigerian brand voice', 'Paper-texture motion design, maps and kinetic type', 'The brand world: stickers, categories and the real app flow', 'Sound design synced to a licensed score'],
      tags: ['Story', 'Motion', 'Sound'] },
    { id: 'ibomair', brand: 'Ibom Air', title: '“On time.”', len: '60s', color: 'rgba(241,112,18,0.7)',
      line: 'Five acts. Five visual styles. One promise.',
      idea: 'Why is Ibom Air the airline people trust? The film opens on a departures board full of DELAYED, flips one row to ON TIME, then proves it: the first flight in 2019, award-winning punctuality, IATA safety, five million passengers — and lands in the warm orange brand world.',
      made: ['Split-flap departures board animation', 'Boarding-pass award cards and a live route map', 'Counters and a night-glow scale section', 'Logo rebuilt as a crisp vector from the brand’s artwork', 'Score, airport chimes and a jet fly-by on the beat'],
      tags: ['Story', 'Motion', 'Data'] },
    { id: 'item7go', brand: 'Item7go', title: '“Feed the Nation”', len: '58s', color: 'rgba(255,1,26,0.6)',
      line: 'A mystery hook, solved on the beat drop.',
      idea: 'When Item7go opened in Ibadan, people guessed it was a foreign brand. The film plays the rumours, holds a beat of silence, then answers on the music’s drop: 2012, a small food stall near UNILORIN. The paper tears into the brand’s own ready · set · go world.',
      made: ['Documentary paper world with sourced quotes', 'Logo rebuilt from a 205px file into clean vector', 'Ready · Set · Go brand system brought to motion', 'Voice line and licensed music cut to the drop', 'Illustrated menu and app how-to'],
      tags: ['Story', 'Brand', 'Motion'] },
    { id: 'swapwithbread', brand: 'Swap with Bread', title: '“What are you swapping?”', len: '44s', color: 'rgba(107,59,245,0.7)',
      line: 'A crypto app, explained in one breath.',
      idea: 'Crypto to cash, airtime or crypto — in seconds, with no KYC. The ad makes a fintech product readable at a glance: one idea per card, the real app flow inside a phone, and the founder behind the brand’s new chapter.',
      made: ['Beat-synced kinetic type on a 104 BPM grid', 'The real app tour, staged in a phone', 'Brand fonts and colours taken from the product', 'Founder credit card and end card', 'Afro instrumental with synced effects'],
      tags: ['Fintech', 'Motion', 'UI'] }
  ];
  var FRAMES = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9'].map(function (f) { return 'assets/img/frames/' + f + '.jpg'; });
  var WA = '2349134513778', MAIL = 'stephenwisdom107@gmail.com', X_ID = '1686490011565260800', X_HANDLE = 'SteveFrosh60708';

  /* ------------------------------------------------------------- sound (WebAudio, synthesised) */
  var audio = { ctx: null, on: store.get('sw-sound') !== 'off' };
  function ac() {
    if (!audio.on) return null;
    if (!audio.ctx) { try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  function tone(freq, dur, gain, type, when, slideTo) {
    var c = ac(); if (!c) return; var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, gain, fFrom, fTo, when) {
    var c = ac(); if (!c) return; var t = c.currentTime + (when || 0);
    var len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(fFrom, t); f.frequency.exponentialRampToValueAtTime(fTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  var sfx = {
    whoosh: function (w) { noise(0.42, 0.22, 400, 3200, w); },
    click: function (w) { noise(0.03, 0.35, 3000, 6000, w); tone(1800, 0.05, 0.08, 'square', w); },
    clunk: function (w) { tone(140, 0.22, 0.45, 'sine', w, 50); noise(0.06, 0.25, 1500, 900, w); },
    bell: function (f, w, g) { tone(f, 1.4, g || 0.12, 'sine', w); tone(f * 2.76, 0.5, (g || 0.12) * 0.35, 'sine', w); },
    tick: function (i, w) { tone(2400 + i * 90, 0.035, 0.07, 'triangle', w); }
  };

  /* --------------------------------------------------------------- theme */
  var themeBtn = $('#themeToggle');
  function applyTheme(t) {
    root.setAttribute('data-theme', t); store.set('sw-theme', t);
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'ivory' ? '#F4EFE6' : '#0B0A08');
    themeBtn.setAttribute('aria-label', t === 'ivory' ? 'Switch to dark theme' : 'Switch to light theme');
  }
  applyTheme(root.getAttribute('data-theme') || 'noir');
  themeBtn.addEventListener('click', function (e) {
    var next = root.getAttribute('data-theme') === 'ivory' ? 'noir' : 'ivory';
    var r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    sfx.click();
    if (doc.startViewTransition && !reduced) {
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var tr = doc.startViewTransition(function () { applyTheme(next); });
      tr.ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' });
      });
    } else applyTheme(next);
  });

  /* --------------------------------------------------------- smooth scroll */
  var lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    if (ST) lenis.on('scroll', ST.update);
    if (hasGsap) { gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
  }
  function scrollToEl(target) {
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -20, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }
  function lockScroll(on) { if (lenis) { on ? lenis.stop() : lenis.start(); } doc.body.style.overflow = on ? 'hidden' : ''; }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = $(id); if (!t) return; e.preventDefault(); closeMenu(); scrollToEl(t);
    });
  });

  /* ------------------------------------------------------------------- nav */
  var nav = $('#nav'), lastY = 0;
  function onScrollNav(y) {
    nav.classList.toggle('is-pill', y > 60);
    var down = y > lastY;
    nav.classList.toggle('is-hidden', down && y > 700 && !root.classList.contains('menu-open') && Math.abs(y - lastY) > 2);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (e) { onScrollNav(e.scroll); });
  else window.addEventListener('scroll', function () { onScrollNav(window.scrollY); }, { passive: true });
  var menuBtn = $('#menuBtn'), menu = $('#menu');
  function closeMenu() { root.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); if (!caseOpen) lockScroll(false); }
  menuBtn.addEventListener('click', function () {
    var open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-hidden', String(!open)); lockScroll(open);
  });

  /* ------------------------------------------------------- text splitting */
  function splitWords(el, cls) {
    var out = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var parts = n.textContent.split(/(\s+)/), frag = doc.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
          var w = doc.createElement('span'); w.className = cls; w.textContent = p; frag.appendChild(w); out.push(w);
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        var wrap = doc.createElement('span'); wrap.className = cls; el.replaceChild(wrap, n); wrap.appendChild(n); out.push(wrap);
      }
    });
    return out;
  }
  $$('.split').forEach(function (h) {
    splitWords(h, 'w').forEach(function (w) { var i = doc.createElement('span'); while (w.firstChild) i.appendChild(w.firstChild); w.appendChild(i); });
  });
  var statementWords = splitWords($('#statement'), 'word');

  /* ------------------------------------------------------------ work list */
  var list = $('#workList');
  list.innerHTML = PROJECTS.map(function (p, i) {
    return '<li class="project" data-i="' + i + '" data-reveal>' +
      '<button class="project__btn" type="button" aria-label="Open the ' + p.brand + ' project">' +
      '<span class="project__n mono">0' + (i + 1) + '</span>' +
      '<span class="project__name">' + p.brand + '<em>' + p.title + '</em></span>' +
      '<span class="project__go" aria-hidden="true">→</span>' +
      '<span class="project__meta"><span class="tag tag--gold">Concept commercial</span><span class="tag">' + p.len + ' · 9:16</span>' +
      p.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</span>' +
      '</button>' +
      '<div class="project__thumb"><video muted loop playsinline preload="none" poster="assets/img/posters/' + p.id + '.jpg" data-src="assets/video/' + p.id + '.mp4"></video></div>' +
      '</li>';
  }).join('');
  var rows = $$('.project', list), screenVideo = $('#screenVideo'), screenCap = $('#screenCap'), workGlow = $('#workGlow'), active = -1, workInView = false;
  function setActive(i) {
    if (i === active) return; active = i; var p = PROJECTS[i];
    rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
    workGlow.style.setProperty('--brand', p.color);
    screenCap.textContent = p.brand + ' — Concept commercial · ' + p.len;
    if (getComputedStyle($('.work__screen')).display === 'none') return;
    var swap = function () {
      screenVideo.poster = 'assets/img/posters/' + p.id + '.jpg';
      screenVideo.src = 'assets/video/' + p.id + '.mp4';
      if (workInView) { var pr = screenVideo.play(); if (pr && pr.catch) pr.catch(function () {}); }
    };
    if (hasGsap && !reduced) {
      gsap.timeline().to('#screen', { clipPath: 'inset(0 0 100% 0 round 34px)', duration: 0.35, ease: 'power3.in', onComplete: swap })
        .to('#screen', { clipPath: 'inset(0 0 0% 0 round 34px)', duration: 0.6, ease: 'expo.out' });
    } else swap();
  }
  rows.forEach(function (r, i) {
    r.addEventListener('mouseenter', function () { setActive(i); });
    $('.project__btn', r).addEventListener('click', function (e) { openCase(i, e); });
    $('.project__thumb', r).addEventListener('click', function (e) { openCase(i, e); });
  });
  setActive(0);
  // mobile thumbnails: play muted preview only while on screen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.6 });
    $$('.project__thumb video').forEach(function (v) { if (getComputedStyle(v.parentNode).display !== 'none') io.observe(v); });
  }

  /* ------------------------------------------------------------ case view */
  var caseEl = $('#case'), caseVideo = $('#caseVideo'), caseOpen = false, caseIdx = 0, lastFocus = null;
  function fillCase(i) {
    var p = PROJECTS[i]; caseIdx = i;
    caseEl.style.setProperty('--brand', p.color);
    $('#caseKicker').textContent = '0' + (i + 1) + ' / 0' + PROJECTS.length + ' — Concept commercial';
    $('#caseTitle').textContent = p.brand;
    $('#caseLine').textContent = p.title + ' — ' + p.line;
    $('#caseStats').innerHTML = ['Concept commercial', p.len + ' · 9:16', '1080 × 1920'].concat(p.tags).map(function (t, k) { return '<span class="tag' + (k === 0 ? ' tag--gold' : '') + '">' + t + '</span>'; }).join('');
    $('#caseIdea').textContent = p.idea;
    $('#caseMade').innerHTML = p.made.map(function (m) { return '<li>' + m + '</li>'; }).join('');
    caseVideo.poster = 'assets/img/posters/' + p.id + '.jpg';
    caseVideo.src = 'assets/video/' + p.id + '.mp4';
  }
  function openCase(i, e) {
    lastFocus = doc.activeElement; fillCase(i);
    caseEl.hidden = false; caseOpen = true; lockScroll(true); caseEl.scrollTop = 0;
    var x = e && e.clientX ? e.clientX : innerWidth / 2, y = e && e.clientY ? e.clientY : innerHeight / 2;
    sfx.whoosh();
    if (hasGsap && !reduced) {
      gsap.fromTo(caseEl, { clipPath: 'circle(0% at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(150% at ' + x + 'px ' + y + 'px)', duration: 1.05, ease: 'expo.inOut',
        onComplete: function () { caseEl.style.clipPath = 'none'; } });
    }
    requestAnimationFrame(function () { caseEl.classList.add('is-open'); });
    var pr = caseVideo.play(); if (pr && pr.catch) pr.catch(function () {});
    $('#caseClose').focus();
  }
  function closeCase() {
    if (!caseOpen) return; caseOpen = false; caseVideo.pause();
    var done = function () { caseEl.hidden = true; caseEl.classList.remove('is-open'); caseEl.style.clipPath = ''; lockScroll(false); if (lastFocus) lastFocus.focus({ preventScroll: true }); };
    if (hasGsap && !reduced) gsap.to(caseEl, { clipPath: 'circle(0% at 50% 50%)', duration: 0.8, ease: 'expo.inOut', onComplete: done }); else done();
  }
  $('#caseClose').addEventListener('click', closeCase);
  $('#caseNext').addEventListener('click', function () {
    caseEl.classList.remove('is-open'); caseEl.scrollTop = 0;
    setTimeout(function () { fillCase((caseIdx + 1) % PROJECTS.length); caseEl.classList.add('is-open'); var pr = caseVideo.play(); if (pr && pr.catch) pr.catch(function () {}); }, 250);
  });
  $('#caseCta').addEventListener('click', function (e) { e.preventDefault(); closeCase(); setTimeout(function () { scrollToEl($('#contact')); }, 850); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (caseOpen) closeCase(); else if (root.classList.contains('menu-open')) closeMenu(); }
  });

  /* ------------------------------------------------------- services (tap) */
  $$('.svc__row').forEach(function (r) { r.addEventListener('click', function () { r.classList.toggle('is-open'); }); });

  /* -------------------------------------------------------- project starter */
  var form = $('#starter'), step = 1, data = { needs: [], timeline: '', budget: '' };
  $$('.chips', form).forEach(function (group) {
    var multi = group.hasAttribute('data-multi'), name = group.dataset.name;
    $$('.chip', group).forEach(function (c) {
      c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true';
        if (!multi) $$('.chip', group).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        c.setAttribute('aria-pressed', String(on));
        var picked = $$('.chip[aria-pressed="true"]', group).map(function (o) { return o.textContent.trim(); });
        data[name] = multi ? picked : (picked[0] || '');
        $('#starterErr').textContent = ''; sfx.tick(picked.length);
      });
    });
  });
  var about = form.elements.about;
  about.addEventListener('input', function () { $('#aboutCount').textContent = about.value.length + ' / 280'; });
  function message() {
    var name = form.elements.name.value.trim(), brand = form.elements.brand.value.trim().replace(/[.\s]+$/, ''), ab = about.value.trim();
    var lines = ['Hi Stephen, I’m ' + name + (brand ? ' from ' + brand : '') + '.', 'I’d like to start a project.', '',
      '• What I need: ' + data.needs.join(', '), '• Timeline: ' + data.timeline];
    if (data.budget) lines.push('• Budget: ' + data.budget);
    if (ab) lines.push('• The project: ' + ab);
    return lines.join('\n');
  }
  function showStep(n) {
    step = n;
    $$('.q', form).forEach(function (q) { q.classList.toggle('is-active', +q.dataset.step === n); });
    $('#starterBar').style.width = (n / 4 * 100) + '%'; $('#stepNow').textContent = n;
    $('#prevStep').disabled = n === 1; form.classList.toggle('is-last', n === 4);
    if (n === 4) {
      var msg = message(), name = form.elements.name.value.trim();
      $('#summary').textContent = msg;
      $('#sendWa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      $('#sendMail').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('New project — ' + data.needs[0] + ' — ' + name) + '&body=' + encodeURIComponent(msg);
      $('#sendX').href = 'https://x.com/messages/compose?recipient_id=' + X_ID + '&text=' + encodeURIComponent(msg);
    }
    if (ST) ST.refresh();
  }
  function validate() {
    var err = '';
    if (step === 1 && !data.needs.length) err = 'Pick at least one thing you need.';
    if (step === 2 && !data.timeline) err = 'When do you need it?';
    if (step === 3 && !form.elements.name.value.trim()) { err = 'What should I call you?'; form.elements.name.focus(); }
    $('#starterErr').textContent = err; return !err;
  }
  $('#nextStep').addEventListener('click', function () { if (validate()) { sfx.click(); showStep(Math.min(4, step + 1)); } });
  $('#prevStep').addEventListener('click', function () { showStep(Math.max(1, step - 1)); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#nextStep').click(); } });

  /* ------------------------------------------------- magnetic + cursor */
  if (fine && hasGsap && !reduced) {
    $$('.magnetic').forEach(function (b) {
      var label = $('.btn__label', b);
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
        gsap.to(b, { x: dx * 0.22, y: dy * 0.3, duration: 0.6, ease: 'power3.out' });
        if (label) gsap.to(label, { x: dx * 0.08, y: dy * 0.1, duration: 0.6, ease: 'power3.out' });
      });
      b.addEventListener('mouseenter', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
      b.addEventListener('mouseleave', function () { gsap.to([b, label], { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }); });
    });
    var cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), ringLabel = $('.cursor__ring em');
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
    var dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    doc.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a, button, .chip, input, textarea, .project__thumb');
      var view = e.target.closest('.project__btn');
      cur.classList.toggle('is-hover', !!t && !view); cur.classList.toggle('is-view', !!view);
      ringLabel.textContent = view ? 'View' : '';
    });
    var hero = $('.hero');
    hero.addEventListener('mousemove', function (e) { var r = hero.getBoundingClientRect(); hero.style.setProperty('--sx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--sy', (e.clientY - r.top) + 'px'); });
  }

  /* -------------------------------------------------------- scroll motion */
  function initScroll() {
    if (!hasGsap || !ST) { $$('[data-reveal], .reveal-fade').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    if (reduced) { gsap.set('[data-reveal], .reveal-fade', { opacity: 1, y: 0 }); statementWords.forEach(function (w) { w.style.opacity = 1; }); return; }
    // headings: words rise out of a mask
    $$('.split').forEach(function (h) {
      gsap.from($$('.w > span', h), { yPercent: 110, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 85%' } });
    });
    // staggered reveals
    ST.batch('[data-reveal]', { start: 'top 88%', once: true, onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09 }); } });
    // statement: words light up with the scroll
    ST.create({ trigger: '#statement', start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: function (s) { var n = statementWords.length, lit = s.progress * n; statementWords.forEach(function (w, i) { w.style.opacity = i < lit ? 1 : 0.14; }); } });
    $$('.label').forEach(function (l) { gsap.from(l, { opacity: 0, x: -20, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%' } }); });
    // work: rows passing the middle of the screen pick the video; play only while in view
    rows.forEach(function (r, i) { ST.create({ trigger: r, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) setActive(i); } }); });
    ST.create({ trigger: '.work', start: 'top 70%', end: 'bottom 20%', onToggle: function (s) {
      workInView = s.isActive; if (s.isActive) { var pr = screenVideo.play(); if (pr && pr.catch) pr.catch(function () {}); } else screenVideo.pause();
    } });
    gsap.from('.work__screen', { opacity: 0, y: 80, scale: 0.94, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.work__layout', start: 'top 80%' } });
    // process rail draws with the scroll
    gsap.to('#rail', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } });
    // hero drifts away; footer word rises
    gsap.to('.hero__title', { yPercent: -12, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.medallion', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.from('.footer__word .foil', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.starter', { opacity: 0, y: 60, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.starter', start: 'top 85%' } });
    // nav: active section
    ['work', 'services', 'about', 'contact'].forEach(function (id) {
      var link = $('.nav__links a[href="#' + id + '"]');
      ST.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: function (s) { if (link) link.classList.toggle('is-active', s.isActive); } });
    });
  }

  /* --------------------------------------------------------- hero entrance */
  function heroIn(delay) {
    if (!hasGsap || reduced) { $$('.reveal-fade').forEach(function (el) { el.style.opacity = 1; }); return; }
    var tl = gsap.timeline({ delay: delay || 0 });
    tl.from('.hero__title .line__in', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.09 })
      .from('.medallion__photo', { scale: 0.6, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.15)
      .from('.ring-draw', { strokeDashoffset: 943, duration: 1.6, ease: 'expo.inOut' }, 0.2)
      .from('.medallion__ring .ring-text', { opacity: 0, duration: 1.2 }, 0.6)
      .from('.medallion figcaption', { opacity: 0, y: 14, duration: 1 }, 0.7)
      .to('.reveal-fade', { opacity: 1, duration: 1, stagger: 0.08 }, 0.5)
      .from('.hero__aside > *', { y: 30, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.5)
      .fromTo('.nav', { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' }, 0.3);
    return tl;
  }

  /* ------------------------------------------------------------------ GATE */
  var gate = $('#gate');
  function finishGate() {
    root.classList.add('gate-done'); root.classList.remove('has-gate'); root.classList.add('no-gate');
    gate.style.display = 'none'; lockScroll(false); store.set('sw-gate-v1', '1');
    if (ST) ST.refresh();
  }
  function startSite(withGate) {
    initScroll();
    if (!withGate) { root.classList.add('gate-done'); heroIn(0.1); }
  }

  if (!root.classList.contains('has-gate')) { startSite(false); }
  else {
    lockScroll(true);
    var grid = $('#gateGrid'), lock = $('#lock'), key = $('#key'), soundBtn = $('[data-sound]'), busy = false;
    for (var t = 0; t < 9; t++) { var tile = doc.createElement('div'); tile.className = 'tile'; grid.appendChild(tile); }
    var tiles = $$('.tile', grid), ORDER = [3, 0, 4, 1, 2, 5, 6, 7, 8];
    FRAMES.forEach(function (src) { var im = new Image(); im.src = src; });   // warm the cache
    soundBtn.setAttribute('aria-pressed', String(audio.on)); soundBtn.lastChild.textContent = audio.on ? 'Sound on' : 'Sound off';
    soundBtn.addEventListener('click', function () {
      audio.on = !audio.on; store.set('sw-sound', audio.on ? 'on' : 'off');
      soundBtn.setAttribute('aria-pressed', String(audio.on)); soundBtn.lastChild.textContent = audio.on ? 'Sound on' : 'Sound off';
    });

    var gridReveal = function () {
      var step = 58, flash = 34;
      // phase A: the gate shatters into 9 ad frames, one tile at a time
      gate.classList.add('gridding');
      tiles.forEach(function (tl) { tl.style.opacity = 1; tl.style.background = 'transparent'; tl.style.boxShadow = 'inset 0 0 0 1px rgba(0,0,0,.9)'; });
      ORDER.forEach(function (ti, k) {
        setTimeout(function () {
          var el = tiles[ti]; el.style.background = '#FBF6EA'; sfx.tick(k);
          setTimeout(function () { el.style.background = '#0B0A08 url(' + FRAMES[ti] + ') center / cover no-repeat'; }, flash);
        }, k * step);
      });
      // phase B: tiles cut away one by one to reveal the site
      var b = ORDER.length * step + 480;
      setTimeout(function () {
        gate.style.background = 'transparent'; $$('.gate > :not(.gate__grid)').forEach(function (n) { n.style.visibility = 'hidden'; });
        root.classList.add('gate-done'); heroIn(0); sfx.whoosh();
        ORDER.forEach(function (ti, k) {
          setTimeout(function () {
            var el = tiles[ti]; el.style.background = '#FBF6EA'; sfx.tick(9 - k);
            setTimeout(function () { el.style.opacity = 0; }, flash);
          }, k * step);
        });
        setTimeout(function () { sfx.bell(1318.5, 0, 0.08); sfx.bell(1975.5, 0.08, 0.06); finishGate(); }, ORDER.length * step + 120);
      }, b);
    };

    var unlock = function () {
      if (busy) return; busy = true; ac();
      $$('.gate__hint').forEach(function (h) { h.style.opacity = 0; });
      if (!hasGsap || reduced) { gridReveal(); return; }
      var lr = lock.getBoundingClientRect(), kr = key.getBoundingClientRect();
      var hole = { x: lr.left + lr.width * 0.5, y: lr.top + lr.height * (198 / 260) };
      var tip = { x: kr.left + kr.width * (200 / 220), y: kr.top + kr.height * 0.5 };
      key.style.animation = 'none';
      var cur = gsap.getProperty(key, 'x') || 0, curY = gsap.getProperty(key, 'y') || 0;
      gsap.timeline({ onComplete: gridReveal })
        .add(function () { sfx.whoosh(); })
        .to(key, { x: cur + hole.x - tip.x, y: curY + hole.y - tip.y, rotate: 0, duration: 0.55, ease: 'expo.inOut' })
        .to(key, { scaleX: 0.72, transformOrigin: '91% 50%', duration: 0.18, ease: 'power2.in' })
        .add(function () { sfx.click(); })
        .to(key, { rotate: 90, transformOrigin: '91% 50%', duration: 0.28, ease: 'back.out(2)' })
        .add(function () { sfx.clunk(); lock.classList.add('is-open'); })
        .to('.lock__shackle', { y: -26, rotate: -18, svgOrigin: '145 120', duration: 0.34, ease: 'back.out(3)' })
        .to(lock, { scale: 1.06, duration: 0.25, ease: 'power2.out' }, '<')
        .add(function () { sfx.bell(1046.5, 0, 0.1); })
        .to({}, { duration: 0.32 });
    };
    lock.addEventListener('click', unlock);
    $('[data-skip]').addEventListener('click', function () {
      if (busy) return; busy = true;
      if (hasGsap && !reduced) gsap.to(gate, { opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: finishGate }); else finishGate();
      root.classList.add('gate-done'); heroIn(0.2);
    });
    gate.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === gate) unlock(); });

    // drag the key into the lock (fine pointers); a tap on the key also unlocks
    var drag = null;
    key.addEventListener('pointerdown', function (e) {
      if (busy) return; key.setPointerCapture(e.pointerId); key.style.animation = 'none';
      drag = { x: e.clientX, y: e.clientY, ox: hasGsap ? gsap.getProperty(key, 'x') : 0, oy: hasGsap ? gsap.getProperty(key, 'y') : 0, moved: false };
    });
    key.addEventListener('pointermove', function (e) {
      if (!drag) return; var mx = e.clientX - drag.x, my = e.clientY - drag.y;
      if (Math.abs(mx) + Math.abs(my) > 4) drag.moved = true;
      if (hasGsap) gsap.set(key, { x: drag.ox + mx, y: drag.oy + my, rotate: 0 });
    });
    key.addEventListener('pointerup', function () {
      if (!drag) return; var moved = drag.moved; drag = null;
      if (!moved) { unlock(); return; }
      var lr = lock.getBoundingClientRect(), kr = key.getBoundingClientRect();
      var hx = lr.left + lr.width * 0.5, hy = lr.top + lr.height * (198 / 260), tx = kr.left + kr.width * (200 / 220), ty = kr.top + kr.height * 0.5;
      if (Math.hypot(hx - tx, hy - ty) < Math.max(110, lr.width * 0.6)) unlock();
      else if (hasGsap) gsap.to(key, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
    });
    startSite(true);
  }

  $('#replayIntro').addEventListener('click', function () { store.del('sw-gate-v1'); location.href = location.pathname + '?intro=1'; });
})();
