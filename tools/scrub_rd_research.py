from PIL import Image, ImageDraw, ImageFont
import os

root = r"c:\111\agrisolarcom-modern-site\assets\images\rd-research"

# 1) Tracking / light — cover TRDC logo top-left
im1 = Image.open(os.path.join(root, "01-tracking-light.png")).convert("RGB")
w, h = im1.size
d = ImageDraw.Draw(im1)
d.rectangle([0, 0, int(w * 0.28), int(h * 0.16)], fill=(255, 255, 255))
# soften title if needed — keep "Responsive Tracking mode Benefits" as content
im1.save(os.path.join(root, "light-tracking.jpg"), quality=92)
print("light-tracking", im1.size)

# 2) Panels Gen II — cover TriSolar/TRDC logos on panel photos (right side logos areas)
im2 = Image.open(os.path.join(root, "02-panels-gen2.png")).convert("RGB")
w, h = im2.size
d = ImageDraw.Draw(im2)
# Generation II title is fine; cover logos on first two panels (upper band of right strip)
# Right panel strip starts ~ mid image
# Approximate logo zones on panel 1 and 2 (top of each panel on right half)
d.rectangle([int(w * 0.52), int(h * 0.08), int(w * 0.72), int(h * 0.22)], fill=(245, 245, 245))
d.rectangle([int(w * 0.72), int(h * 0.08), int(w * 0.90), int(h * 0.22)], fill=(230, 235, 245))
im2.save(os.path.join(root, "panels-gen2.jpg"), quality=92)
print("panels-gen2", im2.size)

# 3) IV / energy — cover Dual Harvest logo top-right
im3 = Image.open(os.path.join(root, "03-iv-energy.png")).convert("RGB")
w, h = im3.size
d = ImageDraw.Draw(im3)
d.rectangle([int(w * 0.78), 0, w, int(h * 0.12)], fill=(255, 255, 255))
im3.save(os.path.join(root, "energy-iv.jpg"), quality=92)
print("energy-iv", im3.size)

# 4) Field greenhouse light — no logos typically
im4 = Image.open(os.path.join(root, "04-field-light.png")).convert("RGB")
im4.save(os.path.join(root, "field-canopy.jpg"), quality=92)
print("field-canopy", im4.size)

print("DONE")
