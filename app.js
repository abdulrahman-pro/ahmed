/* Ahmed El Saoudy — site runtime.
   Pinned film-scrub hero (WebCodecs frame cache, video fallback), load-reveal bars,
   masked line reveals, pinned horizontal project track, process wipe, photo band. */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var LANG = html.getAttribute('lang') || 'ar';
  var RTL = LANG === 'ar';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var QA = /(\?|&)nointro/.test(location.search);
  if (QA) html.classList.add('qa');

  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var lerpClamp = function (v) { return clamp(v, 0, 1); };
  var easeIO = function (x) { return .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)); };
  var smoothstep = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var raf = window.requestAnimationFrame.bind(window);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ------------------------------------------------------------ sheet cells */
  var SHEETS = {
    gallery: { src: 'media/gallery.webp', cols: 2 },
    process: { src: 'media/process.webp', cols: 2 }
  };
  var CELL = .494, PITCH = .506;

  function paintCell(el) {
    var name = el.getAttribute('data-sheet');
    var code = (el.getAttribute('data-cell') || '0,0').split(',');
    var sh = SHEETS[name];
    if (!sh) return;
    var col = +code[0] || 0, row = +code[1] || 0;
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    var S = Math.max(w, h) / CELL;
    var x = -(col * PITCH * S) - (S * CELL - w) / 2;
    var y = -(row * PITCH * S) - (S * CELL - h) / 2;
    el.style.backgroundImage = 'url("' + sh.src + '")';
    el.style.backgroundSize = S + 'px ' + S + 'px';
    el.style.backgroundPosition = x + 'px ' + y + 'px';
    el.style.backgroundRepeat = 'no-repeat';
  }
  var sheetEls = [].slice.call(doc.querySelectorAll('[data-sheet]'));
  function paintAll() { sheetEls.forEach(paintCell); }
  paintAll();
  window.addEventListener('resize', function () { clearTimeout(window.__pt); window.__pt = setTimeout(paintAll, 120); });

  /* ------------------------------------------------------------ reveals */
  var revealEls = [].slice.call(doc.querySelectorAll('.rv, .fadeup'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ------------------------------------------------------------ smooth scroll */
  var lenis = null;
  if (window.Lenis && !reduced) {
    try {
      lenis = new window.Lenis({ lerp: .09, wheelMultiplier: 1, touchMultiplier: 1.4 });
    } catch (e) { lenis = null; }
  }

  /* ------------------------------------------------------------ hero */
  var hero = doc.getElementById('hero') || doc.querySelector('.hero');
  var plate = doc.getElementById('heroPlate');
  var cv = doc.getElementById('heroCv');
  var cells = doc.getElementById('cells');
  var copyA = doc.querySelector('.copyA');
  var copyB = doc.querySelector('.copyB');
  var FPS = 25, T_BUILD = 6.0, T_END = 8.6;

  /* ---- character blur-in (Arabic keeps whole-line units: never split a script) */
  function splitLines(block) {
    var lines = [].slice.call(block.querySelectorAll('.ln'));
    lines.forEach(function (ln) {
      var text = ln.textContent;
      ln.textContent = '';
      if (RTL) {
        var s = doc.createElement('span');
        s.className = 'ch';
        s.textContent = text;
        ln.appendChild(s);
        return;
      }
      for (var i = 0; i < text.length; i++) {
        var c = doc.createElement('span');
        c.className = 'ch';
        c.textContent = text[i];
        ln.appendChild(c);
      }
    });
  }
  function charsIn(block, on) {
    if (!block) return;
    var lines = [].slice.call(block.querySelectorAll('.ln'));
    block.__timers = block.__timers || [];
    block.__timers.forEach(clearTimeout);
    block.__timers = [];
    var all = [];
    lines.forEach(function (ln, li) {
      [].slice.call(ln.querySelectorAll('.ch')).forEach(function (ch, ci) {
        all.push({ el: ch, d: li * 30 + ci * (RTL ? 90 : 8) });
      });
    });
    if (!on) { all.forEach(function (a) { a.el.classList.remove('in'); }); return; }
    all.forEach(function (a) {
      block.__timers.push(setTimeout(function () { a.el.classList.add('in'); }, a.d));
    });
    var ups = [].slice.call(block.querySelectorAll('.fadeup'));
    ups.forEach(function (u, k) {
      block.__timers.push(setTimeout(function () { u.classList.add('in'); }, 120 + k * 120));
    });
  }
  [doc.querySelector('.copyA h1'), doc.querySelector('.copyB h1')].forEach(function (h) { if (h) splitLines(h); });

  /* ---- load-reveal bars */
  var introDone = false;
  var GC = innerWidth < 820 ? 5 : 10;
  var BAR = 280, STAG = innerWidth < 820 ? 90 : 52;
  var DUR = (GC - 1) * STAG + BAR;

  function sizeCells() {
    if (!cells) return;
    cells.width = innerWidth;
    cells.height = innerHeight;
  }
  function drawCells(ms) {
    if (!cells) return;
    var ctx = cells.getContext('2d');
    var W = cells.width, H = cells.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#F4EDE4';
    for (var c = 0; c < GC; c++) {
      var p = easeIO((ms - c * STAG) / BAR);
      if (p >= 1) continue;
      var x0 = Math.round(c * W / GC), x1 = Math.round((c + 1) * W / GC);
      var y0 = Math.round(p * H);
      ctx.fillRect(x0, y0, x1 - x0, H - y0);
    }
  }
  sizeCells();
  window.addEventListener('resize', sizeCells);

  function startIntro() {
    if (reduced || QA) {
      introDone = true;
      if (cells) cells.style.display = 'none';
      charsIn(copyA, true);
      if (QA) revealEls.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    drawCells(0);
    var t0 = performance.now() + 150;
    var loop = function (now) {
      var ms = now - t0;
      if (ms < 0) { raf(loop); return; }
      drawCells(ms);
      if (ms < DUR) { raf(loop); return; }
      if (cells) cells.style.display = 'none';
    };
    raf(loop);
    setTimeout(function () { introDone = true; heroFrame(performance.now()); }, 150 + DUR - 250);
  }

  /* ---- frame cache */
  var build = { slots: [], avail: 0, done: false, total: 0, failed: false };
  window.__hb = function () { return { avail: build.avail, done: build.done, total: build.total, failed: build.failed, tShow: tShow, heroP: heroP }; };
  var bmps = new Map();
  var bmpInFlight = 0;
  var shownBmp = -1;

  function workerURL() {
    var src = [
      'self.onmessage=function(e){',
      'var cfg=e.data;',
      'try{ importScripts(cfg.mp4box); }catch(err){ self.postMessage({err:"import "+err}); return; }',
      'var W=cfg.w,H=cfg.h;',
      'var canvas=new OffscreenCanvas(W,H), ctx=canvas.getContext("2d");',
      'var mp4=self.MP4Box.createFile();',
      'var samples=[], fed=0, out=0, pending=0, finished=false, complete=false;',
      'var dec=null;',
      'function post(m){ self.postMessage(m); }',
      'function flush(){',
      '  if(fed>=samples.length){',
      '    if(!complete){ setTimeout(flush,20); return; }',
      '    if(pending>0){ setTimeout(flush,30); return; }',
      '    if(!finished && dec){ try{ dec.flush(); }catch(e){} finished=true; post({done:true}); }',
      '    return;',
      '  }',
      '  while(fed<samples.length && pending<8 && dec.decodeQueueSize<6){',
      '    var s=samples[fed];',
      '    var chunk=new EncodedVideoChunk({type:s.is_sync?"key":"delta",timestamp:(s.cts*1e6)/s.timescale,duration:(s.duration*1e6)/s.timescale,data:s.data});',
      '    dec.decode(chunk); fed++;',
      '  }',
      '  setTimeout(flush, 12);',
      '}',
      'function onFrame(frame){',
      '  var i=out++;',
      '  try{ ctx.drawImage(frame,0,0,W,H); }catch(e){}',
      '  frame.close();',
      '  var pr=canvas.convertToBlob({type:"image/jpeg",quality:.86});',
      '  pending++;',
      '  pr.then(function(b){ pending--; post({i:i,blob:b}); }).catch(function(){ pending--; });',
      '}',
      'mp4.onReady=function(info){',
      '  var track=info.videoTracks[0];',
      '  post({total:track.nb_samples});',
      '  var desc;',
      '  var trak=mp4.getTrackById(track.id);',
      '  try{',
      '    var entries=trak.mdia.minf.stbl.stsd.entries;',
      '    for(var k=0;k<entries.length;k++){',
      '      var b=entries[k].avcC||entries[k].hvcC;',
      '      if(b){ var DS=self.DataStream||(self.MP4Box&&self.MP4Box.DataStream); var st=new DS(undefined,0,DS.BIG_ENDIAN); b.write(st); desc=new Uint8Array(st.buffer,8); break; }',
      '    }',
      '  }catch(e){}',
      '  try{',
      '    dec=new VideoDecoder({output:onFrame,error:function(err){ post({err:String(err)}); }});',
      '    dec.configure({codec:track.codec,description:desc,codedWidth:track.video.width,codedHeight:track.video.height,optimizeForLatency:true});',
      '  }catch(err){ post({err:"decoder "+err}); return; }',
      '  mp4.setExtractionOptions(track.id,null,{nbSamples:1});',
      '  mp4.onComplete=function(){ complete=true; };',
      '  mp4.onSamples=function(id,user,ss){ for(var k=0;k<ss.length;k++) samples.push(ss[k]); };',
      '  mp4.start();',
      '  setTimeout(flush,50);',
      '};',
      'fetch(cfg.url).then(function(r){ return r.arrayBuffer(); }).then(function(buf){ buf.fileStart=0; mp4.appendBuffer(buf); mp4.flush(); })',
      '  .catch(function(err){ post({err:"fetch "+err}); });',
      '};'
    ].join('\n');
    return URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  }

  var videoFallback = null;
  function useVideoFallback() {
    if (videoFallback || !hero) return;
    build.failed = true;
    build.avail = 99;
    var v = doc.createElement('video');
    v.src = hero.getAttribute('data-video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.style.display = 'none';
    doc.body.appendChild(v);
    videoFallback = v;
    v.load();
    heroFrame(performance.now());
  }

  function startFrames() {
    if (!hero || !window.VideoDecoder || !window.Worker || !window.OffscreenCanvas) { useVideoFallback(); return; }
    var url = hero.getAttribute('data-video');
    var small = innerWidth < 820;
    var w = small ? 1280 : 1600, h = small ? 720 : 900;
    var wURL = workerURL();
    var wk = new Worker(wURL);
    wk.onmessage = function (e) {
      var m = e.data;
      if (m.total) build.total = m.total;
      if (m.blob) {
        build.slots[m.i] = m.blob;
        while (build.slots[build.avail]) build.avail++;
      }
      if (m.done) build.done = true;
      if (m.err) { window.__wkerr = m.err; wk.terminate(); useVideoFallback(); }
    };
    wk.onerror = function () { useVideoFallback(); };
    wk.postMessage({ url: new URL(url, location.href).href, mp4box: new URL('vendor/mp4box.all.min.js', location.href).href, w: w, h: h });
  }

  function getBitmap(i) {
    if (build.failed) return null;
    if (i < 0 || !build.slots[i]) return null;
    if (bmps.has(i)) {
      var b = bmps.get(i);
      bmps.delete(i); bmps.set(i, b);
      return b;
    }
    if (bmpInFlight >= 6) return null;
    bmpInFlight++;
    createImageBitmap(build.slots[i]).then(function (bmp) {
      bmps.set(i, bmp);
      bmpInFlight--;
      while (bmps.size > (innerWidth < 820 ? 48 : 96)) {
        var k = bmps.keys().next().value;
        if (k === shownBmp) { bmps.delete(k); bmps.set(k, bmps.get(k)); break; }
        var old = bmps.get(k);
        bmps.delete(k);
        if (old && old.close) old.close();
      }
      heroFrame(performance.now());
    }).catch(function () { bmpInFlight--; });
    return null;
  }

  var tShow = 0, lastT = 0, heroP = 0;
  function heroFrame(now) {
    if (!hero) return;
    var dt = lastT ? clamp((now - lastT) / 1000, 0, .05) : .016;
    lastT = now;
    var rect = hero.getBoundingClientRect();
    var span = hero.offsetHeight - innerHeight;
    var raw = span > 0 ? clamp(-rect.top / span, 0, 1) : 0;
    heroP = clamp(raw / .82, 0, 1);

    var tTarget = heroP < .42 ? T_BUILD * heroP / .42 : T_BUILD + (T_END - T_BUILD) * (heroP - .42) / .58;
    var tAvail = build.done ? 99 : (build.avail > 2 ? (build.avail - 2) / FPS : 0);
    var tGoal = Math.min(tTarget, tAvail);
    var step = (tGoal - tShow) * (1 - Math.exp(-9 * dt));
    tShow += clamp(step, -4 * dt, 4 * dt);
    if (Math.abs(tGoal - tShow) < .002) tShow = tGoal;

    /* copy behaviour */
    if (copyA) {
      var a = 1 - clamp((heroP - .47) / .09, 0, 1);
      copyA.style.opacity = a;
      copyA.style.filter = a < 1 ? 'blur(' + ((1 - a) * 6).toFixed(2) + 'px)' : '';
      copyA.style.pointerEvents = a < .3 ? 'none' : '';
      var wantA = introDone && heroP < .44;
      if (wantA && copyA.__on !== true) { copyA.__on = true; charsIn(copyA, true); }
      else if (!wantA && heroP > .56 && copyA.__on !== false) { copyA.__on = false; charsIn(copyA, false); }
    }
    if (copyB) {
      var on = heroP > .58;
      if (on !== copyB.classList.contains('on')) {
        copyB.classList.toggle('on', on);
        charsIn(copyB, on);
        var scB = doc.querySelector('.hero .scrimB');
        if (scB) scB.classList.toggle('on', on);
      }
    }

    /* draw */
    if (cv) {
      var travel = smoothstep((tShow - T_BUILD) / (T_END - T_BUILD - .6));
      var ax = innerWidth < 820 ? (.76 - .5 * travel) : .72;
      var dpr = 1;
      var cw = Math.round(cv.clientWidth * dpr), chh = Math.round(cv.clientHeight * dpr);
      if (cv.width !== cw || cv.height !== chh) { cv.width = cw; cv.height = chh; }
      var ctx = cv.getContext('2d');

      if (build.failed && videoFallback && videoFallback.readyState >= 2) {
        var vt = Math.min(tShow, (videoFallback.duration || T_END) - .05);
        if (!videoFallback.seeking && Math.abs(videoFallback.currentTime - vt) > .06) {
          try { videoFallback.currentTime = vt; } catch (e) {}
        }
        var vs = videoFallback.videoWidth || 16, vh = videoFallback.videoHeight || 9;
        var s2 = Math.max(cw / vs, chh / vh);
        ctx.drawImage(videoFallback, (cw - vs * s2) * ax, (chh - vh * s2) * .5, vs * s2, vh * s2);
        cv.classList.add('on');
      } else if (!build.failed) {
        var f = tShow * FPS;
        var i0 = Math.floor(f), mix = f - i0;
        /* want-list: current, towards target, ahead */
        var want = [i0, i0 + 1];
        var tF = Math.round(tTarget * FPS);
        var dirStep = tF > i0 ? 1 : -1;
        for (var k = 1; k <= 24; k++) want.push(i0 + dirStep * k);
        for (var k2 = 1; k2 <= 30; k2++) want.push(tF + dirStep * k2);
        want.forEach(function (i) { getBitmap(i); });

        var b0 = bmps.get(i0), b1 = bmps.get(i0 + 1);
        if (b0) {
          shownBmp = i0;
          ctx.clearRect(0, 0, cw, chh);
          ctx.globalAlpha = 1;
          var sw = b0.width, shh = b0.height;
          var sc = Math.max(cw / sw, chh / shh);
          var dw = sw * sc, dh = shh * sc;
          var dx = (cw - dw) * ax, dy = (chh - dh) * .5;
          ctx.drawImage(b0, dx, dy, dw, dh);
          if (b1 && mix > .02) {
            ctx.globalAlpha = mix;
            ctx.drawImage(b1, dx, dy, dw, dh);
            ctx.globalAlpha = 1;
          }
          cv.classList.add('on');
          if (tShow > .02) { if (plate) plate.style.visibility = 'hidden'; }
        }
      }
      var scrimL = doc.querySelector('.hero .scrimL');
      if (scrimL) scrimL.style.opacity = 1 - clamp((tShow - 1.2) / 2, 0, 1);
    }
  }

  /* ------------------------------------------------------------ gallery */
  var gal = doc.querySelector('.gallery');
  var track = gal && gal.querySelector('.track');
  var slides = gal ? [].slice.call(gal.querySelectorAll('.slide')) : [];
  var progFill = gal && gal.querySelector('.prog i');
  var travelSign = RTL ? 1 : -1;

  function sizeGallery() {
    if (!gal) return;
    var pitch = innerWidth < 820 ? innerWidth : innerWidth * .8;
    var travel = pitch * (slides.length - 1);
    gal.__pitch = pitch;
    gal.__travel = travel;
    gal.style.height = (innerHeight + travel * (innerWidth < 820 ? 1.1 : 1)) + 'px';
  }
  function galleryFrame() {
    if (!gal || !slides.length) return;
    var rect = gal.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > innerHeight + 200) return;
    var span = gal.offsetHeight - innerHeight;
    if (span <= 0) return;
    var p = clamp(-rect.top / span, 0, 1);
    var pitch = gal.__pitch || innerWidth * .8, travel = gal.__travel || pitch * (slides.length - 1);
    slides.forEach(function (s, i) {
      var pos = travelSign * (p * travel - i * pitch);
      s.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0)';
      var card = s.querySelector('.card');
      if (card) {
        var cl = card.getBoundingClientRect();
        var cx = cl.left + cl.width / 2;
        var rest = innerWidth * (RTL ? .37 : .63);
        if (innerWidth < 820) rest = innerWidth / 2;
        var d = (cx - rest) / innerWidth;
        var rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
        if (RTL) rot = -rot;
        var origin = (d < 0) !== RTL ? '100% 50%' : '0% 50%';
        card.style.transform = 'translateY(-50%) perspective(' + Math.round(innerWidth * .9) + 'px) rotateY(' + rot.toFixed(2) + 'deg)';
        card.style.transformOrigin = origin;
      }
      var txt = s.querySelector('.txt');
      if (txt) txt.style.opacity = clamp(1 - Math.abs(pos / pitch) * 1.1, .12, 1);
    });
    if (progFill) progFill.style.width = (p * 100).toFixed(2) + '%';

    /* active slide: scramble the title + count the meta */
    var idx = Math.round(p * (slides.length - 1));
    if (idx !== gal.__idx) {
      gal.__idx = idx;
      var t = slides[idx] && slides[idx].querySelector('[data-scramble]');
      if (t) scramble(t);
    }
  }
  var GLYPHS = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function scramble(el) {
    if (reduced) return;
    var final = el.getAttribute('data-final');
    if (!final) { final = el.textContent; el.setAttribute('data-final', final); }
    var total = final.length, t0 = performance.now(), dur = 340;
    function tick(now) {
      var k = clamp((now - t0) / dur, 0, 1);
      var out = '';
      for (var n = 0; n < total; n++) {
        if (final[n] === ' ') { out += ' '; continue; }
        out += (n / total < k * 1.15 - .1) ? final[n] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      el.style.textShadow = k < 1 ? ((1 - k) * 3).toFixed(1) + 'px 0 rgba(244,240,232,.35)' : '';
      if (k < 1) raf(tick); else { el.textContent = final; el.style.textShadow = ''; }
    }
    raf(tick);
  }
  sizeGallery();
  window.addEventListener('resize', function () { sizeGallery(); paintAll(); });

  function goSlide(dir) {
    if (!gal) return;
    var p = gal.__pitch || innerWidth * .8;
    var target = window.scrollY + gal.getBoundingClientRect().top + clamp((gal.__idx || 0) + dir, 0, slides.length - 1) * p;
    if (lenis) lenis.scrollTo(target, { duration: 1.1 });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  }
  if (gal) {
    gal.querySelector('.arrow.prev').addEventListener('click', function () { goSlide(RTL ? 1 : -1); });
    gal.querySelector('.arrow.next').addEventListener('click', function () { goSlide(RTL ? -1 : 1); });
  }

  /* ------------------------------------------------------------ process */
  var proc = doc.querySelector('.proc');
  var stages = proc ? [].slice.call(proc.querySelectorAll('.stage')) : [];
  var pcard = proc && proc.querySelector('.pcard');

  function paintCard(el, cellCode, sheetName) {
    el.setAttribute('data-sheet', sheetName);
    el.setAttribute('data-cell', cellCode);
    paintCell(el);
  }
  function setStage(i) {
    if (!pcard || i < 0 || i >= stages.length) return;
    var st = stages[i];
    var sheetName = st.getAttribute('data-stage-sheet');
    var cell = st.getAttribute('data-stage-cell');
    var cap = pcard.querySelector('.cap');
    if (cap) cap.textContent = st.getAttribute('data-cap') || '';
    var olds = [].slice.call(pcard.querySelectorAll('.lay'));
    var lay = doc.createElement('div');
    lay.className = 'lay wipe';
    pcard.insertBefore(lay, cap);
    paintCard(lay, cell, sheetName);
    raf(function () {
      raf(function () { lay.classList.add('go'); });
    });
    setTimeout(function () {
      olds.forEach(function (o) { if (o !== lay) o.remove(); });
    }, 460);
    pcard.__cur = i;
  }
  function processFrame() {
    if (!proc || !stages.length) return;
    var rect = proc.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    var mid = innerWidth < 820 ? innerHeight * .7 : innerHeight / 2;
    var best = -1, bestD = 1e9;
    stages.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var d = Math.abs((r.top + r.height / 2) - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best > -1 && best !== pcard.__cur) setStage(best);
  }

  /* ------------------------------------------------------------ band */
  var band = doc.querySelector('.band');
  if (band) {
    var bandImg = band.querySelector('.img');
    var bandWash = band.querySelector('.wash');
    bandImg.style.backgroundImage = 'url("media/band.webp")';
  }
  function bandFrame() {
    if (!band) return;
    var r = band.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    bandImg.style.transform = 'translate3d(0,' + (r.top * .05).toFixed(2) + 'px,0)';
    bandWash.style.opacity = (.55 * (1 - clamp((innerHeight - r.top) / (innerHeight * .75), 0, 1))).toFixed(3);
  }

  /* ------------------------------------------------------------ lightbox + project modal */
  var lb = doc.getElementById('lightbox');
  var lbItems = lb ? [].slice.call(lb.querySelectorAll('.lb-item')) : [];
  var lbIndex = 0;
  function openLb(i) {
    if (!lb) return;
    lbIndex = (i + lbItems.length) % lbItems.length;
    lbItems.forEach(function (it, k) { it.classList.toggle('on', k === lbIndex); });
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
  }
  function closeLb() { if (lb) { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); } }
  if (lb) {
    doc.querySelectorAll('[data-lb]').forEach(function (b) {
      b.addEventListener('click', function () { openLb(+b.getAttribute('data-lb')); });
    });
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.querySelector('.lb-nav.prev').addEventListener('click', function () { openLb(lbIndex - 1); });
    lb.querySelector('.lb-nav.next').addEventListener('click', function () { openLb(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  }

  var pm = doc.getElementById('projectModal');
  var pmBody = doc.getElementById('pmBody');
  var projData = null;
  try { projData = JSON.parse(doc.getElementById('projData').textContent); } catch (e) { projData = null; }
  function openProject(i) {
    if (!pm || !projData || !projData[i]) return;
    var d = projData[i];
    pmBody.innerHTML = '<h3>' + d.name + '</h3>' +
      '<div class="pm-meta"><span>' + d.location + '</span><span>' + d.type + '</span><span>' + d.status + '</span></div>' +
      '<p>' + d.desc + '</p>' +
      (d.gallery && d.gallery.length ? '<div class="pm-gal">' + d.gallery.map(function (g) { return '<img src="' + g + '" alt="" loading="lazy">'; }).join('') + '</div>' : '');
    pm.classList.add('open');
    pm.setAttribute('aria-hidden', 'false');
  }
  function closeProject() { if (pm) { pm.classList.remove('open'); pm.setAttribute('aria-hidden', 'true'); } }
  if (pm) {
    doc.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () { openProject(+b.getAttribute('data-open')); });
    });
    pm.querySelector('.pm-close').addEventListener('click', closeProject);
    pm.addEventListener('click', function (e) { if (e.target === pm) closeProject(); });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeLb(); closeProject(); }
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'ArrowRight') openLb(lbIndex + (RTL ? -1 : 1));
    if (e.key === 'ArrowLeft') openLb(lbIndex + (RTL ? 1 : -1));
  });

  /* ------------------------------------------------------------ contact form */
  var form = doc.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('.form-note');
      if (note) note.textContent = note.getAttribute('data-thanks') || note.textContent;
    });
  }

  /* ------------------------------------------------------------ mobile menu */
  var burger = doc.querySelector('.nav .burger');
  var menu = doc.querySelector('.nav .menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var on = menu.classList.toggle('on');
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('on');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------ language switch */
  doc.querySelectorAll('.lang').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('ahmed.lang', a.getAttribute('data-lang')); } catch (e) {}
    });
  });

  /* ------------------------------------------------------------ main loop */
  function loop(now) {
    if (lenis) lenis.raf(now);
    try { heroFrame(now); } catch (e) {}
    try { galleryFrame(); } catch (e) {}
    try { processFrame(); } catch (e) {}
    try { bandFrame(); } catch (e) {}
    raf(loop);
  }

  function boot() {
    if (window.__booted) return;
    window.__booted = true;
    window.scrollTo(0, 0);
    if (stages.length) setStage(0);
    startFrames();
    startIntro();
    sizeGallery();
    paintAll();
    if (!reduced && copyA && innerWidth >= 820) { /* copy A chars wait for introDone */ }
    raf(loop);
  }
  if (plate && !plate.complete) {
    plate.addEventListener('load', function () { setTimeout(boot, 0); });
    plate.addEventListener('error', function () { setTimeout(boot, 0); });
    setTimeout(function () { boot(); }, 2500);
  } else {
    boot();
  }
})();
