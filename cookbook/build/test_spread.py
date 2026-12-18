import os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'data'))
import western, nigerian
from theme import css
from recipe_pages import spread
which = sys.argv[1:] or ['w:0', 'n:1']
pages = ''
for wv in which:
    part, i = wv.split(':'); i = int(i)
    r = (western.RECIPES if part == 'w' else nigerian.RECIPES)[i]
    num = i + 1 if part == 'w' else i + 21
    pages += spread(r, num, part, 22 + 2 * i if part == 'w' else 64 + 2 * i, ('Every herb bearing seed... to you it shall be for meat.', 'Genesis 1:29'))
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
open(os.path.join(HERE, 'out', 'test.html'), 'w').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{css()}</style></head><body>{pages}</body></html>')
