"""Builds one self-contained index.html (everything inlined, videos included).
Usage: python3 build_single.py out.html
The page renders and runs before the video data finishes loading: videos sit in text blocks at the end of the file
and are turned into blob URLs as each block arrives."""
import base64, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
R = lambda *p: os.path.join(ROOT, *p)
b64 = lambda p: base64.b64encode(open(R(p), 'rb').read()).decode()
MIME = {'.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml'}
def data(p): return 'data:%s;base64,%s' % (MIME[os.path.splitext(p)[1]], b64(p))
def must(s, a, b):
    assert a in s, a[:60]
    return s.replace(a, b)

html = open(R('index.html'), encoding='utf-8').read()
css = open(R('assets/css/style.css'), encoding='utf-8').read()
js = open(R('assets/js/main.js'), encoding='utf-8').read()

css = re.sub(r"url\('\.\./fonts/([^']+)'\)", lambda m: "url('%s')" % data('assets/fonts/' + m.group(1)), css)

POSTERS = ['chowdeck', 'ibomair', 'item7go', 'swapwithbread']
assets = {'assets/img/frames/f%d.jpg' % i: data('assets/img/frames/f%d.jpg' % i) for i in range(1, 10)}
assets.update({'assets/img/posters/%s.jpg' % p: data('assets/img/posters/%s.jpg' % p) for p in POSTERS})

# main.js: images from the inline map, videos through V(id, cb) (blob URLs built as the data arrives)
js = js.replace('(all self-hosted in /assets/js/vendor)', '(inlined)')
js = must(js, "return 'assets/img/frames/' + f + '.jpg';", "return __A['assets/img/frames/' + f + '.jpg'];")
js = must(js, """poster="assets/img/posters/' + p.id + '.jpg" data-src="assets/video/' + p.id + '.mp4">""",
          """poster="' + __A['assets/img/posters/' + p.id + '.jpg'] + '" data-vid="' + p.id + '">""")
js = must(js, "screenVideo.poster = 'assets/img/posters/' + p.id + '.jpg';", "screenVideo.poster = __A['assets/img/posters/' + p.id + '.jpg'];")
js = must(js, "screenVideo.src = 'assets/video/' + p.id + '.mp4';",
          "V(p.id, function (u) { if (PROJECTS[active].id !== p.id) return; screenVideo.src = u; if (workInView) { var q = screenVideo.play(); if (q && q.catch) q.catch(function () {}); } });")
js = must(js, "caseVideo.poster = 'assets/img/posters/' + p.id + '.jpg';", "caseVideo.poster = __A['assets/img/posters/' + p.id + '.jpg'];")
js = must(js, "caseVideo.src = 'assets/video/' + p.id + '.mp4';",
          "V(p.id, function (u) { if (PROJECTS[caseIdx].id !== p.id) return; caseVideo.src = u; if (caseOpen) { var q = caseVideo.play(); if (q && q.catch) q.catch(function () {}); } });")
js = must(js, "if (!v.src) v.src = v.dataset.src;", "if (!v.src) { V(v.dataset.vid, function (u) { v.src = u; var q = v.play(); if (q && q.catch) q.catch(function () {}); }); }")
assert 'assets/video' not in js and "= 'assets/" not in js, 'unreplaced asset path in main.js'

boot = """<script>
window.__A = %s;
window.__V = {}; window.__Vq = {};
function V(id, cb) { if (__V[id]) { cb(__V[id]); return; } (__Vq[id] = __Vq[id] || []).push(cb); }
function __Vload(id) {
  var el = document.getElementById('vid-' + id); if (!el) return;
  fetch('data:video/mp4;base64,' + el.textContent.trim()).then(function (r) { return r.blob(); }).then(function (b) {
    el.textContent = ''; __V[id] = URL.createObjectURL(b); (__Vq[id] || []).forEach(function (cb) { cb(__V[id]); }); __Vq[id] = [];
  });
}
</script>""" % ('{' + ','.join('"%s":"%s"' % kv for kv in assets.items()) + '}')

html = must(html, '  <meta property="og:image" content="/assets/img/og.jpg">\n', '')
html = must(html, 'href="assets/img/favicon.svg"', 'href="%s"' % data('assets/img/favicon.svg'))
html = re.sub(r'  <link rel="preload" href="assets/fonts/[^"]+" as="font" type="font/woff2" crossorigin>\n', '', html)
html = must(html, '<link rel="stylesheet" href="assets/css/style.css">', '<style>\n' + css + '\n</style>')
html = must(html, 'src="assets/img/stephen.webp"', 'src="%s"' % data('assets/img/stephen.webp'))
html = must(html, 'poster="assets/img/posters/chowdeck.jpg"', 'poster="%s"' % assets['assets/img/posters/chowdeck.jpg'])
vendor = ''.join('<script>\n%s\n</script>\n' % open(R('assets/js/vendor/' + f), encoding='utf-8').read() for f in ['gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js'])
scripts = re.search(r'  <script src="assets/js/vendor/gsap\.min\.js" defer></script>.*?<script src="assets/js/main\.js" defer></script>', html, re.S).group(0)
videos = ''.join('<script type="text/plain" id="vid-%s">%s</script><script>__Vload(%r)</script>\n' % (p, b64('assets/video/%s.mp4' % p), p) for p in POSTERS)
html = html.replace(scripts, boot + '\n' + vendor + '<script>\n' + js + '\n</script>\n' + videos)
assert not re.search(r'(src|href|poster)="assets/', html), 'unreplaced asset path in html'
open(sys.argv[1], 'w', encoding='utf-8').write(html)
print('wrote', sys.argv[1], round(os.path.getsize(sys.argv[1]) / 1e6, 1), 'MB')
