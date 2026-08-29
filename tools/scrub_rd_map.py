from PIL import Image, ImageDraw, ImageFont
import os

src = r"c:\111\agrisolarcom-modern-site\assets\images\chol\_rd-map-src.png"
out = r"c:\111\agrisolarcom-modern-site\assets\images\clean\rd-locations-map.jpg"

im = Image.open(src).convert("RGB")
w, h = im.size

# Cut deep enough to remove both title lines + logos (TRDC / REGACE)
header_cut = 118
body = im.crop((0, header_cut, w, h))

pad_top = 58
canvas = Image.new("RGB", (w, body.height + pad_top), (255, 255, 255))
canvas.paste(body, (0, pad_top))
draw = ImageDraw.Draw(canvas)

try:
    font_title = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 24)
    font_small = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 13)
except OSError:
    font_title = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 24)
    font_small = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 13)

title = "Locations of experimental greenhouses"
bbox = draw.textbbox((0, 0), title, font=font_title)
tw = bbox[2] - bbox[0]
draw.text(((w - tw) // 2, 16), title, fill=(35, 55, 85), font=font_title)

# Israel TRDC label: original ~y 365-405 → after cuts: y = 365-118+58 = 305
# Cover a generous band and rewrite
boxes = [
    (530, 288, 840, 345),
]
for x0, y0, x1, y1 in boxes:
    draw.rectangle([x0, y0, x1, y1], fill=(250, 250, 250))

draw.text((555, 305), "Kfar Qari, Israel", fill=(35, 35, 35), font=font_small)

canvas.save(out, quality=95, optimize=True)
print("saved", out, canvas.size)

# Verify no REGACE/TRDC by searching approximate dark text? just save check crops
canvas.crop((0, 0, w, 80)).save(r"c:\111\agrisolarcom-modern-site\assets\images\chol\_check-title.png")
canvas.crop((500, 270, 880, 370)).save(r"c:\111\agrisolarcom-modern-site\assets\images\chol\_check-israel.png")
print("ok")
