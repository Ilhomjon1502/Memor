// Yig'ilgan saytni tekshiradi:  node tools/check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from '../src/config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const files = readdirSync(ROOT, { recursive: true }).map((f) => join(ROOT, f)).filter((f) => f.endsWith('.html'));
const errors = [];
const titles = new Map();
const exists = (path) => existsSync(join(ROOT, path.endsWith('/') ? `${path}index.html` : path));
const base = new URL(cfg.siteUrl).pathname.replace(/\/$/, '');

for (const file of files) {
  const name = relative(ROOT, file).split(sep).join('/');
  const html = readFileSync(file, 'utf8');

  // Ichki havolalar va rasmlar mavjudmi
  const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map((m) => m[1]);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((s) => s.trim().split(' ')[0]));
  for (const m of html.matchAll(new RegExp(`${cfg.siteUrl}(/[^"#?<]*)`, 'g'))) {
    if (!m[1].startsWith('/#')) refs.push(base + m[1]);
  }
  for (const ref of new Set(refs)) {
    if (!ref.startsWith(`${base}/`)) errors.push(`${name}: ${base} qo'shilmagan havola ${ref}`);
    else if (!exists(ref.slice(base.length))) errors.push(`${name}: topilmadi ${ref}`);
  }

  // Tuzilgan ma'lumot to'g'ri JSON bo'lishi kerak
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${name}: JSON-LD xatosi ${e.message}`); }
  }

  if ((html.match(/<h1[\s>]/g) || []).length !== 1) errors.push(`${name}: h1 soni 1 emas`);
  if (/>\s*(undefined|null|\[object Object\])\s*</.test(html)) errors.push(`${name}: bo'sh qiymat chiqib qolgan`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (titles.has(title)) errors.push(`${name}: sarlavha takrorlangan (${titles.get(title)})`);
  titles.set(title, name);
}

for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', 'og-uz.jpg', 'og-ru.jpg', 'og-zh.jpg','logo.png', 'favicon.ico']) {
  if (!exists(`/${f}`)) errors.push(`fayl yo'q: ${f}`);
}

console.log(`${files.length} ta HTML sahifa tekshirildi, xatolar: ${errors.length}`);
errors.forEach((e) => console.log(' - ' + e));
process.exit(errors.length ? 1 : 0);
