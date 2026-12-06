"""Assemble the whole 120-page book.
usage: python3 book.py [pages]   e.g.  python3 book.py 1-9,62   (default: all)  -> out/book.html, out/book.pdf"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'data'))

import matter as M
import nigerian
import western
from pagemap import P
from pcss import pcss
from recipe_pages import spread
from theme import css

import front
import guides
import extras
import back

TOTAL = 120


def build():
    pages = {}

    def put(n, html):
        assert n not in pages, f'page {n} twice'
        pages[n] = html

    def put2(n, html2):         # a spread = two <section>s
        a, b = html2.split('</section>', 1)
        put(n, a + '</section>')
        put(n + 1, b)

    put(1, front.cover(**COVER))
    put(2, front.inside())
    put(3, front.title())
    put(4, front.copyright_page())
    put(5, front.note())
    put2(6, front.contents())
    put(8, guides.why())
    put(9, guides.gmo())
    put2(10, guides.shop_w())
    put2(12, guides.shop_n())
    put2(14, guides.budget())
    put(16, guides.basics())
    put(17, guides.safety())
    put2(18, guides.foundations())
    put(20, guides.howto())
    put(21, guides.divider('w'))
    k = 0
    for i, r in enumerate(western.RECIPES):
        put2(P[r['id']], spread(r, i + 1, 'w', P[r['id']], M.WISDOM[k % len(M.WISDOM)])); k += 1
    put(62, extras.condiments())
    put(63, guides.divider('n'))
    for i, r in enumerate(nigerian.RECIPES):
        put2(P[r['id']], spread(r, 21 + i, 'n', P[r['id']], M.WISDOM[k % len(M.WISDOM)])); k += 1
    put2(72, extras.swallow_guide())
    put(110, extras.drinks())
    put(111, extras.snacks())
    put2(112, back.plans())
    put(114, back.nutrition_table())
    put(115, back.glossary())
    put2(116, back.index())
    put(118, back.about())
    put(119, back.credits())
    put(120, back.back_cover())
    missing = [n for n in range(1, TOTAL + 1) if n not in pages]
    assert not missing, f'missing pages {missing}'
    assert len(pages) == TOTAL, len(pages)
    return pages


COVER = dict(wkey='w_shakshuka', nkey='n_jollof')


def parse(spec):
    out = set()
    for part in spec.split(','):
        if '-' in part:
            a, b = part.split('-'); out |= set(range(int(a), int(b) + 1))
        elif part:
            out.add(int(part))
    return sorted(out)


if __name__ == '__main__':
    pages = build()
    sel = parse(sys.argv[1]) if len(sys.argv) > 1 else list(range(1, TOTAL + 1))
    name = 'book' if len(sel) == TOTAL else 'part'
    body = ''.join(pages[n] for n in sel)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    hp = os.path.join(HERE, 'out', name + '.html')
    open(hp, 'w').write('<!doctype html><html><head><meta charset="utf-8"><title>The Non-GMO Master Cookbook</title>'
                        f'<style>{css()}{pcss()}</style></head><body>{body}</body></html>')
    pdf = os.path.join(HERE, 'out', name + '.pdf')
    env = dict(os.environ, NODE_PATH='/opt/node-tools/node_modules')
    subprocess.run(['node', os.path.join(HERE, 'pdf.cjs'), hp, pdf], check=True, env=env)
    print('wrote', pdf, 'pages', sel if len(sel) < 20 else f'{len(sel)} pages')
