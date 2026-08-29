from PIL import Image, ImageDraw, ImageEnhance
import os

root = r"c:\111\agrisolarcom-modern-site"
out = os.path.join(root, "assets", "images", "clean")
os.makedirs(out, exist_ok=True)


def save(im, name, quality=92):
    path = os.path.join(out, name)
    if name.lower().endswith(".png"):
        im.save(path, optimize=True)
    else:
        im.convert("RGB").save(path, quality=quality, optimize=True)
    print("saved", name, im.size)


# 1) Hero from greenhouse wide
wide = Image.open(os.path.join(root, "assets", "images", "greenhouse-agrivoltaic-wide.png"))
w, h = wide.size
hero = wide.crop((int(w * 0.05), int(h * 0.02), int(w * 0.95), int(h * 0.92)))
hero = ImageEnhance.Color(hero).enhance(1.12)
hero = ImageEnhance.Contrast(hero).enhance(1.08)
save(hero, "hero-plants-panels.jpg")

# 2) Crop DualHarvest branded screenshot - keep only photo
bg1 = Image.open(os.path.join(root, "gh backround1.jpg"))
w, h = bg1.size
photo = bg1.crop((0, int(h * 0.22), w, h))
photo = ImageEnhance.Color(photo).enhance(1.1)
save(photo, "solutions-greenhouse-interior.jpg")

# 3) Left greenhouse from collage (avoid Dual Harvest logo text)
gh = Image.open(os.path.join(root, "gh.jpg"))
w, h = gh.size
left = gh.crop((0, 0, int(w * 0.48), h))
left = left.crop(
    (
        int(left.width * 0.02),
        int(left.height * 0.02),
        int(left.width * 0.98),
        int(left.height * 0.98),
    )
)
save(left, "about-greenhouse-panels.jpg")

# 4) Circular aerial - extract square, remove frame / peel
circ = Image.open(
    os.path.join(root, "assets", "images", "trisolarpresentationraid-2.png")
).convert("RGBA")
w, h = circ.size
side = int(min(w, h) * 0.72)
cx, cy = w // 2, h // 2 - int(h * 0.02)
sq = circ.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2))
sq2 = Image.new("RGB", sq.size, (20, 40, 28))
sq2.paste(sq, mask=sq.split()[-1])
m = int(min(sq2.size) * 0.08)
sq2 = sq2.crop((m, m, sq2.width - m, sq2.height - m))
save(sq2, "projects-aerial-agrivoltaic.jpg")

# 5) Field panels
field = Image.open(os.path.join(root, "assets", "images", "presentation-mico-gilat-1.jpeg"))
w, h = field.size
field_c = field.crop((int(w * 0.08), int(h * 0.05), int(w * 0.92), int(h * 0.95)))
field_c = ImageEnhance.Contrast(field_c).enhance(1.05)
save(field_c, "solutions-field-panels.jpg")

# 6) Rows under PV
rows = Image.open(os.path.join(root, "assets", "images", "greenhouse-agrivoltaic-rows.png"))
w, h = rows.size
rows_c = rows.crop((int(w * 0.05), int(h * 0.08), int(w * 0.95), int(h * 0.95)))
save(rows_c, "rd-crop-rows.jpg")

# 7) Controlled growing
cuke = Image.open(os.path.join(root, "assets", "images", "greenhouse-cucumber-rows.png"))
save(cuke, "projects-crop-rows.jpg")

# 8) Solar pergola
perg = Image.open(
    os.path.join(root, "assets", "images", "the-solar-pergola-by-agrisolarwave-1.jpeg")
)
save(perg, "solutions-pergola.jpg")

# 9) Facility exterior - crop possible slide titles
ext = Image.open(
    os.path.join(root, "assets", "images", "tadiran-interpower-presentation-1-1.png")
)
w, h = ext.size
ext_c = ext.crop((0, int(h * 0.08), w, int(h * 0.95)))
save(ext_c, "projects-facility.jpg")

# 10) Italy install - crop slide chrome / titles
italy = Image.open(
    os.path.join(root, "assets", "images", "presentation-italy-naser-abu-taha-3-25-2.png")
)
w, h = italy.size
italy_c = italy.crop((int(w * 0.02), int(h * 0.08), int(w * 0.98), int(h * 0.96)))
save(italy_c, "about-italy-install.jpg")

# 11) Home hero with green atmosphere (no logos/titles)
base = hero.resize((1920, 1080), Image.Resampling.LANCZOS)
overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
draw = ImageDraw.Draw(overlay)
for i in range(80):
    alpha = int(18 + i * 1.1)
    draw.rectangle([0, int(1080 * i / 80), 1920, 1080], fill=(8, 42, 28, alpha))
for x in range(900):
    a = int(160 * (1 - x / 900))
    draw.rectangle([x, 0, x + 1, 1080], fill=(6, 32, 22, a))
comp = Image.alpha_composite(base.convert("RGBA"), overlay)
save(comp.convert("RGB"), "home-hero-bg.jpg", quality=90)

# 12) Logo
logo = Image.open(os.path.join(root, "logo argi.jpg"))
save(logo, "logo.jpg")

# 13) Scrub residual title bars from other presentation slides (top band paint)
scrub_map = [
    ("assets/images/presentation-italy-naser-abu-taha-3-25-3.png", "projects-italy-demo.jpg", 0.10),
    ("assets/images/presentation-mico-gilat-2.jpg", "rd-lab-greenhouse.jpg", 0.08),
    ("assets/images/the-solar-pergola-by-agrisolarwave-2.jpeg", "projects-pergola.jpg", 0.0),
    ("assets/images/orian-meeting-3.png", "rd-system.jpg", 0.10),
    ("assets/images/tadiran-interpower-presentation-1-2.png", "rd-sensing.jpg", 0.10),
]

for src, name, top_frac in scrub_map:
    im = Image.open(os.path.join(root, src.replace("/", os.sep)))
    w, h = im.size
    cropped = im.crop((0, int(h * top_frac), w, h))
    save(cropped, name)

print("DONE")
