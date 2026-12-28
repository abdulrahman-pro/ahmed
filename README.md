# أحمد السعودي — Ahmed El Saoudy

Personal brand site, Arabic-first (RTL) with a full English switch. Static, one page, nine sections.

- **Live:** https://abdulrahman-pro.github.io/ahmed/
- **English:** https://abdulrahman-pro.github.io/ahmed/?lang=en
- **Dashboard:** https://abdulrahman-pro.github.io/ahmed/admin.html (PIN `2026`, noindex, not linked)

## Files

```
index.html     the page (static Arabic markup, regenerated from data.js + site.js)
site.css       all styles, logical properties so RTL/LTR flip cleanly
site.js        renderer + interactions; also used by build.js
data.js        every string, image path and contact detail — the dashboard exports this
index.tpl.html head, meta, OG, hreflang, JSON-LD
build.js       node build.js → regenerates index.html from data.js
admin.html     dashboard shell
admin.js       dashboard logic (schema-driven)
admin.css      dashboard styles
img/           photography (webp) + og.jpg
robots.txt, sitemap.xml
```

## Editing content

1. Open `admin.html`, unlock with the PIN.
2. Edit any section — Arabic and English side by side.
3. **Save** (keeps it in this browser), then **تنزيل data.js**.
4. In the repo: open `data.js` → pencil → paste the exported file → commit.

The page re-renders from `data.js` on load, so a new `data.js` is enough; run `node build.js` when you want the static HTML (what crawlers and no-JS visitors see) to match too.

## Placeholders

Nothing about Ahmed's real career was invented. Every unverified field is marked `ph: true`, shows a small chip on the page, and is listed in the dashboard's **النشر** tab. Contact channels with `ph: true` show a chip and do not link anywhere until a real value and href are filled in.

## Photography

All images are placeholders under the [Pexels licence](https://www.pexels.com/license/) (free for commercial use, no attribution required). Replace them with Ahmed's own portrait, project photography and event shots; keep the same file names or point `data.js` at new paths.
