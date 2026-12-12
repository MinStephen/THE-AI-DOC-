from PIL import Image, ImageFilter
import numpy as np
IMG = sys.argv[1].rstrip("/") + "/"  # folder with the downloaded Commons images
OUT = sys.argv[2].rstrip("/") + "/"  # build/public/p/
W, H = 1080, 1920
p2 = Image.open(IMG + "eliza_printout_p2.jpg").convert("RGB")
x0, x1 = 243, 663; h = round((x1 - x0) * 16 / 9); y0 = 138
c = p2.crop((x0, y0, x1, y0 + h)).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 60, 2))
c.save(OUT + "a_printout_close2.jpg", quality=93)
print("close2 scale", W / (x1 - x0), "origin", x0, y0)
# portrait for the iris: face centre (orig ~470,320) -> (540, 806), scale 1.45
por = Image.open(IMG + "Weizenbaum_1982_960.jpg").convert("RGB")
s = 1.45; pw, ph = int(por.width * s), int(por.height * s)
big = por.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 50, 2))
can = Image.new("RGB", (W, H), (14, 19, 26))
can.paste(big, (int(540 - 470 * s), int(806 - 320 * s)))
can.save(OUT + "a_portrait_iris.jpg", quality=93)
