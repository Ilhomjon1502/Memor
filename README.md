# Me’mor Ijara — veb-sayt

O‘zbek (`/`), rus (`/ru/`) va xitoy (`/zh/`) tilidagi statik sayt. Tayyor sayt `dist/` papkasida turadi.

Yorug‘ va qorong‘i rejim bor: boshida qurilma sozlamasiga qaraydi, yuqoridagi tugma bilan almashtirilgan tanlov eslab qolinadi.

**Sayt:** https://ilhomjon1502.github.io/Memor/

`main` tarmog‘iga yuklangan har bir o‘zgarishni GitHub o‘zi yig‘ib, saytga chiqaradi (`.github/workflows/deploy.yml`).

## Buyruqlar

| Nima uchun | Buyruq |
|---|---|
| Saytni yig‘ish | `node src/build.mjs` |
| Kompyuterda ko‘rish (http://localhost:4173/Memor/) | `node tools/serve.mjs` |
| Xatolarni tekshirish | `node tools/check.mjs` |
| Rasmlarni qayta ishlash (Python + Pillow) | `python tools/images.py` |

## Qayerda nimani o‘zgartirish kerak

- Telefon, Telegram, ish vaqti, manzil, domen: `src/config.mjs`
- Matnlar, uskunalar, savol-javoblar: `src/content.mjs` (o‘zbek va rus), `src/content.zh.mjs` (xitoy). Ma’lumot o‘zgarsa uchala tilni ham yangilang
- Ranglar va ko‘rinish: `src/styles.css`
- Rasmlar: asl nusxani `rasmlar/` ga qo‘ying, `tools/images.py` ga qator qo‘shing. `rasmlar/` GitHubga yuklanmaydi, tayyor rasmlar `src/static/img/` da turadi

`dist/` ichidagi fayllarni qo‘lda tahrirlamang: yig‘ishda qaytadan yoziladi.

## Hali qilinishi kerak

- [ ] Ish kunlari (`workDays`) va manzilni (`address`, `mapUrl`) kiriting
- [ ] Domen oling (ixtiyoriy, lekin qidiruv uchun foydali): `src/config.mjs` dagi `siteUrl` ni almashtiring, `src/static/CNAME` fayliga domenni yozing, GitHubda Settings → Pages bo‘limida domenni kiriting

`robots.txt` va `llms.txt` faqat domen ildizida o‘qiladi, shuning uchun ular to‘liq ishlashi uchun o‘z domeningiz kerak.

## Internetga chiqqandan keyin (qidiruv va AI tavsiyasi uchun)

1. Google Search Console: saytni tasdiqlang, `sitemap.xml` yuboring.
2. Bing Webmaster Tools: xuddi shunday. Ayrim AI qidiruvlari Bing ma’lumotidan foydalanadi.
3. Yandex Webmaster: sitemap yuboring, hududni ko‘rsating.
4. Google Business Profile, Yandex Maps va 2GIS da profil oching. Nom, telefon va ish vaqti saytdagi bilan bir xil bo‘lsin.
5. Haqiqiy mijozlardan sharh qoldirishni so‘rang. Soxta sharh yozmang.
6. Telegram, Instagram va e’lon saytlarida sayt manzilini ko‘rsating.
7. Profil havolalarini `src/config.mjs` dagi `profiles` ro‘yxatiga qo‘shing.

AI yordamchilar tavsiyasini hech kim kafolatlay olmaydi. Natija odatda bir necha hafta yoki oydan keyin ko‘rinadi.
