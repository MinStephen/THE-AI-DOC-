"""Fit the existing Stephdfilms banner into YouTube's 2560x1440 canvas so the
logo, tagline and subscribe bar sit inside the 1546x423 safe area (visible on
every device). Sides/top/bottom are filled with a blurred, darkened extension
of the banner itself.  Usage: python3 brand/fit_banner.py"""
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
from pathlib import Path

HERE = Path(__file__).resolve().parent / "channel-art"
src = Image.open(HERE / "banner-original-1983x793.png").convert("RGB")
W, H = 2560, 1440
SAFE = (507, 508, 2053, 931)          # x0, y0, x1, y1
CONTENT = (370, 200, 1620, 645)       # logo + taglines + subscribe bar, in source pixels

cw, ch = CONTENT[2] - CONTENT[0], CONTENT[3] - CONTENT[1]
scale = min((SAFE[2] - SAFE[0]) / cw, (SAFE[3] - SAFE[1]) / ch)
fg = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
# place so the content box is centred in the safe area
cx = (CONTENT[0] + CONTENT[2]) / 2 * scale
cy = (CONTENT[1] + CONTENT[3]) / 2 * scale
ox, oy = round(W / 2 - cx), round(H / 2 - cy)

bg = src.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
bg = ImageEnhance.Brightness(bg).enhance(0.32)

# feathered mask so the pasted banner melts into the background
mask = Image.new("L", fg.size, 0)
d = ImageDraw.Draw(mask)
f = 90
d.rectangle([f, f, fg.width - f, fg.height - f], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(f / 2))
bg.paste(fg, (ox, oy), mask)
out = HERE / "banner-youtube-2560x1440.jpg"
bg.save(out, quality=92)
print(out, bg.size, f"{out.stat().st_size/1e6:.2f} MB", "scale", round(scale, 3))

# preview of what each device shows
prev = Image.new("RGB", (1300, 1200), "white")
pd = ImageDraw.Draw(prev)
tv = bg.resize((1280, 720)); prev.paste(tv, (10, 10))
pd.rectangle([10 + SAFE[0] / 2, 10 + SAFE[1] / 2, 10 + SAFE[2] / 2, 10 + SAFE[3] / 2], outline=(255, 60, 60), width=3)
desk = bg.crop((0, 508, 2560, 931)).resize((1280, 211)); prev.paste(desk, (10, 745))
phone = bg.crop(SAFE).resize((773, 211)); prev.paste(phone, (10, 975))
for y, t in [(735, "Desktop (full width, middle strip)"), (965, "Phone (safe area only)")]:
    pd.text((12, y - 2), t, fill="black")
prev.save(HERE / "banner-device-preview.png")
