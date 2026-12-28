const fs = require('fs');
const vm = require('vm');
const path = require('path');
const dir = __dirname;

const ctx = { window: {}, console, Date };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
vm.runInContext(fs.readFileSync(path.join(dir, 'render.js'), 'utf8'), ctx, { filename: 'render.js' });
const data = ctx.window.SITE;
const R = ctx.window.SITE_RENDER;

const tpl = fs.readFileSync(path.join(dir, 'index.tpl.html'), 'utf8');
const V = (() => {
  const crypto = require('crypto');
  const h = crypto.createHash('sha1');
  ['site.css', 'app.js', 'index.html'].forEach(f => {
    try { h.update(fs.readFileSync(path.join(dir, f))); } catch (e) {}
  });
  return h.digest('hex').slice(0, 8);
})();
const BASE = 'https://abdulrahman-pro.github.io/ahmed/';

function page(lang) {
  const other = lang === 'ar' ? 'en' : 'ar';
  const canon = lang === 'ar' ? BASE : BASE + 'en.html';
  const title = data.seo.title[lang];
  const desc = data.seo.desc[lang];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: data.brand.name[lang],
    alternateName: data.brand.name[other],
    jobTitle: data.seo.jobTitle[lang],
    url: canon,
    image: BASE + 'img/og.jpg',
    description: desc,
    knowsLanguage: ['ar', 'en']
  };
  const html = R.render(data, lang);
  return tpl
    .replace(/{{LANG}}/g, lang)
    .replace(/{{DIR}}/g, lang === 'ar' ? 'rtl' : 'ltr')
    .replace(/{{TITLE}}/g, title)
    .replace(/{{DESC}}/g, desc)
    .replace(/{{CANON}}/g, canon)
    .replace(/{{OGLOC}}/g, lang === 'ar' ? 'ar_EG' : 'en_US')
    .replace(/{{OGLOC2}}/g, lang === 'ar' ? 'en_US' : 'ar_EG')
    .replace(/{{JSONLD}}/g, JSON.stringify(ld, null, 2))
    .replace(/{{V}}/g, V)
    .replace('{{CONTENT}}', html);
}

fs.writeFileSync(path.join(dir, 'index.html'), page('ar'));
fs.writeFileSync(path.join(dir, 'en.html'), page('en'));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${BASE}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${BASE}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE}en.html"/>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${BASE}en.html</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${BASE}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${BASE}en.html"/>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>
`;
fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemap);

console.log('built index.html + en.html | ar sections:', (fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/<section/g) || []).length);
