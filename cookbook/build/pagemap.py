"""Where everything sits in the 120-page book (one source of truth for page references)."""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'data'))
import western
import nigerian

P = dict(cover=1, inside=2, title=3, copyright=4, note=5, contents=6, why=8, gmo=9, shopW=10, shopN=12, market=12,
         budget=14, basics=16, safety=17, found=18, howto=20, partone=21, cond=62, parttwo=63, swallow=72,
         drinks=110, snacks=111, plans=112, nutrition=114, glossary=115, index=116, about=118, credits=119, back=120)

NUM = {}       # recipe id -> recipe number (1-42)
for i, r in enumerate(western.RECIPES):
    P[r['id']] = 22 + 2 * i
    NUM[r['id']] = i + 1
_p = 64
for i, r in enumerate(nigerian.RECIPES):
    if _p == P['swallow']:
        _p += 2
    P[r['id']] = _p
    NUM[r['id']] = 21 + i
    _p += 2
assert P['w_beans'] == 60 and P['n_suya'] == 108, (P['w_beans'], P['n_suya'])
P['zobo'] = P['kunu'] = P['drinks']

RECIPE = {r['id']: r for r in western.RECIPES + nigerian.RECIPES}


def fmt(s):
    """fill {page-key} placeholders in matter text"""
    return re.sub(r'\{(\w+)\}', lambda m: str(P[m.group(1)]) if m.group(1) in P else m.group(0), s)
