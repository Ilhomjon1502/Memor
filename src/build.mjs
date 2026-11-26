// Statik sayt generatori. Ishga tushirish:  node src/build.mjs   (natija: dist/)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from './config.mjs';
import { products, ui } from './content.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, '..', 'dist');
const LANGS = ['uz', 'ru', 'zh'];
const css = readFileSync(join(SRC, 'styles.css'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (path) => cfg.siteUrl + path;
// Sayt domen ildizida emas, papkada tursa (masalan /Memor), ichki havolalarga shu qism qo'shiladi
const base = new URL(cfg.siteUrl).pathname.replace(/\/$/, '');
const withBase = (html) => html
  .replace(/((?:href|src)=")\/(?!\/)/g, `$1${base}/`)
  .replace(/srcset="([^"]+)"/g, (_, list) => `srcset="${list.replace(/(^|,\s*)\//g, `$1${base}/`)}"`);
const tgUrl = `https://t.me/${cfg.telegram}`;
const bizId = abs('/#business');
const productPath = (p, lang) => `${ui[lang].paths.catalog}${p[lang].slug}/`;

// Yorug' / qorong'i rejim: boshida qurilma sozlamasiga qaraydi, tugma bosilsa tanlov eslab qolinadi.
// <head> ichida ishlaydi, shuning uchun sahifa noto'g'ri rangda "miltillamaydi".
const themeScript = `(function () {
  var root = document.documentElement, media = matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; } }
  function apply(t) { root.dataset.theme = t; document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#0e0d0b' : '#fffdf8'; }
  function sync() { apply(saved() || (media.matches ? 'dark' : 'light')); }
  sync();
  if (media.addEventListener) media.addEventListener('change', sync);
  addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.theme-toggle')) return;
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(t);
    try { localStorage.setItem('theme', t); } catch (err) {}
  });
})();`;

/* ---------- Kichik bo'laklar ---------- */

const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="50 54 908 1002" aria-hidden="true" focusable="false"><path d="M50 54H264L510 328 774 54H958V1056L764 866 770 344 508 602 246 342V452L50 636Z M320 522 450 660 50 1056V796Z"/></svg>`;
const iconPhone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
const iconTg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.9 4.300 18.600 19.800c-.2 1.1-.9 1.4-1.8.9l-5-3.700-2.400 2.300c-.3.3-.5.5-1 .5l.4-5.100 9.200-8.300c.4-.4-.1-.6-.6-.2L6 13.300l-4.900-1.500c-1.100-.3-1.100-1.100.2-1.600l19.200-7.400c.9-.3 1.700.2 1.400 1.500z"/></svg>';

const iconSun = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.700-1.700"/></svg>';
const iconMoon = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg>';

const buttons = (t) => `<div class="actions">
  <a class="btn btn-gold" href="tel:${cfg.phone}">${iconPhone}<span>${esc(cfg.phoneDisplay)}</span></a>
  <a class="btn btn-line" href="${tgUrl}" target="_blank" rel="noopener">${iconTg}<span>${esc(t.telegram)}</span></a>
</div>`;

const img = (name, alt, { eager = false, sizes = '(max-width: 640px) 100vw, 360px' } = {}) =>
  `<img src="/img/${name}-card.webp" srcset="/img/${name}-card-sm.webp 400w, /img/${name}-card.webp 720w" sizes="${sizes}" width="720" height="720" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;

const cards = (lang, list, level = 'h3', askCard = false) => {
  const t = ui[lang];
  return `<ul class="grid">${list.map((p) => `
  <li class="card">
    <a href="${productPath(p, lang)}">
      <div class="card-img">${img(p.photos[0], p[lang].name)}</div>
      <div class="card-body">
        <${level}>${esc(p[lang].name)}</${level}>
        <p>${esc(p[lang].short)}</p>
        <span class="card-more">${esc(t.more)} <span aria-hidden="true">→</span></span>
      </div>
    </a>
  </li>`).join('')}${askCard ? `
  <li class="card card-more-box">
    <a href="${t.paths.contacts}">
      ${mark()}
      <${level}>${esc(t.ask.title)}</${level}>
      <p>${esc(t.ask.text)}</p>
      <span class="card-more">${esc(t.nav.contacts)} <span aria-hidden="true">→</span></span>
    </a>
  </li>` : ''}</ul>`;
};

const faqList = (items) => `<div class="faq">${items.map(([q, a]) => `
  <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

const contactList = (t) => `<dl class="contacts">
  <div><dt>${esc(t.phoneLabel)}</dt><dd><a href="tel:${cfg.phone}">${esc(cfg.phoneDisplay)}</a></dd></div>
  <div><dt>Telegram</dt><dd><a href="${tgUrl}" target="_blank" rel="noopener">@${esc(cfg.telegram)}</a></dd></div>
  <div><dt>${esc(t.hoursLabel)}</dt><dd>${cfg.opens} – ${cfg.closes}</dd></div>
  <div><dt>${esc(t.areaLabel)}</dt><dd>${esc(t.area)}</dd></div>
  ${cfg.address ? `<div><dt>${esc(t.addressLabel)}</dt><dd>${esc([cfg.address.street, cfg.address.city, cfg.address.region].filter(Boolean).join(', '))}${cfg.mapUrl ? ` · <a href="${esc(cfg.mapUrl)}" target="_blank" rel="noopener">${esc(t.mapLink)}</a>` : ''}</dd></div>` : ''}
</dl>`;

const ctaBlock = (t) => `<section class="cta"><div class="wrap">
  <h2>${esc(t.cta.title)}</h2><p>${esc(t.cta.text)}</p>${buttons(t)}
</div></section>`;

const pageHead = (h1, lead, crumbs) => `<section class="page-head"><div class="wrap">
  <nav class="crumbs" aria-label="breadcrumb">${crumbs.map(([name, path], i) => (i < crumbs.length - 1 ? `<a href="${path}">${esc(name)}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(name)}</span>`)).join('')}</nav>
  <h1>${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
</div></section>`;

/* ---------- Tuzilgan ma'lumot (Schema.org) ---------- */

const business = (lang) => {
  const t = ui[lang];
  const data = {
    '@type': 'LocalBusiness',
    '@id': bizId,
    name: cfg.name,
    alternateName: cfg.alternateNames,
    description: t.home.lead,
    slogan: t.slogan,
    url: abs('/'),
    telephone: cfg.phone,
    logo: abs('/logo.png'),
    image: [abs(`/og-${lang}.jpg`), abs('/img/opalubka.webp'), abs('/img/tirgak.webp')],
    areaServed: t.regions.map((name) => ({ '@type': 'AdministrativeArea', name })),
    sameAs: [tgUrl, ...cfg.profiles],
    contactPoint: { '@type': 'ContactPoint', telephone: cfg.phone, contactType: 'sales', url: tgUrl },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.tagline,
      itemListElement: products.map((p) => offer(p, lang)),
    },
  };
  if (cfg.workDays) data.openingHoursSpecification = { '@type': 'OpeningHoursSpecification', dayOfWeek: cfg.workDays, opens: cfg.opens, closes: cfg.closes };
  if (cfg.address) data.address = { '@type': 'PostalAddress', streetAddress: cfg.address.street, addressLocality: cfg.address.city, addressRegion: cfg.address.region, addressCountry: 'UZ' };
  if (cfg.mapUrl) data.hasMap = cfg.mapUrl;
  return data;
};

const offer = (p, lang) => ({
  '@type': 'Offer',
  businessFunction: ['http://purl.org/goodrelations/v1#LeaseOut', 'http://purl.org/goodrelations/v1#Sell'],
  url: abs(productPath(p, lang)),
  itemOffered: { '@type': 'Product', name: p[lang].name, description: p[lang].short, image: abs(`/img/${p.photos[0]}.webp`) },
});

const breadcrumbs = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

const faqSchema = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/* ---------- Sahifa qolipi ---------- */

function layout({ lang, alternates, key, title, description, body, schema = [], noindex = false }) {
  const t = ui[lang];
  const path = alternates[lang];
  const navItems = ['catalog', 'faq', 'contacts'];
  const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': [business(lang), ...schema] }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${abs(path)}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${ui[l].htmlLang}" href="${abs(alternates[l])}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${abs(alternates.uz)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs(`/og-${lang}.jpg`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fffdf8">
<script>${themeScript}</script>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap">
<style>${css}</style>
<script type="application/ld+json">${graph}</script>
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="header">
  <div class="wrap header-row">
    <a class="brand" href="${t.paths.home}">${mark()}<span><b>ME’MOR</b><small>IJARA</small></span></a>
    <nav class="nav" aria-label="menu">${navItems.map((k) => `<a href="${t.paths[k]}"${k === key ? ' aria-current="page"' : ''}>${esc(t.nav[k])}</a>`).join('')}</nav>
    <div class="lang">${LANGS.map((l) => `<a href="${alternates[l]}" lang="${ui[l].htmlLang}" hreflang="${ui[l].htmlLang}" title="${ui[l].langName}"${l === lang ? ' aria-current="true"' : ''}>${ui[l].langShort}</a>`).join('')}</div>
    <button class="theme-toggle" type="button" aria-label="${esc(t.themeLabel)}" title="${esc(t.themeLabel)}">${iconSun}${iconMoon}</button>
    <a class="header-phone" href="tel:${cfg.phone}">${iconPhone}<span>${esc(cfg.phoneDisplay)}</span></a>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="footer">
  <div class="wrap footer-grid">
    <div>
      <a class="brand" href="${t.paths.home}">${mark()}<span><b>ME’MOR</b><small>IJARA</small></span></a>
      <p class="slogan">${esc(t.slogan)}</p>
    </div>
    <nav aria-label="${esc(t.nav.catalog)}"><h2>${esc(t.nav.catalog)}</h2><ul>${products.map((p) => `<li><a href="${productPath(p, lang)}">${esc(p[lang].name)}</a></li>`).join('')}</ul></nav>
    <div><h2>${esc(t.nav.contacts)}</h2>${contactList(t)}</div>
  </div>
  <div class="wrap copy">© ${new Date().getFullYear()} ${esc(cfg.name)}</div>
</footer>
<div class="bar">
  <a class="btn btn-gold" href="tel:${cfg.phone}">${iconPhone}<span>${esc(t.call)}</span></a>
  <a class="btn btn-line" href="${tgUrl}" target="_blank" rel="noopener">${iconTg}<span>Telegram</span></a>
</div>
</body>
</html>
`;
}

/* ---------- Sahifalar ---------- */

const pages = [];
const alt = (fn) => Object.fromEntries(LANGS.map((l) => [l, fn(l)]));

for (const lang of LANGS) {
  const t = ui[lang];
  const h = t.home;
  const home = [t.nav.home, t.paths.home];
  const catalog = [t.nav.catalog, t.paths.catalog];

  pages.push({
    lang, key: 'home', alternates: alt((l) => ui[l].paths.home), title: h.title, description: h.description,
    schema: [{ '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: cfg.name, inLanguage: LANGS.map((l) => ui[l].htmlLang), publisher: { '@id': bizId } }],
    body: `<section class="hero"><div class="wrap hero-grid">
  <div>
    <p class="eyebrow">${esc(h.eyebrow)}</p>
    <h1>${esc(h.h1)}</h1>
    <p class="lead">${esc(h.lead)}</p>
    ${buttons(t)}
    <p class="slogan">${esc(t.slogan)}</p>
  </div>
  <div class="collage">
    ${img('opalubka', products[1][lang].name, { eager: true, sizes: '(max-width: 900px) 60vw, 340px' })}
    ${img('badya', products[4][lang].name, { eager: true, sizes: '(max-width: 900px) 40vw, 230px' })}
    ${img('tirgak', products[3][lang].name, { eager: true, sizes: '(max-width: 900px) 40vw, 230px' })}
  </div>
</div></section>
<section class="facts"><ul class="wrap">${h.facts.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ul></section>
<section class="section"><div class="wrap">
  <h2>${esc(h.catalogTitle)}</h2><p class="sub">${esc(h.catalogLead)}</p>
  ${cards(lang, products, 'h3', true)}
</div></section>
<section class="section section-alt"><div class="wrap">
  <h2>${esc(h.stepsTitle)}</h2>
  <ol class="steps">${h.steps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol>
  <aside class="note"><h3>${esc(h.discountTitle)}</h3><p>${esc(h.discountText)}</p></aside>
</div></section>
<section class="section"><div class="wrap narrow">
  <h2>${esc(t.faqTitle)}</h2>
  ${faqList(t.faq.slice(0, 5))}
  <p><a class="text-link" href="${t.paths.faq}">${esc(t.allFaq)} <span aria-hidden="true">→</span></a></p>
</div></section>
${ctaBlock(t)}`,
  });

  const catCrumbs = [home, catalog];
  pages.push({
    lang, key: 'catalog', alternates: alt((l) => ui[l].paths.catalog), title: t.catalog.title, description: t.catalog.description,
    schema: [breadcrumbs(catCrumbs)],
    body: `${pageHead(t.catalog.h1, t.catalog.lead, catCrumbs)}
<section class="section"><div class="wrap">${cards(lang, products, 'h2', true)}</div></section>
${ctaBlock(t)}`,
  });

  for (const p of products) {
    const c = p[lang];
    const crumbs = [home, catalog, [c.name, productPath(p, lang)]];
    const faq = [[t.priceQ(c.name), t.priceA(cfg.phoneDisplay)], [t.deliverQ(c.name), t.deliverA]];
    pages.push({
      lang, key: 'catalog', alternates: alt((l) => productPath(p, l)), title: `${c.title} | ${cfg.name}`, description: c.description,
      schema: [
        breadcrumbs(crumbs),
        { '@type': 'Service', name: c.h1, serviceType: c.name, description: c.description, url: abs(productPath(p, lang)), provider: { '@id': bizId }, areaServed: t.regions, offers: offer(p, lang) },
        faqSchema(faq),
      ],
      body: `${pageHead(c.h1, c.short, crumbs)}
<section class="section"><div class="wrap product">
  <div class="gallery">${p.photos.map((name, i) => `<img src="/img/${name}.webp" alt="${esc(c.name)} — ${esc(cfg.name)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}</div>
  <div class="product-text">
    ${c.text.map((x) => `<p>${esc(x)}</p>`).join('')}
    ${buttons(t)}
    <h2>${esc(t.usesTitle)}</h2><ul class="ticks">${c.uses.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h2>${esc(t.orderTitle)}</h2><ul class="ticks">${t.order.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h2>${esc(t.faqTitle)}</h2>${faqList(faq)}
  </div>
</div></section>
<section class="section section-alt"><div class="wrap">
  <h2>${esc(t.otherTitle)}</h2>${cards(lang, products.filter((x) => x !== p).slice(0, 3))}
</div></section>
${ctaBlock(t)}`,
    });
  }

  const faqCrumbs = [home, [t.nav.faq, t.paths.faq]];
  pages.push({
    lang, key: 'faq', alternates: alt((l) => ui[l].paths.faq), title: t.faqPage.title, description: t.faqPage.description,
    schema: [breadcrumbs(faqCrumbs), faqSchema(t.faq)],
    body: `${pageHead(t.faqPage.h1, '', faqCrumbs)}
<section class="section"><div class="wrap narrow">${faqList(t.faq)}</div></section>
${ctaBlock(t)}`,
  });

  const conCrumbs = [home, [t.nav.contacts, t.paths.contacts]];
  pages.push({
    lang, key: 'contacts', alternates: alt((l) => ui[l].paths.contacts), title: t.contactsPage.title, description: t.contactsPage.description,
    schema: [breadcrumbs(conCrumbs)],
    body: `${pageHead(t.contactsPage.h1, t.contactsPage.lead, conCrumbs)}
<section class="section"><div class="wrap narrow">${contactList(t)}${buttons(t)}</div></section>`,
  });
}

/* ---------- Yozish ---------- */

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(SRC, 'static'), OUT, { recursive: true });

const write = (path, data) => {
  const file = join(OUT, path.endsWith('/') ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, file.endsWith('.html') ? withBase(data) : data);
};

for (const page of pages) write(page.alternates[page.lang], layout(page));

write('/404.html', layout({
  lang: 'uz', key: '', noindex: true, alternates: alt((l) => ui[l].paths.home),
  title: `404 — ${cfg.name}`, description: ui.uz.notFound.text,
  body: `<section class="page-head"><div class="wrap">
  <h1>404</h1>
  ${LANGS.map((l) => `<p class="lead" lang="${ui[l].htmlLang}">${esc(ui[l].notFound.title)} — ${esc(ui[l].notFound.text)} <a href="${ui[l].paths.home}">${esc(ui[l].nav.home)}</a></p>`).join('')}
</div></section>`,
}));

write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((p) => `  <url>
    <loc>${abs(p.alternates[p.lang])}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${ui[l].htmlLang}" href="${abs(p.alternates[l])}"/>`).join('\n')}
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>`).join('\n')}
</urlset>
`);

// Qidiruv tizimlari va AI yordamchilarning botlariga ruxsat
const bots = ['Googlebot', 'Google-Extended', 'Bingbot', 'YandexBot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'Baiduspider'];
write('/robots.txt', `${['*', ...bots].map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}
Sitemap: ${abs('/sitemap.xml')}
`);

const llms = (lang) => {
  const t = ui[lang];
  return `## ${t.langName}

${t.home.lead}

- ${t.phoneLabel}: ${cfg.phoneDisplay}
- Telegram: ${tgUrl}
- ${t.hoursLabel}: ${cfg.opens}–${cfg.closes}
- ${t.areaLabel}: ${t.area}

### ${t.nav.catalog}

${products.map((p) => `- [${p[lang].name}](${abs(productPath(p, lang))}): ${p[lang].short}`).join('\n')}

### ${t.faqTitle}

${t.faq.map(([q, a]) => `**${q}**\n${a}`).join('\n\n')}
`;
};
write('/llms.txt', `# ${cfg.name} (Memor)

> ${LANGS.map((l) => ui[l].tagline).join(' / ')}. ${ui.uz.area}.

${LANGS.map(llms).join('\n')}`);

console.log(`${pages.length} ta sahifa + 404 yaratildi: dist/ (${readdirSync(OUT).length} ta element)`);
if (cfg.siteUrl.includes('example.com')) console.warn('DIQQAT: src/config.mjs ichida siteUrl hali haqiqiy domenga almashtirilmagan.');
