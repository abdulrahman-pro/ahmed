/* Ahmed El Saoudy — page renderer (pure, runs in node for build and in the browser)
   Design system: pinned film-scrub hero, dark sections, pinned horizontal project track,
   process stages with photo wipe, full-width photo band. */
(function () {
  var root = typeof window !== 'undefined' ? window : globalThis;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function t(v, L) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    return v[L] != null ? v[L] : (v.ar != null ? v.ar : (v.en || ''));
  }
  function p(v, L) { return esc(t(v, L)); }
  function chip(label) { return label ? '<span class="chip">' + esc(label) + '</span>' : ''; }
  function sheet(sheetName, cell) {
    return ' data-sheet="' + sheetName + '" data-cell="' + cell + '"';
  }

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.6-5.9c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2s.9 2.3 1 2.5c.1.2 1.7 2.7 4.2 3.7 2 .8 2.4.7 2.9.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.2-.2-.4-.3Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5.5c0-.8.6-1.5 1.4-1.5h1.8c.6 0 1.2.4 1.4 1l.7 2.6c.1.5 0 1-.4 1.3L7.4 10a12.5 12.5 0 0 0 6.6 6.6l1.1-1.5c.3-.4.8-.5 1.3-.4l2.6.7c.6.2 1 .8 1 1.4v1.8c0 .8-.7 1.4-1.5 1.4A16.5 16.5 0 0 1 4 5.5Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.6 6.4 8.4 6 8.4-6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.2c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.2H8v2.9h2.5v7h3Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.8 8.9h3V20h-3V8.9Zm1.5-4.4a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM10 8.9h2.9v1.5c.4-.8 1.5-1.7 3.1-1.7 2.6 0 3.6 1.6 3.6 4.2V20h-3v-6c0-1.4-.5-2.3-1.8-2.3-1 0-1.6.7-1.9 1.4-.1.3-.1.7-.1 1V20h-3V8.9Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.6 3h-2.7v11.4a2.3 2.3 0 1 1-2.3-2.3c.2 0 .5 0 .7.1V9.4a5 5 0 1 0 4.3 5V8.6c.8.6 1.8 1 2.9 1V6.9a3.9 3.9 0 0 1-2.9-3.9Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8C22 15.2 22 12 22 12s0-3.2-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z"/></svg>'
  };

  /* ---------------- sections ---------------- */

  function nav(d, L) {
    var links = [
      ['story', d.nav[0]], ['achievements', d.nav[2]], ['portfolio', d.nav[3]], ['vision', d.nav[5]]
    ].map(function (x) {
      return '<a href="#' + x[0] + '">' + p(x[1].label, L) + '</a>';
    }).join('');
    var other = L === 'ar' ? 'en.html' : './';
    var otherLabel = L === 'ar' ? 'EN' : 'ع';
    return '<header class="nav">' +
      '<div class="pill">' +
        '<svg class="wave" viewBox="0 0 26 14" aria-hidden="true"><path d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
        '<span class="brandmark">' + esc(d.brand.monogram) + '</span>' +
        '<nav class="links">' + links + '</nav>' +
        '<a class="q" href="#contact">' + p(d.nav[7].label, L) + '</a>' +
        '<a class="lang" href="' + other + '" data-lang="' + (L === 'ar' ? 'en' : 'ar') + '" title="' + p(d.ui.langTitle, L) + '">' + otherLabel + '</a>' +
        '<button class="burger" type="button" aria-label="' + (L === 'ar' ? 'القائمة' : 'Menu') + '" aria-expanded="false"><span></span><span></span></button>' +
      '</div>' +
      '<div class="menu" id="menu">' +
        d.nav.map(function (n) {
          return '<a href="#' + n.id + '">' + p(n.label, L) + '</a>';
        }).join('') +
        '<a class="menu-lang" href="' + other + '">' + (L === 'ar' ? 'English' : 'العربية') + '</a>' +
      '</div>' +
    '</header>';
  }

  function hero(d, L) {
    var A = d.hero.copyA, B = d.hero.copyB;
    return '<section class="hero" id="top" data-video="media/build.mp4" data-plate="media/plate.webp">' +
      '<div class="stick">' +
        '<div class="media"><img id="heroPlate" src="media/plate.webp" alt="" fetchpriority="high" decoding="async"><canvas id="heroCv" aria-hidden="true"></canvas></div>' +
        '<div class="scrimL"></div><div class="scrimB"></div><div class="scrim"></div>' +
        '<div class="copy copyA">' +
          '<p class="fadeup eyebrow">' + p(d.hero.eyebrow, L) + '</p>' +
          '<h1 class="split"><span class="ln l1">' + p(A.l1, L) + '</span><span class="ln l2">' + p(A.l2, L) + '</span></h1>' +
          '<p class="fadeup lede">' + p(d.hero.sub, L) + '</p>' +
        '</div>' +
        '<div class="copy copyB">' +
          '<p class="fadeup eyebrow">' + p(d.brand.role, L) + '</p>' +
          '<h1 class="split"><span class="ln l1">' + p(B.l1, L) + '</span><span class="ln l2">' + p(B.l2, L) + '</span></h1>' +
          '<p class="fadeup lede">' + p(B.p, L) + '</p>' +
          '<div class="cta fadeup"><a class="btn" href="#contact">' + p(d.hero.cta1, L) + '</a><a class="lnk" href="#portfolio">' + p(d.hero.cta2, L) + '</a></div>' +
        '</div>' +
        '<div class="hero-foot">' +
          '<span class="scrollhint"><i></i>' + p(d.ui.scroll, L) + '</span>' +
          '<div class="words">' + d.hero.words.map(function (w) { return '<span>' + p(w, L) + '</span>'; }).join('') + '</div>' +
        '</div>' +
        '<canvas class="cells" id="cells" aria-hidden="true"></canvas>' +
      '</div>' +
    '</section>';
  }

  var STAGE_CELLS = ['p:0,0', 'p:1,0', 'p:0,1', 'p:1,1', 'g:0,0', 'g:1,1'];
  function sheetOf(code) {
    var s = code.split(':')[0] === 'p' ? 'process' : 'gallery';
    return { sheet: s, cell: code.split(':')[1] };
  }

  function story(d, L) {
    var items = d.story.items.map(function (it, i) {
      var sc = sheetOf(STAGE_CELLS[i % STAGE_CELLS.length]);
      return '<article class="stage" data-stage-sheet="' + sc.sheet + '" data-stage-cell="' + sc.cell + '" data-cap="' + esc(t(it.title, L)) + '">' +
        '<div class="badge-row"><b>' + esc(it.n) + '</b><span class="eyebrow">' + p(d.story.eyebrow, L) + '</span></div>' +
        '<h3 class="rv"><span class="ln"><span>' + p(it.title, L) + '</span></span></h3>' +
        '<p class="fadeup">' + p(it.body, L) + '</p>' +
        (it.ph ? '<div class="fadeup">' + chip(t(d.ui.phChip, L)) + '</div>' : '') +
      '</article>';
    }).join('');

    return '<section class="process" id="story">' +
      '<div class="intro">' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.story.title, L) + '</span></span></h2>' +
        '<p class="fadeup">' + p(d.story.lead, L) + '</p>' +
      '</div>' +
      '<div class="proc">' +
        '<div class="stages">' + items + '</div>' +
        '<div class="pcol"><div class="pcard"><div class="cap"></div></div></div>' +
      '</div>' +
    '</section>';
  }

  function challenges(d, L) {
    var pts = d.challenges.points.map(function (pt) {
      return '<article class="pt rv"><span class="num">' + esc(pt.n) + '</span>' +
        '<h3><span class="ln"><span>' + p(pt.title, L) + '</span></span></h3>' +
        '<p>' + p(pt.body, L) + '</p></article>';
    }).join('');
    return '<section class="chal" id="challenges">' +
      '<div class="chal-head">' +
        '<p class="eyebrow fadeup">' + p(d.challenges.eyebrow, L) + '</p>' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.challenges.title, L) + '</span></span></h2>' +
        '<p class="fadeup lead">' + p(d.challenges.lead, L) + '</p>' +
      '</div>' +
      '<div class="chal-list">' + pts + '</div>' +
    '</section>';
  }

  function proof(d, L) {
    var stats = d.proof.stats.map(function (s) {
      var v = (s.value || '').trim();
      return '<div class="stat">' +
        '<b>' + (v ? esc(v) : '—') + '</b>' +
        '<span class="stat-label">' + p(s.label, L) + '</span>' +
        (!v ? chip(t(d.ui.phChip, L)) : '') +
      '</div>';
    }).join('');
    var cards = d.achievements.items.map(function (it) {
      return '<article class="ach rv' + (it.ph ? ' is-ph' : '') + '">' +
        '<span class="num">' + esc(it.n) + '</span>' +
        '<h3>' + p(it.title, L) + '</h3>' +
        '<p>' + p(it.body, L) + '</p>' +
        (it.ph ? chip(t(d.ui.phChip, L)) : '') +
      '</article>';
    }).join('');
    var line2 = p(d.proof.l2, L);
    var acc = p(d.proof.accent, L);
    if (acc && line2.indexOf(acc) > -1) {
      line2 = esc(t(d.proof.l2, L)).replace(esc(t(d.proof.accent, L)), '<em>' + acc + '</em>');
    } else { line2 = '<em>' + line2 + '</em>'; }

    return '<section class="proof" id="achievements">' +
      '<div class="top">' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.proof.l1, L) + '</span></span>' +
        '<span class="ln dim"><span>' + line2 + '</span></span></h2>' +
        '<p class="fadeup">' + p(d.proof.lead, L) + '</p>' +
      '</div>' +
      '<div class="stats">' + stats + '</div>' +
      '<div class="ach-grid">' + cards + '</div>' +
    '</section>';
  }

  var PROJ_CELLS = ['g:0,0', 'g:1,0', 'g:0,1', 'g:1,1', 'p:0,0', 'p:1,1'];
  function portfolio(d, L) {
    var total = d.portfolio.items.length;
    var slides = d.portfolio.items.map(function (it, i) {
      var sc = sheetOf(PROJ_CELLS[i % PROJ_CELLS.length]);
      var rows = [
        [t(d.ui.locationLabel, L), t(it.location, L)],
        [t(d.ui.typeLabel, L), t(it.type, L)],
        [t(d.ui.statusLabel, L), t(it.status, L)]
      ].map(function (r) {
        return '<div class="meta-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('');
      return '<article class="slide" data-i="' + i + '">' +
        '<div class="txt">' +
          '<p class="eyebrow"><span>' + p(d.portfolio.eyebrow, L) + '</span> <span class="cnt" dir="ltr">0' + (i + 1) + ' / 0' + total + '</span></p>' +
          '<h3 data-scramble>' + p(it.name, L) + '</h3>' +
          '<hr>' +
          rows +
          '<p class="desc">' + p(it.desc, L) + '</p>' +
          (it.ph ? chip(t(d.ui.phChip, L)) : '') +
          '<button class="more" type="button" data-open="' + i + '">' + p(d.ui.viewDetails, L) + ' ' + ICON.arrow + '</button>' +
        '</div>' +
        '<div class="card"' + sheet(sc.sheet, sc.cell) + ' data-open="' + i + '"></div>' +
      '</article>';
    }).join('');

    return '<section class="gallery" id="portfolio">' +
      '<div class="stick">' +
        '<div class="track">' + slides + '</div>' +
        '<button class="arrow prev" type="button" aria-label="' + p(d.ui.prev, L) + '">' + ICON.prev + '</button>' +
        '<button class="arrow next" type="button" aria-label="' + p(d.ui.next, L) + '">' + ICON.next + '</button>' +
        '<div class="prog"><i></i></div>' +
      '</div>' +
    '</section>';
  }

  function philosophy(d, L) {
    var vals = d.philosophy.values.map(function (v) {
      return '<li><span class="num">' + esc(v.n) + '</span><b>' + p(v.title, L) + '</b><span>' + p(v.body, L) + '</span></li>';
    }).join('');
    return '<section class="philo" id="philosophy">' +
      '<div class="philo-media" data-sheet="gallery" data-cell="0,1"></div>' +
      '<div class="philo-body">' +
        '<p class="eyebrow fadeup">' + p(d.philosophy.eyebrow, L) + '</p>' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.philosophy.statement, L) + '</span></span></h2>' +
        '<p class="fadeup lead">' + p(d.philosophy.body, L) + '</p>' +
        '<ul class="values">' + vals + '</ul>' +
      '</div>' +
    '</section>';
  }

  function band(d, L) {
    var v = (d.band.statValue || '').trim();
    return '<section class="band" id="vision">' +
      '<div class="img"></div><div class="shade"></div><div class="wash"></div>' +
      '<div class="band-inner">' +
        '<p class="eyebrow fadeup">' + p(d.vision.eyebrow, L) + '</p>' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.vision.statement, L) + '</span></span></h2>' +
        '<p class="fadeup body">' + p(d.vision.body, L) + '</p>' +
      '</div>' +
      '<div class="band-stat fadeup">' +
        '<b>' + (v ? esc(v) : '—') + '</b>' +
        '<span>' + p(d.band.statLabel, L) + '</span>' +
        (!v ? chip(t(d.ui.phChip, L)) : '') +
      '</div>' +
    '</section>';
  }

  function media(d, L) {
    var items = d.gallery.items.map(function (it, i) {
      return '<button class="m-item" type="button" data-lb="' + i + '">' +
        '<img src="' + esc(it.src) + '" alt="' + p(it.caption, L) + '" loading="lazy" decoding="async">' +
        '<span class="m-cap">' + p(it.caption, L) + '</span>' +
        (it.ph ? chip(t(d.ui.photoChip, L)) : '') +
      '</button>';
    }).join('');
    return '<section class="media-sec" id="gallery">' +
      '<div class="intro">' +
        '<div><p class="eyebrow fadeup">' + p(d.gallery.eyebrow, L) + '</p>' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.gallery.title, L) + '</span></span></h2></div>' +
        '<p class="fadeup">' + p(d.gallery.lead, L) + '</p>' +
      '</div>' +
      '<div class="m-grid">' + items + '</div>' +
    '</section>';
  }

  function contact(d, L) {
    var chans = d.contact.channels.map(function (c) {
      var icon = ICON[c.key] || ICON.mail;
      var val = esc(t(c.value, L));
      var body = '<span class="ic">' + icon + '</span><span class="ch-body"><span class="ch-label">' + p(c.label, L) + '</span><b>' + val + '</b></span>' + (c.ph ? chip(t(d.ui.phChip, L)) : '');
      return c.href
        ? '<a class="chan" href="' + esc(c.href) + '">' + body + '</a>'
        : '<div class="chan is-ph">' + body + '</div>';
    }).join('');
    var socials = d.contact.social.map(function (s) {
      var icon = ICON[s.key] || '';
      if (!s.href) return '<span class="soc is-ph" title="' + esc(s.label) + '">' + icon + '</span>';
      return '<a class="soc" href="' + esc(s.href) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '">' + icon + '</a>';
    }).join('');

    return '<section class="contact" id="contact">' +
      '<div class="c-left">' +
        '<p class="eyebrow fadeup">' + p(d.contact.eyebrow, L) + '</p>' +
        '<h2 class="rv"><span class="ln"><span>' + p(d.contact.title, L) + '</span></span></h2>' +
        '<p class="fadeup lead">' + p(d.contact.lead, L) + '</p>' +
        '<div class="chans">' + chans + '</div>' +
        '<div class="socials">' + socials + '</div>' +
        '<p class="soc-note">' + p(d.ui.socialNote, L) + '</p>' +
      '</div>' +
      '<form class="c-form fadeup" id="contactForm" novalidate>' +
        '<label><span>' + p(d.ui.formName, L) + '</span><input name="name" type="text" autocomplete="name"></label>' +
        '<label><span>' + p(d.ui.formPhone, L) + '</span><input name="phone" type="tel" autocomplete="tel"></label>' +
        '<label><span>' + p(d.ui.formEmail, L) + '</span><input name="email" type="email" autocomplete="email"></label>' +
        '<label><span>' + p(d.ui.formMessage, L) + '</span><textarea name="message" rows="4"></textarea></label>' +
        '<button class="btn" type="submit">' + p(d.ui.formSend, L) + '</button>' +
        '<p class="form-note" data-thanks="' + p(d.ui.formThanks, L) + '">' + p(d.ui.formNote, L) + '</p>' +
      '</form>' +
    '</section>';
  }

  function footer(d, L) {
    return '<footer class="foot">' +
      '<div class="f-mark">' + esc(d.brand.monogram) + '</div>' +
      '<div class="f-mid"><b>' + p(d.brand.name, L) + '</b><span>' + p(d.tagline, L) + '</span></div>' +
      '<div class="f-end"><span>' + esc(d.brand.role && t(d.brand.role, L)) + '</span><span>© ' + new Date().getFullYear() + '</span></div>' +
    '</footer>';
  }

  function overlays(d, L) {
    var gal = d.gallery.items.map(function (it, i) {
      return '<figure class="lb-item" data-i="' + i + '"><img src="' + esc(it.src) + '" alt="' + p(it.caption, L) + '" loading="lazy"><figcaption>' + p(it.caption, L) + '</figcaption></figure>';
    }).join('');
    var proj = d.portfolio.items.map(function (it) {
      return {
        name: t(it.name, L), location: t(it.location, L), type: t(it.type, L),
        status: t(it.status, L), desc: t(it.desc, L), gallery: it.gallery || []
      };
    });
    var projJson = '<script type="application/json" id="projData">' + JSON.stringify(proj).replace(/</g, '\\u003c') + '<\/script>';
    return projJson +
      '<div class="lb" id="lightbox" aria-hidden="true"><button class="lb-close" type="button" aria-label="' + p(d.ui.close, L) + '">' + ICON.close + '</button>' +
      '<button class="lb-nav prev" type="button" aria-label="' + p(d.ui.prev, L) + '">' + ICON.prev + '</button>' +
      '<div class="lb-stage" id="lbStage">' + gal + '</div>' +
      '<button class="lb-nav next" type="button" aria-label="' + p(d.ui.next, L) + '">' + ICON.next + '</button></div>' +
      '<div class="pm" id="projectModal" aria-hidden="true"><button class="pm-close" type="button" aria-label="' + p(d.ui.close, L) + '">' + ICON.close + '</button><div class="pm-body" id="pmBody"></div></div>';
  }

  function render(d, L) {
    return nav(d, L) + '<main id="main">' + hero(d, L) + story(d, L) + challenges(d, L) + proof(d, L) +
      portfolio(d, L) + philosophy(d, L) + band(d, L) + media(d, L) + contact(d, L) + '</main>' +
      footer(d, L) + overlays(d, L);
  }

  root.SITE_RENDER = { render: render, esc: esc, t: t };
})();
