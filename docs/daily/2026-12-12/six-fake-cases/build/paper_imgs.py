# Paper-world images from the court record (public domain): crops toned to warm paper.
import numpy as np
from PIL import Image, ImageOps
HI = "/tmp/claude-0/s/332512333354/scratchpad/mata/hi/"
def crop(src, box, name, tone=(0.975, 0.955, 0.9), up=False, pad=0):
    im = Image.open(HI + src).convert("L")
    if up: im = im.rotate(90, expand=True)
    im = ImageOps.autocontrast(im.crop(box), cutoff=0.3)
    a = np.asarray(im).astype(float) / 255
    a = a ** 1.25
    rgb = np.stack([a * tone[0], a * tone[1], a * tone[2]], -1)
    Image.fromarray((rgb * 255).astype(np.uint8)).save(f"public/img/{name}.jpg", quality=92)
    print(name, im.size)
crop("s32_p1-1.png", (0, 0, 1275, 1650), "aff_p1")
crop("s32_p2-2.png", (140, 140, 1120, 400), "aff_caselist")
crop("s32_p2-2.png", (140, 448, 1140, 545), "aff_para8")
crop("s32_p4-4.png", (60, 140, 1630, 440), "chat_q1", up=True)
crop("s32_p4-4.png", (60, 480, 1630, 745), "chat_a1", up=True)
crop("s32_p6-6.png", (60, 370, 1630, 530), "chat_q2", up=True)
crop("s32_p6-6.png", (60, 720, 1630, 1060), "chat_a2", up=True)
crop("d55.0_p1-1.png", (0, 0, 1275, 1650), "dismissal_p1")
crop("v29-1.png", (0, 0, 1275, 1650), "fake_p1")
crop("d54.0_p1-01.png", (0, 0, 1275, 1650), "sanctions_p1")
