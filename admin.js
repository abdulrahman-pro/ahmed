/* =========================================================
   AHMED EL SAOUDY — dashboard
   Edits window.SITE, saves to this browser, exports data.js.
   Static hosting has no server, so "publishing" = replacing
   data.js in the repo with the exported file.
   ========================================================= */
(function () {
  "use strict";
  var ORIGINAL = JSON.parse(JSON.stringify(window.SITE));
  var DATA = load();
  var dirty = false;

  function load() {
    try {
      var raw = localStorage.getItem("ahmed-site-data");
      if (raw) {
        var saved = JSON.parse(raw);
        return deepMerge(JSON.parse(JSON.stringify(ORIGINAL)), saved);
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(ORIGINAL));
  }
  function deepMerge(base, over) {
    if (Array.isArray(over)) return over;
    if (over && typeof over === "object") {
      Object.keys(over).forEach(function (k) {
        if (over[k] && typeof over[k] === "object" && !Array.isArray(over[k])) {
          base[k] = deepMerge(base[k] && typeof base[k] === "object" ? base[k] : {}, over[k]);
        } else {
          base[k] = over[k];
        }
      });
      return base;
    }
    return over;
  }
  function get(path) {
    return path.split(".").reduce(function (o, k) {
      return o == null ? undefined : o[k];
    }, DATA);
  }
  function set(path, val) {
    var parts = path.split(".");
    var last = parts.pop();
    var o = parts.reduce(function (acc, k) {
      if (acc[k] == null) acc[k] = {};
      return acc[k];
    }, DATA);
    o[last] = val;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- schema ---------------- */
  var F = {
    bi: function (k, label) { return { k: k, t: "bi", label: label }; },
    bia: function (k, label) { return { k: k, t: "bia", label: label }; },
    txt: function (k, label) { return { k: k, t: "txt", label: label }; },
    img: function (k, label) { return { k: k, t: "img", label: label }; },
    bool: function (k, label) { return { k: k, t: "bool", label: label }; },
    list: function (k, label, fields, blank, titleKey) { return { k: k, t: "list", label: label, fields: fields, blank: blank, titleKey: titleKey }; }
  };

  var TABS = [
    {
      id: "brand", title: "الهوية", hint: "الاسم، المونوجرام، والسلوغان الظاهر في الموقع والفوتر.",
      groups: [
        { title: "الاسم", fields: [F.bi("brand.name", "الاسم كما يظهر في العنوان"), F.bi("brand.nameAlt", "الاسم باللغة التانية (سطر صغير)"), F.txt("brand.monogram", "المونوجرام (حرفين)"), F.bi("brand.role", "التخصص")] },
        { title: "السلوغان", fields: [F.bi("tagline", "السلوغان")] },
        { title: "نصوص الواجهة", fields: [F.bi("ui.menuFooter", "نص أسفل قائمة الموبايل"), F.bi("ui.phChip", "نص شارة «مؤقت»"), F.bi("ui.photoChip", "نص شارة الصورة المؤقتة"), F.bi("ui.phToast", "رسالة عند الضغط على بيان مؤقت")] }
      ]
    },
    {
      id: "hero", title: "الهيرو", hint: "أول شاشة: العنوان، الجملة الرئيسية، الزرارين، والصورة الشخصية.",
      groups: [
        { title: "النصوص", fields: [F.bi("hero.eyebrow", "السطر الصغير فوق الاسم"), F.bia("hero.headline", "الجملة الرئيسية"), F.bia("hero.sub", "السطر التوضيحي"), F.bi("hero.cta1", "الزرار الأول"), F.bi("hero.cta2", "الزرار التاني")] },
        { title: "نصوص الهيرو المثبت", fields: [F.bi("hero.copyA.l1", "السطر الأول (فاتح)"), F.bi("hero.copyA.l2", "السطر الثاني (غامق)"), F.bi("hero.copyB.l1", "السطر الأول في النهاية"), F.bi("hero.copyB.l2", "السطر الثاني في النهاية"), F.bia("hero.copyB.p", "النص بعد الفيلم")] },
        { title: "كلمات الهيرو", fields: [F.list("hero.words", "الكلمات (٣)", [F.bi("", "الكلمة")], { ar: "", en: "" }, "")] },
        { title: "الصور", fields: [F.img("hero.bg", "صورة الخلفية"), F.img("hero.portrait.src", "الصورة الشخصية"), F.bool("hero.portrait.ph", "الصورة الشخصية مؤقتة (تظهر الشارة)"), F.bi("hero.portraitCaption", "تعليق تحت الصورة"), F.txt("hero.portraitYear", "السنة تحت الصورة")] }
      ]
    },
    {
      id: "story", title: "حكايتي", hint: "التايم لاين بست مراحل + صور العمود الجانبي.",
      groups: [
        { title: "المقدمة", fields: [F.bi("story.eyebrow", "العنوان الصغير"), F.bia("story.title", "العنوان"), F.bia("story.lead", "المقدمة")] },
        { title: "الصور", fields: [F.img("story.images.0", "صورة ١"), F.img("story.images.1", "صورة ٢"), F.img("story.images.2", "صورة ٣")] },
        { title: "المراحل", fields: [F.list("story.items", "ست مراحل", [F.txt("n", "الرقم"), F.bi("title", "العنوان"), F.bia("body", "النص"), F.bool("ph", "نص مؤقت")], { n: "07", title: { ar: "", en: "" }, body: { ar: "", en: "" }, ph: true }, "title")] }
      ]
    },
    {
      id: "challenges", title: "التحديات", hint: "السكشن الغامق بالصورة الكاملة والثلاث نقاط.",
      groups: [
        { title: "المحتوى", fields: [F.bi("challenges.eyebrow", "العنوان الصغير"), F.bia("challenges.title", "الجملة الكبيرة"), F.bia("challenges.lead", "النص التوضيحي"), F.img("challenges.bg", "صورة الخلفية")] },
        { title: "النقاط", fields: [F.list("challenges.points", "النقاط", [F.txt("n", "الرقم"), F.bi("title", "العنوان"), F.bia("body", "النص")], { n: "04", title: { ar: "", en: "" }, body: { ar: "", en: "" } }, "title")] }
      ]
    },
    {
      id: "achievements", title: "الإنجازات", hint: "الكروت الفاضية بتختفي تلقائيًا. علّم «مؤقت» على أي كارت لسه محتاج بيانات موثّقة.",
      groups: [
        { title: "المقدمة", fields: [F.bi("achievements.eyebrow", "العنوان الصغير"), F.bia("achievements.title", "العنوان"), F.bia("achievements.lead", "المقدمة")] },
        { title: "الكروت", fields: [F.list("achievements.items", "الإنجازات", [F.txt("n", "الرقم"), F.bi("title", "العنوان"), F.bia("body", "النص"), F.bool("ph", "مؤقت")], { n: "07", title: { ar: "", en: "" }, body: { ar: "", en: "" }, ph: true }, "title")] }
      ]
    },
    {
      id: "portfolio", title: "المشاريع", hint: "إضافة وتعديل وحذف المشاريع — الاسم والمكان والنوع والحالة والصور.",
      groups: [
        { title: "المقدمة", fields: [F.bi("portfolio.eyebrow", "العنوان الصغير"), F.bia("portfolio.title", "العنوان"), F.bia("portfolio.lead", "المقدمة")] },
        {
          title: "المشاريع", fields: [F.list("portfolio.items", "المشاريع", [
            F.bi("name", "اسم المشروع"), F.bi("location", "المكان"), F.bi("type", "النوع"), F.bi("status", "الحالة"),
            F.bia("desc", "الوصف"), F.img("img", "الصورة الرئيسية"), F.txt("gallery", "صور إضافية (مسارات مفصولة بفاصلة)"), F.bool("ph", "بيانات مؤقتة")
          ], { name: { ar: "اسم المشروع", en: "Project name" }, location: { ar: "المكان", en: "Location" }, type: { ar: "سكني", en: "Residential" }, status: { ar: "مكتمل", en: "Completed" }, desc: { ar: "", en: "" }, img: "img/proj-1.webp", gallery: [], ph: true }, "name")]
        }
      ]
    },
    {
      id: "philosophy", title: "فلسفتي", hint: "الجملة الكبيرة والقيم الست.",
      groups: [
        { title: "المحتوى", fields: [F.bi("philosophy.eyebrow", "العنوان الصغير"), F.bia("philosophy.statement", "الجملة الرئيسية"), F.bia("philosophy.body", "النص"), F.img("philosophy.img", "الصورة")] },
        { title: "القيم", fields: [F.list("philosophy.values", "القيم", [F.txt("n", "الرقم"), F.bi("title", "القيمة"), F.bia("body", "الوصف")], { n: "07", title: { ar: "", en: "" }, body: { ar: "", en: "" } }, "title")] }
      ]
    },
    {
      id: "proof", title: "الأرقام", hint: "عنوان الإنجازات + خانات الأرقام. الخانة الفاضية تظهر بشرطة وشارة «مؤقت».",
      groups: [
        { title: "العنوان", fields: [F.bi("proof.eyebrow", "العنوان الصغير"), F.bi("proof.l1", "السطر الأول"), F.bi("proof.l2", "السطر الثاني"), F.bi("proof.accent", "الكلمة الملوّنة في السطر الثاني"), F.bia("proof.lead", "النص التوضيحي")] },
        { title: "الأرقام", fields: [F.list("proof.stats", "أربع خانات", [F.txt("value", "الرقم"), F.bi("label", "الوصف"), F.bool("ph", "مؤقت")], { value: "", label: { ar: "", en: "" }, ph: true }, "label")] }
      ]
    },
    {
      id: "vision", title: "رؤيتي", hint: "شريط الصورة العريض: العنوان، النص، ورقم الخانة.",
      groups: [
        { title: "المحتوى", fields: [F.bi("vision.eyebrow", "العنوان الصغير"), F.bia("vision.statement", "الجملة الرئيسية"), F.bia("vision.body", "النص")] },
        { title: "خانة الرقم", fields: [F.txt("band.statValue", "الرقم (فاضي = مؤقت)"), F.bi("band.statLabel", "الوصف")] }
      ]
    },
    {
      id: "gallery", title: "الصور والفيديو", hint: "الجاليري: صور أو فيديو (mp4). اكتب مسار الملف أو لينك مباشر.",
      groups: [
        { title: "المقدمة", fields: [F.bi("gallery.eyebrow", "العنوان الصغير"), F.bia("gallery.title", "العنوان"), F.bia("gallery.lead", "المقدمة")] },
        { title: "العناصر", fields: [F.list("gallery.items", "عناصر الجاليري", [F.img("src", "الملف"), F.txt("type", "النوع: image أو video"), F.bi("caption", "التعليق"), F.bool("ph", "مؤقت")], { src: "", type: "image", caption: { ar: "", en: "" }, ph: true }, "caption")] }
      ]
    },
    {
      id: "contact", title: "التواصل", hint: "الواتساب والتليفون والإيميل والسوشيال. أي بيان مؤقت بيظهر بشارة وبيتعطّل زراره.",
      groups: [
        { title: "المقدمة", fields: [F.bi("contact.eyebrow", "العنوان الصغير"), F.bia("contact.title", "العنوان"), F.bia("contact.lead", "المقدمة")] },
        {
          title: "بيانات التواصل", fields: [F.list("contact.channels", "القنوات", [
            F.txt("key", "المفتاح (whatsapp / phone / email)"), F.bi("label", "الاسم"), F.bi("value", "القيمة المعروضة"),
            F.txt("href", "اللينك (https://wa.me/20… أو tel:… أو mailto:…)"), F.bool("ph", "بيان مؤقت")
          ], { key: "phone", label: { ar: "تليفون", en: "Phone" }, value: { ar: "", en: "" }, href: "", ph: true }, "label")]
        },
        {
          title: "السوشيال", fields: [F.list("contact.social", "الحسابات", [
            F.txt("key", "المفتاح (facebook / instagram / linkedin / tiktok / youtube)"), F.txt("label", "الاسم"), F.txt("href", "اللينك الكامل"), F.bool("ph", "مؤقت")
          ], { key: "facebook", label: "Facebook", href: "", ph: true }, "label")]
        },
        { title: "نصوص النموذج", fields: [F.bia("ui.formNote", "ملاحظة تحت النموذج"), F.bia("ui.formThanks", "رسالة بعد الإرسال"), F.bia("ui.socialNote", "ملاحظة السوشيال الفاضية")] }
      ]
    },
    {
      id: "seo", title: "SEO", hint: "العنوان والوصف في جوجل واللينكات الاجتماعية، وبيانات الشخص المنظمة.",
      groups: [
        { title: "محركات البحث", fields: [F.bi("seo.title", "عنوان الصفحة"), F.bia("seo.desc", "الوصف"), F.txt("seo.url", "رابط الموقع"), F.bi("seo.jobTitle", "المسمى الوظيفي"), F.txt("seo.ogImage", "صورة المشاركة")] },
        { title: "الفوتر", fields: [F.bia("footer.note", "ملاحظة الصور"), F.bia("footer.rights", "حقوق النشر")] }
      ]
    },
    { id: "publish", title: "النشر", hint: "خطوات رفع التعديلات على الموقع الحقيقي.", groups: [] }
  ];

  /* ---------------- render ---------------- */
  var tabsEl = document.getElementById("tabs");
  var panesEl = document.getElementById("panes");
  var titleEl = document.getElementById("paneTitle");
  var hintEl = document.getElementById("paneHint");
  var saveState = document.getElementById("saveState");
  var current = "brand";

  function buildTabs() {
    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button type="button" data-tab="' + t.id + '" class="' + (t.id === current ? "is-on" : "") + '">' + esc(t.title) + "</button>";
    }).join("");
    tabsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]");
      if (b) show(b.getAttribute("data-tab"));
    });
  }

  function fieldHtml(path, f, val) {
    var label = '<label>' + esc(f.label) + "</label>";
    if (f.t === "bi" || f.t === "bia") {
      var v = val || {};
      var tag = f.t === "bi" ? "input" : "textarea";
      var open = f.t === "bi" ? '<input type="text" ' : "<textarea ";
      var close = f.t === "bi" ? ">" : ">";
      function cell(lang) {
        var val2 = esc(v[lang]);
        var ctl = f.t === "bi"
          ? '<input type="text" data-p="' + path + "." + lang + '" value="' + val2 + '">'
          : '<textarea data-p="' + path + "." + lang + '">' + val2 + "</textarea>";
        return '<div class="cell"><span>' + lang.toUpperCase() + "</span>" + ctl + "</div>";
      }
      return '<div class="f">' + label + '<div class="bi">' + cell("ar") + cell("en") + "</div></div>";
    }
    if (f.t === "txt") {
      var isArr = Array.isArray(val);
      var s = isArr ? val.join(", ") : (val == null ? "" : val);
      return '<div class="f">' + label + '<input type="text" data-p="' + path + '"' + (isArr ? ' data-csv="1"' : "") + ' value="' + esc(s) + '"></div>';
    }
    if (f.t === "img") {
      return '<div class="f">' + label + '<div class="imgfield"><img src="' + esc(val || "") + '" alt="" data-prev="' + path + '"><input type="text" data-p="' + path + '" value="' + esc(val) + '" placeholder="img/name.webp أو لينك مباشر"></div></div>';
    }
    if (f.t === "bool") {
      return '<div class="f"><div class="row-inline"><input type="checkbox" data-p="' + path + '" ' + (val ? "checked" : "") + '><label style="margin:0">' + esc(f.label) + "</label></div></div>";
    }
    return "";
  }

  function listHtml(path, f) {
    var arr = get(path) || [];
    var items = arr.map(function (it, i) {
      var ip = path + "." + i;
      var title = f.titleKey && it[f.titleKey] ? (it[f.titleKey].ar || it[f.titleKey].en || it[f.titleKey]) : "عنصر " + (i + 1);
      var body = f.fields.map(function (ff) {
        var fp = ff.k ? ip + "." + ff.k : ip;
        return fieldHtml(fp, ff, ff.k ? get(fp) : it);
      }).join("");
      return '<div class="item" data-item="' + i + '">' +
        '<div class="item-head"><b>' + esc(String(title || "").slice(0, 60)) + "</b>" +
          '<div class="item-tools">' +
            '<button type="button" data-up="' + i + '" title="لأعلى">↑</button>' +
            '<button type="button" data-down="' + i + '" title="لأسفل">↓</button>' +
            '<button type="button" data-del="' + i + '" title="حذف">✕</button>' +
          "</div></div>" + body + "</div>";
    }).join("");
    return '<div class="group"><h2>' + esc(f.label) + "<small>" + arr.length + " عنصر</small></h2>" +
      '<div class="gbody"><div class="list" data-list="' + path + '">' + items + "</div>" +
      '<div class="additem"><button class="btn" type="button" data-add="' + path + '">+ إضافة عنصر</button></div></div></div>';
  }

  function publishHtml() {
    var ph = countPlaceholders(DATA);
    return '<div class="group"><h2>حالة المحتوى<small>' + ph + " عنصر مؤقت</small></h2>" +
      '<div class="gbody"><p style="margin:0;color:var(--muted);font-size:.86rem">البيانات المؤقتة بتظهر بشارة صغيرة على الموقع. عدّلها من التبويبات، وبعد ما تخلص نزّل <code>data.js</code> وارفعه في الريبو.</p>' +
      '<p class="phcount">' + ph + " عنصر لسه محتاج بيانات حقيقية</p></div></div>" +
      '<div class="group"><h2>النشر على الموقع</h2><div class="gbody"><ol class="steps">' +
      "<li>اضغط <b>حفظ</b> هنا، وبعدها <b>تنزيل data.js</b>.</li>" +
      "<li>افتح ريبو <code>abdulrahman-pro/ahmed</code> على جيت هاب.</li>" +
      "<li>افتح ملف <code>data.js</code> → علامة القلم ✏️ → امسح الكل والصق محتوى الملف اللي نزّلته.</li>" +
      "<li>اضغط <b>Commit changes</b> واستنى دقيقة — التغييرات بتظهر على نفس اللينك.</li>" +
      "</ol></div></div>" +
      '<div class="group"><h2>رمز الدخول</h2><div class="gbody">' +
      fieldHtml("adminPin", { t: "txt", label: "رمز اللوحة (بيتكتب في data.js)" }, DATA.adminPin) +
      '<p style="margin:0;font-size:.76rem;color:var(--muted)">اللوحة مش مربوطة من الموقع وممنوعة من الفهرسة، لكن رمزها بيتخزن في الملف العام — متحطش فيها بيانات حساسة.</p></div></div>' +
      '<div class="group"><h2>إرجاع للبيانات الأصلية</h2><div class="gbody"><button class="btn" type="button" id="btnReset">إرجاع كل التعديلات</button></div></div>';
  }

  function countPlaceholders(o) {
    var n = 0;
    (function walk(v) {
      if (!v || typeof v !== "object") return;
      if (v.ph === true) n++;
      Object.keys(v).forEach(function (k) { if (k !== "ph") walk(v[k]); });
    })(o);
    return n;
  }

  function show(id) {
    current = id;
    [].forEach.call(tabsEl.children, function (b) { b.classList.toggle("is-on", b.getAttribute("data-tab") === id); });
    var tab = TABS.filter(function (t) { return t.id === id; })[0];
    titleEl.textContent = tab.title;
    hintEl.textContent = tab.hint;
    if (id === "publish") {
      panesEl.innerHTML = '<div class="pane is-on" data-pane="publish">' + publishHtml() + "</div>";
      bindPublish();
      return;
    }
    var html = '<div class="pane is-on" data-pane="' + id + '">' + tab.groups.map(function (g) {
      if (g.fields.length === 1 && g.fields[0].t === "list") return listHtml(g.fields[0].k, g.fields[0]);
      var body = g.fields.map(function (f) { return fieldHtml(f.k, f, get(f.k)); }).join("");
      return '<div class="group"><h2>' + esc(g.title) + "</h2><div class=\"gbody\">" + body + "</div></div>";
    }).join("") + "</div>";
    panesEl.innerHTML = html;
  }

  /* ---------------- editing ---------------- */
  panesEl.addEventListener("input", function (e) {
    var el = e.target.closest("[data-p]");
    if (!el) return;
    var path = el.getAttribute("data-p");
    var val;
    if (el.type === "checkbox") val = el.checked;
    else if (el.getAttribute("data-csv") === "1") val = el.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    else val = el.value;
    set(path, val);
    dirty = true;
    saveState.textContent = "تعديلات غير محفوظة";
    if (el.getAttribute("data-prev")) {
      var img = panesEl.querySelector('[data-prev="' + path + '"]');
      if (img) img.src = el.value;
    }
  });
  panesEl.addEventListener("change", function (e) {
    var el = e.target.closest("[data-p]");
    if (el && el.type === "checkbox") {
      set(el.getAttribute("data-p"), el.checked);
      dirty = true;
      saveState.textContent = "تعديلات غير محفوظة";
    }
  });

  panesEl.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) {
      var path = add.getAttribute("data-add");
      var tab = TABS.filter(function (t) { return t.id === current; })[0];
      var f = null;
      tab.groups.forEach(function (g) { g.fields.forEach(function (x) { if (x.k === path) f = x; }); });
      var arr = get(path) || [];
      arr.push(JSON.parse(JSON.stringify(f.blank)));
      set(path, arr);
      dirty = true;
      show(current);
      return;
    }
    var up = e.target.closest("[data-up]"), down = e.target.closest("[data-down]"), del = e.target.closest("[data-del]");
    if (up || down || del) {
      var itemEl = e.target.closest("[data-item]");
      var listEl = itemEl.parentElement;
      var lpath = listEl.getAttribute("data-list");
      var arr = get(lpath).slice();
      var i = +itemEl.getAttribute("data-item");
      if (del) {
        if (!confirm("تحذف العنصر ده؟")) return;
        arr.splice(i, 1);
      } else if (up && i > 0) {
        arr.splice(i - 1, 0, arr.splice(i, 1)[0]);
      } else if (down && i < arr.length - 1) {
        arr.splice(i + 1, 0, arr.splice(i, 1)[0]);
      }
      set(lpath, arr);
      dirty = true;
      show(current);
    }
  });

  function bindPublish() {
    var r = document.getElementById("btnReset");
    if (r) r.addEventListener("click", function () {
      if (!confirm("ترجع كل التعديلات للبيانات الأصلية؟")) return;
      localStorage.removeItem("ahmed-site-data");
      DATA = JSON.parse(JSON.stringify(ORIGINAL));
      dirty = false;
      saveState.textContent = "رجعت للبيانات الأصلية";
      show("publish");
    });
  }

  /* ---------------- actions ---------------- */
  function toast(msg) {
    var el = document.getElementById("toast");
    el.querySelector("span").textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("is-on"); }, 2600);
  }
  function save() {
    try {
      localStorage.setItem("ahmed-site-data", JSON.stringify(DATA));
      dirty = false;
      saveState.textContent = "محفوظ في المتصفح · " + new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
      toast("اتحفظ. نزّل data.js عشان يظهر على الموقع.");
    } catch (e) {
      toast("مقدرتش أحفظ — مساحة المتصفح مليانة.");
    }
  }
  function exportData() {
    var body = JSON.stringify(DATA, null, 2);
    var text = "/* =========================================================\n" +
      "   AHMED EL SAOUDY — personal brand site\n" +
      "   Exported from admin.html on " + new Date().toISOString().slice(0, 16).replace("T", " ") + "\n" +
      "   Replace this file in the repo to publish the changes.\n" +
      "   ========================================================= */\n" +
      "window.SITE = " + body + ";\n";
    var blob = new Blob([text], { type: "text/javascript;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast("اتنزّل data.js — ارفعه في الريبو.");
  }

  document.getElementById("btnSave").addEventListener("click", save);
  document.getElementById("btnExport").addEventListener("click", exportData);
  document.getElementById("btnPreview").addEventListener("click", function () {
    window.open("index.html", "_blank", "noopener");
  });
  document.getElementById("logout").addEventListener("click", function () {
    sessionStorage.removeItem("ahmed-admin-ok");
    location.reload();
  });
  window.addEventListener("beforeunload", function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------------- gate ---------------- */
  var gate = document.getElementById("gate");
  var shell = document.getElementById("shell");
  function open() {
    gate.hidden = true;
    gate.style.display = "none";
    shell.hidden = false;
    buildTabs();
    show("brand");
    saveState.textContent = dirty ? "تعديلات غير محفوظة" : "التعديلات محفوظة في المتصفح";
  }
  document.getElementById("gateForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = document.getElementById("pin").value.trim();
    var pin = String(DATA.adminPin || ORIGINAL.adminPin || "2026");
    if (v === pin) {
      sessionStorage.setItem("ahmed-admin-ok", "1");
      open();
    } else {
      document.getElementById("pinErr").textContent = "الرمز غلط. جرّب تاني.";
    }
  });
  if (sessionStorage.getItem("ahmed-admin-ok") === "1") open();
})();
