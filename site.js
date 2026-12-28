/* =========================================================
   AHMED EL SAOUDY — renderer + interactions
   render(data, lang) returns the whole page markup as a string.
   It runs in the browser (from data.js) and in node (build.js)
   so the static index.html is generated from the same code.
   ========================================================= */
(function (W) {
  "use strict";

  var D = null;
  var LANG = "ar";

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(v, lang) {
    if (v == null) return "";
    if (typeof v === "object" && (v.ar !== undefined || v.en !== undefined)) {
      var x = v[lang];
      if (x === undefined || x === null || x === "") x = v.ar || v.en || "";
      return x;
    }
    return v;
  }
  function p(v, lang) { return esc(t(v, lang)); }
  function chip(label) { return label ? '<span class="chip">' + esc(label) + "</span>" : ""; }

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="M20 16.5 33 24l-13 7.5z" fill="currentColor" stroke="none"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.6-5.9c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2s.9 2.3 1 2.5c.1.2 1.7 2.7 4.2 3.7 2 .8 2.4.7 2.9.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.2-.2-.4-.3Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5.5c0-.8.6-1.5 1.4-1.5h1.8c.6 0 1.2.4 1.4 1l.7 2.6c.1.5 0 1-.4 1.3L7.4 10a12.5 12.5 0 0 0 6.6 6.6l1.1-1.5c.3-.4.8-.5 1.3-.4l2.6.7c.6.2 1 .8 1 1.4v1.8c0 .8-.7 1.4-1.5 1.4A16.5 16.5 0 0 1 4 5.5Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.6 6.4 8.4 6 8.4-6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.2c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.2H8v2.9h2.5v7h3Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.9 8.6H4.2V20h2.7V8.6ZM5.5 4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM20 13.6c0-2.9-1.6-4.3-3.7-4.3-1.7 0-2.5.9-2.9 1.6V8.6H10.7V20h2.7v-6.1c0-1.4.6-2.2 1.8-2.2 1.1 0 1.6.8 1.6 2.2V20H20v-6.4Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.6 3h-2.5v11.2a2.3 2.3 0 1 1-2.3-2.3c.2 0 .4 0 .6.1V9.4a5 5 0 1 0 4.2 4.9V8.5a5.6 5.6 0 0 0 3.3 1.1V7.1a3.2 3.2 0 0 1-3.3-3.2V3Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.2 8.2a2.6 2.6 0 0 0-1.8-1.8C17.8 6 12 6 12 6s-5.8 0-7.4.4A2.6 2.6 0 0 0 2.8 8.2 27 27 0 0 0 2.4 12c0 1.3.1 2.6.4 3.8a2.6 2.6 0 0 0 1.8 1.8C6.2 18 12 18 12 18s5.8 0 7.4-.4a2.6 2.6 0 0 0 1.8-1.8c.3-1.2.4-2.5.4-3.8 0-1.3-.1-2.6-.4-3.8ZM10 15V9l5.2 3L10 15Z"/></svg>'
  };
  function icon(k) { return ICON[k] || ICON.arrow; }

  /* ---------- render ---------- */
  function render(data, lang) {
    D = data;
    LANG = lang === "en" ? "en" : "ar";
    var L = LANG;
    var ui = data.ui;

    var navLinks = data.nav.map(function (n) {
      return '<a href="#' + esc(n.id) + '">' + p(n.label, L) + "</a>";
    }).join("");

    var menuLinks = data.nav.map(function (n, i) {
      var num = ("0" + (i + 2)).slice(-2);
      return '<a class="m-link" href="#' + esc(n.id) + '" style="transition-delay:' + (60 + i * 45) + 'ms"><span>' + num + "</span>" + p(n.label, L) + "</a>";
    }).join("");

    var brandOther = t(data.brand.nameAlt, L === "ar" ? "en" : "ar");

    /* ---------- hero ---------- */
    var hero = '' +
      '<section class="hero" id="top">' +
        '<div class="hero-bg"><img src="' + esc(data.hero.bg) + '" alt="" fetchpriority="high" decoding="async"></div>' +
        '<div class="hero-inner"><div class="hero-grid">' +
          '<div class="hero-copy">' +
            '<div class="eyebrow hero-eyebrow">' + p(data.hero.eyebrow, L) + "</div>" +
            "<h1>" + p(data.brand.name, L) + "</h1>" +
            '<div class="name-alt">' + esc(brandOther) + "</div>" +
            '<p class="hero-headline">' + p(data.hero.headline, L) + "</p>" +
            '<p class="hero-sub">' + p(data.hero.sub, L) + "</p>" +
            '<div class="hero-cta">' +
              '<a class="btn btn--gold" href="#story">' + p(data.hero.cta1, L) + icon("arrow") + "</a>" +
              '<a class="btn btn--ghost" href="#achievements">' + p(data.hero.cta2, L) + "</a>" +
            "</div>" +
            '<div class="hero-words">' + data.hero.words.map(function (w) { return "<span>" + p(w, L) + "</span>"; }).join("") + "</div>" +
          "</div>" +
          '<figure class="portrait">' +
            '<img src="' + esc(data.hero.portrait.src) + '" alt="' + p(data.brand.name, L) + '" loading="eager" decoding="async">' +
            (data.hero.portrait.ph ? chip(t(ui.photoChip, L)) : "") +
            '<figcaption class="portrait-cap"><span>' + p(data.hero.portraitCaption, L) + "</span><span>" + esc(data.hero.portraitYear) + "</span></figcaption>" +
          "</figure>" +
        "</div></div>" +
        '<div class="scroll-hint"><span>' + p(ui.scroll, L) + "</span><i></i></div>" +
      "</section>";

    /* ---------- story ---------- */
    var storyItems = data.story.items.map(function (it, i) {
      return '<article class="tl-item" data-tl="' + i + '" data-rv>' +
        '<div class="tl-n">' + esc(it.n) + "</div>" +
        "<h3>" + p(it.title, L) + "</h3>" +
        "<p>" + p(it.body, L) + "</p>" +
        (it.ph ? chip(t(ui.phChip, L)) : "") +
        "</article>";
    }).join("");

    var storyMedia = data.story.images.map(function (src, i) {
      return '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async" class="' + (i === 0 ? "is-on" : "") + '">';
    }).join("");

    var story = '<section class="sec sec--ivory" id="story">' +
      '<div class="wrap">' +
        '<div class="sec-head" data-rv><span class="sec-num">02</span>' +
          '<span class="eyebrow">' + p(data.story.eyebrow, L) + "</span>" +
          '<h2 class="h2">' + p(data.story.title, L) + "</h2>" +
          '<p class="lead">' + p(data.story.lead, L) + "</p>" +
        "</div>" +
        '<div class="story-grid">' +
          '<div class="story-media" data-rv>' + storyMedia +
            '<div class="cap">' + p(ui.photoChip, L) + "</div>" +
          "</div>" +
          '<div class="tl"><span class="tl-prog" id="tlProg"></span>' + storyItems + "</div>" +
        "</div>" +
      "</div></section>";

    /* ---------- challenges ---------- */
    var chalPoints = data.challenges.points.map(function (pt) {
      return '<div class="chal-point" data-rv><b>' + esc(pt.n) + "</b><h3>" + p(pt.title, L) + "</h3><p>" + p(pt.body, L) + "</p></div>";
    }).join("");

    var challenges = '<section class="sec chal" id="challenges">' +
      '<div class="chal-bg" data-parallax="0.12"><img src="' + esc(data.challenges.bg) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="wrap chal-inner">' +
        '<span class="eyebrow">03 · ' + p(data.challenges.eyebrow, L) + "</span>" +
        '<h2 data-rv>' + p(data.challenges.title, L) + "</h2>" +
        '<p class="lead" data-rv>' + p(data.challenges.lead, L) + "</p>" +
        '<div class="chal-points">' + chalPoints + "</div>" +
      "</div></section>";

    /* ---------- achievements ---------- */
    var achItems = data.achievements.items.filter(function (a) { return t(a.title, L); }).map(function (a) {
      return '<article class="ach-card" data-rv><span class="n">' + esc(a.n) + "</span>" +
        "<h3>" + p(a.title, L) + "</h3><p>" + p(a.body, L) + "</p>" +
        (a.ph ? chip(t(ui.phChip, L)) : "") + "</article>";
    }).join("");

    var achievements = '<section class="sec sec--ivory" id="achievements">' +
      '<div class="wrap">' +
        '<div class="sec-head" data-rv><span class="sec-num">04</span>' +
          '<span class="eyebrow">' + p(data.achievements.eyebrow, L) + "</span>" +
          '<h2 class="h2">' + p(data.achievements.title, L) + "</h2>" +
          '<p class="lead">' + p(data.achievements.lead, L) + "</p>" +
        "</div>" +
        '<div class="ach-grid">' + achItems + "</div>" +
      "</div></section>";

    /* ---------- portfolio ---------- */
    var pfCards = data.portfolio.items.filter(function (it) { return t(it.name, L); }).map(function (it, i) {
      return '<button class="pf-card" type="button" data-pf="' + i + '" aria-label="' + p(it.name, L) + '">' +
        '<div class="pf-media"><img src="' + esc(it.img) + '" alt="' + p(it.name, L) + '" loading="lazy" decoding="async">' +
          (it.status ? '<span class="pf-status">' + p(it.status, L) + "</span>" : "") +
        "</div>" +
        '<div class="pf-body"><div><h3>' + p(it.name, L) + "</h3>" +
          '<div class="pf-meta">' + p(it.location, L) + " <i>·</i> " + p(it.type, L) + "</div></div>" +
          '<span class="pf-arrow">' + icon("arrow") + "</span>" +
        "</div></button>";
    }).join("");

    var portfolio = '<section class="sec sec--ink" id="portfolio">' +
      '<div class="wrap">' +
        '<div class="sec-head" data-rv><span class="sec-num">05</span>' +
          '<span class="eyebrow">' + p(data.portfolio.eyebrow, L) + "</span>" +
          '<h2 class="h2">' + p(data.portfolio.title, L) + "</h2>" +
          '<p class="lead">' + p(data.portfolio.lead, L) + "</p>" +
        "</div>" +
        '<div class="pf-grid">' + pfCards + "</div>" +
      "</div></section>";

    /* ---------- philosophy ---------- */
    var vals = data.philosophy.values.map(function (v) {
      return "<li data-rv><span class=\"vn\">" + esc(v.n) + "</span><div><h3>" + p(v.title, L) + "</h3><p>" + p(v.body, L) + "</p></div></li>";
    }).join("");

    var philosophy = '<section class="sec sec--char" id="philosophy">' +
      '<div class="wrap">' +
        '<div class="philo-grid">' +
          '<div class="philo-media" data-rv><img src="' + esc(data.philosophy.img) + '" alt="" loading="lazy" decoding="async"><span class="q">&rdquo;</span></div>' +
          "<div>" +
            '<span class="eyebrow">06 · ' + p(data.philosophy.eyebrow, L) + "</span>" +
            '<p class="philo-statement" data-rv>' + p(data.philosophy.statement, L) + "</p>" +
            '<p class="philo-body" data-rv>' + p(data.philosophy.body, L) + "</p>" +
            '<ul class="vals">' + vals + "</ul>" +
          "</div>" +
        "</div>" +
      "</div></section>";

    /* ---------- vision ---------- */
    var pillars = data.vision.pillars.map(function (v) {
      return '<div class="pillar" data-rv><b>' + esc(v.n) + "</b><h3>" + p(v.title, L) + "</h3><p>" + p(v.body, L) + "</p>" +
        (v.ph ? '<div style="margin-top:.8rem">' + chip(t(ui.phChip, L)) + "</div>" : "") + "</div>";
    }).join("");

    var vision = '<section class="sec vision" id="vision">' +
      '<div class="vision-bg" data-parallax="0.1"><img src="' + esc(data.vision.img) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="wrap vision-inner">' +
        '<span class="eyebrow" style="justify-content:center">07 · ' + p(data.vision.eyebrow, L) + "</span>" +
        '<h2 data-rv>' + p(data.vision.statement, L) + "</h2>" +
        '<p class="lead" data-rv>' + p(data.vision.body, L) + "</p>" +
        '<div class="pillars">' + pillars + "</div>" +
      "</div></section>";

    /* ---------- gallery ---------- */
    var galItems = data.gallery.items.filter(function (g) { return g.src; }).map(function (g, i) {
      var inner = g.type === "video"
        ? '<div class="play">' + icon("play") + "</div>"
        : '<img src="' + esc(g.src) + '" alt="' + p(g.caption, L) + '" loading="lazy" decoding="async">';
      return '<button class="gal-item" type="button" data-gal="' + i + '" aria-label="' + p(g.caption, L) + '">' + inner +
        '<span class="cap">' + p(g.caption, L) + "</span></button>";
    }).join("");

    var gallery = '<section class="sec sec--ivory" id="gallery">' +
      '<div class="wrap">' +
        '<div class="sec-head" data-rv><span class="sec-num">08</span>' +
          '<span class="eyebrow">' + p(data.gallery.eyebrow, L) + "</span>" +
          '<h2 class="h2">' + p(data.gallery.title, L) + "</h2>" +
          '<p class="lead">' + p(data.gallery.lead, L) + "</p>" +
        "</div>" +
        '<div class="gal-grid">' + galItems + "</div>" +
      "</div></section>";

    /* ---------- contact ---------- */
    var channels = data.contact.channels.map(function (c) {
      var inner = '<span class="k">' + p(c.label, L) + "</span>" +
        '<span class="v">' + p(c.value, L) + icon(c.key === "email" ? "mail" : c.key === "phone" ? "phone" : "wa") +
        (c.ph ? chip(t(ui.phChip, L)) : "") + "</span>";
      if (c.href && !c.ph) {
        return '<a class="ct-ch" href="' + esc(c.href) + '" target="_blank" rel="noopener">' + inner + "</a>";
      }
      return '<button class="ct-ch" type="button" data-ph="1">' + inner + "</button>";
    }).join("");

    var socials = data.contact.social.filter(function (s) { return s.href && !s.ph; }).map(function (s) {
      return '<a href="' + esc(s.href) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '">' + icon(s.key) + "</a>";
    }).join("");

    var contact = '<section class="sec sec--ink" id="contact">' +
      '<div class="wrap">' +
        '<div class="ct-grid">' +
          "<div>" +
            '<span class="eyebrow">09 · ' + p(data.contact.eyebrow, L) + "</span>" +
            '<h2 class="h2" data-rv>' + p(data.contact.title, L) + "</h2>" +
            '<p class="lead" data-rv>' + p(data.contact.lead, L) + "</p>" +
            '<div class="ct-channels">' + channels + "</div>" +
            (socials
              ? '<div class="socials">' + socials + "</div>"
              : '<p class="social-note">' + p(ui.socialNote, L) + "</p>") +
          "</div>" +
          '<form class="form" id="ctForm" novalidate data-rv>' +
            '<div class="field"><label for="fName">' + p(ui.formName, L) + "</label><input id=\"fName\" name=\"name\" type=\"text\" autocomplete=\"name\" required></div>" +
            '<div class="field"><label for="fPhone">' + p(ui.formPhone, L) + "</label><input id=\"fPhone\" name=\"phone\" type=\"tel\" autocomplete=\"tel\" inputmode=\"tel\"></div>" +
            '<div class="field"><label for="fEmail">' + p(ui.formEmail, L) + "</label><input id=\"fEmail\" name=\"email\" type=\"email\" autocomplete=\"email\"></div>" +
            '<div class="field"><label for="fMsg">' + p(ui.formMessage, L) + "</label><textarea id=\"fMsg\" name=\"message\" rows=\"3\" required></textarea></div>" +
            '<button class="btn btn--gold" type="submit">' + p(ui.formSend, L) + icon("arrow") + "</button>" +
            '<p class="form-note">' + p(ui.formNote, L) + "</p>" +
          "</form>" +
        "</div>" +
        '<footer class="foot"><div class="foot-in">' +
          '<a class="brand" href="#top"><span class="mono">' + esc(data.brand.monogram) + "</span>" +
            '<span class="brand-txt"><b>' + p(data.brand.name, L) + "</b><i>" + esc(brandOther) + "</i></span></a>" +
          '<p class="tag">' + p(data.tagline, L) + "</p>" +
          "<p>&copy; " + new Date().getFullYear() + " " + p(data.brand.name, L) + " — " + p(data.footer.rights, L) + "</p>" +
        "</div>" +
        '<p style="margin-top:1rem;font-size:.72rem;opacity:.55">' + p(data.footer.note, L) + "</p>" +
        "</footer>" +
      "</div></section>";

    /* ---------- overlays ---------- */
    var overlays =
      '<div class="modal" id="pfModal" role="dialog" aria-modal="true" aria-label="' + p(ui.viewDetails, L) + '">' +
        '<div class="modal-box">' +
          '<button class="modal-close" type="button" data-close="1" aria-label="' + p(ui.closeDialog, L) + '">' + icon("close") + '</button>' +
          '<div class="modal-media"><img id="pfImg" src="" alt=""></div>' +
          '<div class="modal-body"><div id="pfBody"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="' + p(ui.galleryLabel, L) + '">' +
        '<div class="lb-stage">' +
          '<button class="lb-close" type="button" data-close="1" aria-label="' + p(ui.closeDialog, L) + '">' + icon("close") + '</button>' +
          '<div id="lbStage"></div>' +
        '</div>' +
        '<div class="lb-bar">' +
          '<span id="lbCap"></span>' +
          '<div class="lb-nav">' +
            '<button type="button" data-lb="prev" aria-label="' + p(ui.prev, L) + '">' + icon("prev") + '</button>' +
            '<button type="button" data-lb="next" aria-label="' + p(ui.next, L) + '">' + icon("next") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="toast" id="toast"><span></span></div>';

    return '<a class="skip" href="#main">' + (L === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content") + "</a>" +
      '<div class="prog"><i id="progBar"></i></div>' +
      '<header class="nav" id="nav">' +
        '<a class="brand" href="#top" aria-label="' + p(data.brand.name, L) + '">' +
          '<span class="mono">' + esc(data.brand.monogram) + "</span>" +
          '<span class="brand-txt"><b>' + p(data.brand.name, L) + "</b><i>" + esc(brandOther) + "</i></span>" +
        "</a>" +
        '<nav class="nav-links" aria-label="' + (L === "ar" ? "التنقل" : "Navigation") + '">' + navLinks + "</nav>" +
        '<div class="nav-tools">' +
          '<button class="lang" id="langBtn" type="button" title="' + p(ui.langTitle, L) + '">' + p(ui.langSwitch, L) + "</button>" +
          '<button class="burger" id="burger" type="button" aria-label="' + p(ui.menu, L) + '" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>' +
        "</div>" +
      "</header>" +
      '<div class="menu" id="menu"><div>' + menuLinks + '</div><p class="m-foot">' + p(ui.menuFooter, L) + "</p></div>" +
      '<main id="main">' + hero + story + challenges + achievements + portfolio + philosophy + vision + gallery + contact + "</main>" +
      overlays;
  }

  /* ---------- browser boot ---------- */
  function boot() {
    var root = document.getElementById("app");
    if (!root || !W.SITE) return;
    D = W.SITE;

    var params = new URLSearchParams(location.search);
    var stored = null;
    try { stored = localStorage.getItem("ahmed-lang"); } catch (e) {}
    LANG = params.get("lang") === "en" ? "en" : params.get("lang") === "ar" ? "ar" : (stored === "en" ? "en" : "ar");

    var observers = [];
    var io = null;

    function clearObservers() {
      observers.forEach(function (o) { try { o.disconnect(); } catch (e) {} });
      observers = [];
    }

    function paint() {
      clearObservers();
      document.documentElement.lang = LANG;
      document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
      document.body.classList.remove("menu-open");
      root.innerHTML = render(D, LANG);
      head(LANG);
      init();
    }

    function head(lang) {
      var seo = D.seo;
      document.title = t(seo.title, lang);
      function meta(sel, val) {
        var el = document.querySelector(sel);
        if (el && val != null) el.setAttribute("content", val);
      }
      meta('meta[name="description"]', t(seo.desc, lang));
      meta('meta[property="og:title"]', t(seo.title, lang));
      meta('meta[property="og:description"]', t(seo.desc, lang));
      meta('meta[property="og:locale"]', lang === "ar" ? "ar_EG" : "en_US");
      meta('meta[name="twitter:title"]', t(seo.title, lang));
      meta('meta[name="twitter:description"]', t(seo.desc, lang));
      var url = seo.url + (lang === "en" ? "?lang=en" : "");
      meta('meta[property="og:url"]', url);
      var canon = document.querySelector('link[rel="canonical"]');
      if (canon) canon.setAttribute("href", url);
      try {
        var u = new URL(location.href);
        if (lang === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
        history.replaceState(null, "", u.pathname + (u.search ? u.search : "") + u.hash);
      } catch (e) {}
      var ld = document.getElementById("ld-person");
      if (ld) {
        try {
          var j = JSON.parse(ld.textContent);
          j.name = t(D.brand.name, lang);
          j.alternateName = t(D.brand.nameAlt, lang === "ar" ? "en" : "ar");
          j.jobTitle = t(seo.jobTitle, lang);
          j.description = t(seo.desc, lang);
          ld.textContent = JSON.stringify(j, null, 2);
        } catch (e) {}
      }
    }

    function init() {
      var nav = document.getElementById("nav");
      var progBar = document.getElementById("progBar");
      var menuBtn = document.getElementById("burger");
      var langBtn = document.getElementById("langBtn");
      var pxEls = [];
      var revealEls = [];

      /* progress + nav state */
      function onScroll() {
        var st = window.scrollY || document.documentElement.scrollTop;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (progBar) progBar.style.width = (h > 0 ? Math.min(100, (st / h) * 100) : 0) + "%";
        if (nav) nav.classList.toggle("is-stuck", st > 40);
        parallax();
        revealCheck();
      }
      function revealCheck() {
        if (!revealEls || !revealEls.length) return;
        var vh = window.innerHeight;
        for (var i = 0; i < revealEls.length; i++) {
          var el = revealEls[i];
          if (el.classList.contains("is-in")) continue;
          var r = el.getBoundingClientRect();
          if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add("is-in");
        }
      }
      var ticking = false;
      function onScrollRaf() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; onScroll(); });
      }
      window.addEventListener("scroll", onScrollRaf, { passive: true });
      onScroll();

      /* mobile menu */
      if (menuBtn) {
        menuBtn.addEventListener("click", function () {
          var open = document.body.classList.toggle("menu-open");
          menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
      }
      var menu = document.getElementById("menu");
      if (menu) menu.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          document.body.classList.remove("menu-open");
          if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        }
      });

      /* language */
      if (langBtn) langBtn.addEventListener("click", function () {
        var next = LANG === "ar" ? "en" : "ar";
        try { localStorage.setItem("ahmed-lang", next); } catch (e) {}
        LANG = next;
        paint();
        window.scrollTo({ top: window.scrollY, behavior: "auto" });
      });

      /* reveal */
      revealEls = [].slice.call(document.querySelectorAll("[data-rv]"));
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
          });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        revealEls.forEach(function (el, i) {
          if (!el.style.transitionDelay) el.style.transitionDelay = Math.min(i % 6, 5) * 70 + "ms";
          io.observe(el);
        });
        observers.push(io);
      } else {
        revealEls.forEach(function (el) { el.classList.add("is-in"); });
      }

      /* story timeline ↔ sticky image */
      var tlItems = [].slice.call(document.querySelectorAll("[data-tl]"));
      var mediaImgs = [].slice.call(document.querySelectorAll(".story-media img"));
      var tlProg = document.getElementById("tlProg");
      var tl = document.querySelector(".tl");
      function setTl(idx) {
        tlItems.forEach(function (el, i) { el.classList.toggle("is-on", i === idx); });
        if (mediaImgs.length) {
          var m = Math.min(mediaImgs.length - 1, Math.floor((idx / Math.max(1, tlItems.length)) * mediaImgs.length));
          mediaImgs.forEach(function (im, i) { im.classList.toggle("is-on", i === m); });
        }
      }
      if (tlItems.length) {
        setTl(0);
        if ("IntersectionObserver" in window) {
          var tio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              if (en.isIntersecting) setTl(tlItems.indexOf(en.target));
            });
          }, { rootMargin: "-45% 0px -45% 0px" });
          tlItems.forEach(function (el) { tio.observe(el); });
          observers.push(tio);
        }
      }
      function tlProgress() {
        if (!tl || !tlProg) return;
        var r = tl.getBoundingClientRect();
        var vh = window.innerHeight;
        var passed = Math.min(Math.max(vh * 0.55 - r.top, 0), r.height);
        tlProg.style.height = passed + "px";
      }

      /* parallax */
      pxEls = [].slice.call(document.querySelectorAll("[data-parallax]"));
      function parallax() {
        if (!pxEls || !pxEls.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        pxEls.forEach(function (el) {
          var host = el.parentElement.getBoundingClientRect();
          if (host.bottom < -200 || host.top > window.innerHeight + 200) return;
          var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
          var mid = host.top + host.height / 2 - window.innerHeight / 2;
          el.style.transform = "translate3d(0," + (-mid * speed).toFixed(1) + "px,0)";
        });
      }
      window.addEventListener("scroll", tlProgress, { passive: true });
      tlProgress();
      revealCheck();
      setTimeout(revealCheck, 400);

      /* active nav link */
      var sections = [].slice.call(document.querySelectorAll("main section[id]"));
      var navA = [].slice.call(document.querySelectorAll(".nav-links a"));
      if ("IntersectionObserver" in window && sections.length) {
        var sio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              navA.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
            }
          });
        }, { rootMargin: "-45% 0px -50% 0px" });
        sections.forEach(function (s) { sio.observe(s); });
        observers.push(sio);
      }

      /* toast */
      var toastEl = document.getElementById("toast");
      var toastT = null;
      function toast(msg) {
        if (!toastEl) return;
        toastEl.querySelector("span").textContent = msg;
        toastEl.classList.add("is-on");
        clearTimeout(toastT);
        toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
      }
      [].slice.call(document.querySelectorAll("[data-ph]")).forEach(function (el) {
        el.addEventListener("click", function () { toast(t(D.ui.phToast, LANG)); });
      });

      /* portfolio modal */
      var modal = document.getElementById("pfModal");
      var pfImg = document.getElementById("pfImg");
      var pfBody = document.getElementById("pfBody");
      function openPf(idx) {
        var it = D.portfolio.items.filter(function (x) { return t(x.name, LANG); })[idx];
        if (!it || !modal) return;
        pfImg.src = it.img;
        pfImg.alt = t(it.name, LANG);
        var gal = (it.gallery || []).filter(Boolean);
        pfBody.innerHTML =
          '<span class="eyebrow">' + esc(t(D.portfolio.eyebrow, LANG)) + "</span>" +
          "<h3>" + p(it.name, LANG) + "</h3>" +
          (it.ph ? chip(t(D.ui.phChip, LANG)) : "") +
          '<p class="muted" style="margin:.9rem 0 0;font-size:.92rem">' + p(it.desc, LANG) + "</p>" +
          '<div class="modal-rows">' +
            '<div class="modal-row"><span>' + p(D.ui.locationLabel, LANG) + "</span><span>" + p(it.location, LANG) + "</span></div>" +
            '<div class="modal-row"><span>' + p(D.ui.typeLabel, LANG) + "</span><span>" + p(it.type, LANG) + "</span></div>" +
            '<div class="modal-row"><span>' + p(D.ui.statusLabel, LANG) + "</span><span>" + p(it.status, LANG) + "</span></div>" +
          "</div>" +
          (gal.length > 1
            ? '<div class="modal-thumbs">' + gal.map(function (g, i) {
                return '<img src="' + esc(g) + '" alt="" data-thumb="' + i + '" class="' + (i === 0 ? "is-on" : "") + '">';
              }).join("") + "</div>"
            : "");
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
        var thumbs = pfBody.querySelectorAll("[data-thumb]");
        [].forEach.call(thumbs, function (th) {
          th.addEventListener("click", function () {
            pfImg.src = gal[+th.getAttribute("data-thumb")];
            [].forEach.call(thumbs, function (x) { x.classList.remove("is-on"); });
            th.classList.add("is-on");
          });
        });
      }
      [].slice.call(document.querySelectorAll("[data-pf]")).forEach(function (btn) {
        btn.addEventListener("click", function () { openPf(+btn.getAttribute("data-pf")); });
      });

      /* gallery lightbox */
      var lb = document.getElementById("lb");
      var lbStage = document.getElementById("lbStage");
      var lbCap = document.getElementById("lbCap");
      var galItems = D.gallery.items.filter(function (g) { return g.src; });
      var lbIdx = 0;
      function drawLb() {
        var g = galItems[lbIdx];
        if (!g) return;
        lbStage.innerHTML = g.type === "video"
          ? '<video src="' + esc(g.src) + '" controls autoplay playsinline></video>'
          : '<img src="' + esc(g.src) + '" alt="' + p(g.caption, LANG) + '">';
        lbCap.textContent = t(g.caption, LANG) + "  ·  " + (lbIdx + 1) + " / " + galItems.length;
      }
      function openLb(i) {
        lbIdx = i;
        drawLb();
        lb.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }
      function closeAll() {
        if (modal) modal.classList.remove("is-open");
        if (lb) lb.classList.remove("is-open");
        if (lbStage) lbStage.innerHTML = "";
        document.body.style.overflow = "";
      }
      [].slice.call(document.querySelectorAll("[data-gal]")).forEach(function (btn) {
        btn.addEventListener("click", function () { openLb(+btn.getAttribute("data-gal")); });
      });
      if (lb) lb.addEventListener("click", function (e) {
        var b = e.target.closest("[data-lb]");
        if (b) {
          lbIdx = (lbIdx + (b.getAttribute("data-lb") === "next" ? 1 : -1) + galItems.length) % galItems.length;
          drawLb();
        }
        if (e.target.closest("[data-close]") || e.target === lb) closeAll();
      });
      if (modal) modal.addEventListener("click", function (e) {
        if (e.target.closest("[data-close]") || e.target === modal) closeAll();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAll();
        if (lb && lb.classList.contains("is-open")) {
          if (e.key === "ArrowRight") { lbIdx = (lbIdx + 1) % galItems.length; drawLb(); }
          if (e.key === "ArrowLeft") { lbIdx = (lbIdx - 1 + galItems.length) % galItems.length; drawLb(); }
        }
      });

      /* contact form */
      var form = document.getElementById("ctForm");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var f = new FormData(form);
        var name = (f.get("name") || "").toString().trim();
        var msg = (f.get("message") || "").toString().trim();
        if (!name || !msg) {
          var first = !name ? form.querySelector("#fName") : form.querySelector("#fMsg");
          if (first) first.focus();
          return;
        }
        var wa = (D.contact.channels || []).filter(function (c) { return c.key === "whatsapp"; })[0];
        var body = name + " · " + (f.get("phone") || "") + "\n" + msg;
        if (wa && wa.href && !wa.ph) {
          var sep = wa.href.indexOf("?") > -1 ? "&" : "?";
          window.open(wa.href + sep + "text=" + encodeURIComponent(body), "_blank", "noopener");
        } else {
          toast(t(D.ui.formThanks, LANG));
        }
        form.reset();
      });
    }

    paint();
  }

  W.SITE_RENDER = { render: render, t: t };

  if (typeof document !== "undefined" && document.getElementById) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(typeof window !== "undefined" ? window : this);
