from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
import os

root = r"c:\111\agrisolarcom-modern-site"
clean = os.path.join(root, "assets", "images", "clean")

# Stronger crop of DualHarvest / title banners from source screenshots
bg1 = Image.open(os.path.join(root, "gh backround1.jpg"))
w, h = bg1.size
# Top white DualHarvest banner + headline: crop more aggressively
photo = bg1.crop((0, int(h * 0.28), w, h))
photo = ImageEnhance.Color(photo).enhance(1.12)
photo = ImageEnhance.Contrast(photo).enhance(1.06)
photo.convert("RGB").save(os.path.join(clean, "solutions-greenhouse-interior.jpg"), quality=92)
print("updated solutions-greenhouse-interior", photo.size)

# gh.jpg left panel only — avoid DualHarvest formula/logo on right
gh = Image.open(os.path.join(root, "gh.jpg"))
w, h = gh.size
left = gh.crop((int(w * 0.01), int(h * 0.02), int(w * 0.46), int(h * 0.98)))
left.convert("RGB").save(os.path.join(clean, "about-greenhouse-panels.jpg"), quality=92)
print("updated about-greenhouse-panels", left.size)

# Paint-out helper: cover top title strip with blurred clone of area below (removes TRDC/TRISOLAR style titles)
def scrub_top(path_in, path_out, frac=0.12):
    im = Image.open(path_in).convert("RGB")
    w, h = im.size
    band = int(h * frac)
    if band < 8:
        im.save(path_out, quality=92)
        return
    sample = im.crop((0, band, w, min(h, band * 3))).resize((w, band), Image.Resampling.LANCZOS)
    sample = sample.filter(ImageFilter.GaussianBlur(18))
    out = im.copy()
    out.paste(sample, (0, 0))
    # soft fade
    fade = Image.new("L", (w, band), 0)
    draw = ImageDraw.Draw(fade)
    for y in range(band):
        draw.line([(0, y), (w, y)], fill=int(255 * (1 - y / band)))
    masked = Image.composite(sample, out.crop((0, 0, w, band)), fade)
    out.paste(masked, (0, 0))
    out.save(path_out, quality=92)
    print("scrubbed", os.path.basename(path_out), out.size)

sources = [
    (os.path.join(root, "assets", "images", "presentation-italy-naser-abu-taha-3-25-2.png"),
     os.path.join(clean, "about-italy-install.jpg"), 0.11),
    (os.path.join(root, "assets", "images", "presentation-italy-naser-abu-taha-3-25-3.png"),
     os.path.join(clean, "projects-italy-demo.jpg"), 0.12),
    (os.path.join(root, "assets", "images", "tadiran-interpower-presentation-1-1.png"),
     os.path.join(clean, "projects-facility.jpg"), 0.14),
    (os.path.join(root, "assets", "images", "tadiran-interpower-presentation-1-2.png"),
     os.path.join(clean, "rd-sensing.jpg"), 0.12),
    (os.path.join(root, "assets", "images", "orian-meeting-3.png"),
     os.path.join(clean, "rd-system.jpg"), 0.12),
    (os.path.join(root, "assets", "images", "presentation-mico-gilat-2.jpg"),
     os.path.join(clean, "rd-lab-greenhouse.jpg"), 0.1),
]

for src, dst, frac in sources:
    if os.path.exists(src):
        scrub_top(src, dst, frac)

# Rebuild home hero from fresh greenhouse crop
wide = Image.open(os.path.join(root, "assets", "images", "greenhouse-agrivoltaic-wide.png"))
w, h = wide.size
hero = wide.crop((int(w * 0.04), int(h * 0.0), int(w * 0.96), int(h * 0.9)))
hero = ImageEnhance.Color(hero).enhance(1.15)
hero = ImageEnhance.Contrast(hero).enhance(1.08)
base = hero.resize((1920, 1080), Image.Resampling.LANCZOS)
overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
draw = ImageDraw.Draw(overlay)
for i in range(90):
    alpha = int(12 + i * 1.15)
    draw.rectangle([0, int(1080 * i / 90), 1920, 1080], fill=(6, 36, 24, alpha))
for x in range(980):
    a = int(175 * (1 - x / 980) ** 1.15)
    draw.rectangle([x, 0, x + 1, 1080], fill=(4, 28, 18, a))
comp = Image.alpha_composite(base.convert("RGBA"), overlay).convert("RGB")
comp.save(os.path.join(clean, "home-hero-bg.jpg"), quality=91)
hero.convert("RGB").save(os.path.join(clean, "hero-plants-panels.jpg"), quality=92)
print("rebuilt hero assets")

print("SCRUB DONE")
