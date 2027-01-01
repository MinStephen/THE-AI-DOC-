"""Freeze the variable Inter and Playfair Display fonts into static weights.

Chrome embeds a variable font in a PDF as Type 3 glyph drawings (hundreds of font objects, a much bigger file and
softer text in some viewers); a static TrueType is embedded as a small, normal subset.
usage: python3 make_static_fonts.py   (writes ../fonts/static/<Family>-<weight>.ttf)"""
import os

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'fonts')
OUT = os.path.join(FONTS, 'static')
# Latin with every accent Yoruba, Igbo and Hausa use, punctuation, currency (naira), fractions, arrows and symbols
UNI = ('U+0000-024F,U+0259,U+02B0-02FF,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2100-218F,'
       'U+2190-21FF,U+2200-22FF,U+2300-23FF,U+25A0-25FF,U+2600-26FF,U+2700-27BF,U+FB00-FB06')
WEIGHTS = (400, 500, 600, 700, 800, 900)

os.makedirs(OUT, exist_ok=True)
for fam, src, fixed in (('Inter', 'Inter.ttf', {'opsz': 14}), ('PlayfairDisplay', 'PlayfairDisplay.ttf', {})):
    for w in WEIGHTS:
        font = instancer.instantiateVariableFont(TTFont(os.path.join(FONTS, src)), dict(fixed, wght=w))
        opts = subset.Options()
        opts.layout_features = ['*']
        opts.name_IDs = ['*']
        opts.notdef_outline = True
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=subset.parse_unicodes(UNI))
        sub.subset(font)
        out = os.path.join(OUT, f'{fam}-{w}.ttf')
        font.save(out)
        print(out, os.path.getsize(out))
