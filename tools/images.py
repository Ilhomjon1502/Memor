"""Asl rasmlardan (rasmlar/) saytga mos rasmlar yasaydi.

Ishga tushirish:  python tools/images.py
Yangi rasm qo'shish uchun PHOTOS ro'yxatiga qator qo'shing.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "rasmlar"
STATIC = ROOT / "src" / "static"
IMG = STATIC / "img"

# nom: (asl fayl, kvadrat kartochka kesimi, katta rasm kesimi)
# Kesim = (chap, tepa, o'ng, past). None = butun rasm.
PHOTOS = {
    "lesa": ("2.webp", (0, 560, 720, 1280), (0, 300, 960, 1280)),
    "tirgak": ("2.webp", (60, 110, 900, 950), (0, 0, 960, 1180)),
    "opalubka": ("3.webp", (0, 330, 854, 1184), (0, 0, 854, 1260)),
    "opalubka-2": ("4.webp", (0, 120, 1069, 1189), None),
    "qorishtirgich": ("5.webp", (0, 90, 960, 1050), None),
    "badya": ("1.webp", (60, 400, 900, 1240), (40, 430, 920, 1200)),
    "yashik": ("7.webp", (150, 0, 1110, 960), None),
    # O'ng tomondagi qizil belgilar kesib tashlanadi
    "arka": ("8.webp", (0, 360, 468, 828), (0, 250, 468, 1230)),
}

# Logotip "M" belgisi koordinatalari (viewBox 50 54 908 1002)
MARK = [
    [(50, 54), (264, 54), (510, 328), (774, 54), (958, 54), (958, 1056),
     (764, 866), (770, 344), (508, 602), (246, 342), (246, 452), (50, 636)],
    [(320, 522), (450, 660), (50, 1056), (50, 796)],
]
INK = (14, 13, 11)
GOLD = (212, 175, 90)


def save_webp(im, path, width):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=82, method=6)
    return im.size


def photos():
    for name, (file, square, large) in PHOTOS.items():
        im = Image.open(SRC / file).convert("RGB")
        card = im.crop(square)
        save_webp(card, IMG / f"{name}-card.webp", 720)
        save_webp(card, IMG / f"{name}-card-sm.webp", 400)
        size = save_webp(im.crop(large) if large else im, IMG / f"{name}.webp", 960)
        print(f"{name}: {size[0]}x{size[1]}")


def draw_mark(canvas, x, y, height, color):
    """Logotip belgisini silliq chetlar bilan chizadi."""
    k = 4
    scale = height / 1002
    w = round(908 * scale)
    mask = Image.new("L", (w * k, height * k), 0)
    d = ImageDraw.Draw(mask)
    for poly in MARK:
        d.polygon([((px - 50) * scale * k, (py - 54) * scale * k) for px, py in poly], fill=255)
    mask = mask.resize((w, height), Image.LANCZOS)
    canvas.paste(Image.new("RGB", (w, height), color), (x, y), mask)


def icons():
    for size, name in ((512, "logo.png"), (180, "apple-touch-icon.png"), (48, "favicon-48.png")):
        im = Image.new("RGB", (size, size), INK)
        h = round(size * 0.62)
        draw_mark(im, (size - round(h * 908 / 1002)) // 2, (size - h) // 2, h, GOLD)
        im.save(STATIC / name)
    Image.open(STATIC / "favicon-48.png").save(STATIC / "favicon.ico", sizes=[(48, 48), (32, 32)])


def font(size, lang="uz"):
    names = ("segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf")
    if lang == "zh":  # ieroglif bor shrift kerak
        names = ("msyhbd.ttc", "msyh.ttc", "NotoSansCJK-Bold.ttc", "PingFang.ttc")
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def og_image():
    """Telegram va ijtimoiy tarmoqlarda havola ulashilganda chiqadigan rasm."""
    for lang, line in (("uz", "Qurilish uskunalari ijarasi va sotuvi"),
                       ("ru", "Аренда и продажа стройоборудования"),
                       ("zh", "建筑设备租赁与销售")):
        im = Image.new("RGB", (1200, 630), INK)
        photo = Image.open(IMG / "opalubka-card.webp").resize((470, 470), Image.LANCZOS)
        im.paste(photo, (660, 80))
        draw_mark(im, 80, 80, 170, GOLD)
        d = ImageDraw.Draw(im)
        d.text((80, 285), "ME’MOR IJARA", font=font(68), fill=GOLD)
        size = 34
        while d.textlength(line, font=font(size, lang)) > 550:
            size -= 1
        d.text((80, 385), line, font=font(size, lang), fill=(244, 240, 230))
        d.text((80, 485), "+998 90 561 01 06", font=font(46), fill=(244, 240, 230))
        im.save(STATIC / f"og-{lang}.jpg", "JPEG", quality=88)


if __name__ == "__main__":
    IMG.mkdir(parents=True, exist_ok=True)
    photos()
    icons()
    og_image()
    print("Tayyor:", STATIC)
