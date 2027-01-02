#!/usr/bin/env python3
"""Find real recorded music and sound effects that are free for client work.
  find_sound.py music "warm acoustic percussion" [--bpm 90-130] [--n 12]
  find_sound.py sfx   "glass clink"              (the built-in kit is listed first)
  find_sound.py get   <url> <film> <name> --credit "Title by Artist, CC BY 4.0, page-url"
Only CC0 and CC BY results are shown. NC (no business use), ND (can't be cut to picture) and SA are left out.
`get` saves into <film>/audio/src/ and adds the credit line to <film>/CREDITS.md."""
import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
UA = {"User-Agent": "brand-story-skill/1.0"}; C = Path.home() / ".cache/brand-story"; C.mkdir(parents=True, exist_ok=True)
def get(u, t=25): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()
def jget(u): return json.loads(get(u))
def cached(name, fn):
    p = C / name
    if not p.exists(): p.write_text(json.dumps(fn()))
    return json.loads(p.read_text())
def opt(a, k, d=None): return a[a.index(k) + 1] if k in a else d
def incompetech(words, lo, hi):
    res = []
    for p in cached("incompetech.json", lambda: jget("https://incompetech.com/music/royalty-free/pieces.json")):
        txt = " ".join(str(p.get(k) or "") for k in ("title", "feel", "instruments", "description")).lower(); bpm = float(p["bpm"]) if str(p.get("bpm") or "").replace(".", "").isdigit() else 0
        s = sum(2 if w in str(p.get("feel") or "").lower() + str(p.get("instruments") or "").lower() else 1 for w in words if w in txt)
        if s and (lo <= bpm <= hi): res.append((s + (str(p.get("uploaded")) > "2014") * .5, f"{p['title']} by Kevin MacLeod | {bpm:.0f} bpm | {p['length'][3:]} | {p['feel']} | {str(p['instruments'])[:70]}", p["url"], f"\"{p['title']}\" by Kevin MacLeod (incompetech.com), CC BY 4.0"))
    return res
GENRES = "acid-jazz acoustic ballad bluegrass blues/ country dance easy-listening electronic ethnic folk gospel hard-rock hip-hop house jazz jazz-funk latin lo-fi meditative other pop-funk punk-rock reggae rock soundtrack symphony techno top-40 trip-hop".split()
NEAR = {"happy": "acoustic pop-funk", "upbeat": "pop-funk acoustic", "warm": "acoustic folk", "soft": "acoustic ballad", "calm": "acoustic meditative", "african": "ethnic latin", "percussion": "ethnic latin", "drums": "ethnic pop-funk", "funky": "pop-funk jazz-funk", "elegant": "jazz symphony", "luxury": "jazz lo-fi", "epic": "soundtrack symphony", "cinematic": "soundtrack", "guitar": "acoustic folk", "piano": "ballad jazz", "playful": "pop-funk bluegrass", "modern": "lo-fi house", "tech": "electronic house", "afrobeat": "ethnic pop-funk", "chill": "lo-fi acoustic"}
def audionautix(words):
    """Jason Shaw: real guitar, banjo, piano, bass, drums. Every page fetched once, politely (site asks for 3 s between pages)."""
    want = []
    for w in words: want += [g for g in GENRES if w in g] + NEAR.get(w, "").split()
    want = list(dict.fromkeys(want or ["acoustic", "pop-funk"]))[:3]; res = {}
    def page(g):
        time.sleep(0 if not any(C.glob("anx_*")) else 3); h = get("https://audionautix.com/free-music/" + g).decode("utf8", "ignore"); rows = []
        for b in re.split(r"<h3>", h)[1:]:
            t = re.match(r"(.*?)\s*\((\d+:\d+)\)</h3>", b, re.S); m = re.search(r'href="/(Music/[^"]+\.mp3)"', b); f = re.findall(r'<a href="[^"]*">\s*([^<]+?)\s*</a></td>', b)
            if t and m: rows.append([re.sub("<[^>]+>", "", t[1]).strip(), t[2], f[1] if len(f) > 1 else "", f[2] if len(f) > 2 else "", m[1]])
        return rows
    for g in want:
        for t, L, tempo, mood, u in cached(f"anx_{g.strip('/')}.json", lambda: page(g)):
            s = 2 * sum(w in (mood + " " + t).lower() for w in words) + (want[0] == g); res[u] = (s, f"{t} by Jason Shaw | {tempo} tempo | {L} | {mood} | {g.strip('/')}", "https://audionautix.com/" + urllib.parse.quote(u), f'"{t}" by Jason Shaw (audionautix.com), CC BY 4.0')
    return list(res.values())
def ccmixter(words, lo, hi):
    """Musicians' own recordings. The best place for real played guitar, percussion, ukulele, jazz."""
    res = {}; VOX = re.compile(r"vocals|acappella|acapella|rap|spoken|female|singing|,male")
    def q(tags):
        try: return jget("https://ccmixter.org/api/query?" + urllib.parse.urlencode({"tags": "instrumental," + tags, "lic": "by", "limit": 30, "f": "json", "sort": "rank"}))
        except Exception: return []
    with ThreadPoolExecutor(4) as ex: packs = list(ex.map(q, words[:6]))
    for p in (x for r in packs for x in r):
        L = p.get("license_url", ""); b = str(p["upload_extra"].get("bpm") or ""); bpm = float(b) if b.replace(".", "").isdigit() and float(b) < 300 else 0; tg = "," + p["upload_tags"]
        mp = [f for f in p["files"] if f["download_url"].endswith(".mp3")]
        if not re.search(r"licenses/by/", L) or VOX.search(tg.lower()) or not mp or (bpm and not lo <= bpm <= hi): continue
        s = 2 * sum(w in tg.lower() + p["upload_name"].lower() for w in words) + min(3, (p.get("upload_num_scores") or 0) / 12) + ("in_video" in tg)
        res[p["upload_id"]] = (s, f"{p['upload_name']} by {p['user_real_name']} | {bpm:.0f} bpm | {mp[0]['file_format_info'].get('ps', '?')} | {tg.strip(',')[:90]}", mp[0]["download_url"], f"\"{p['upload_name']}\" by {p['user_real_name']}, CC {p['license_name']}, {p['file_page_url']}")
    return list(res.values())
def openverse(q, cat=""):
    try: d = jget("https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode({"q": q, "license": "cc0,by", "page_size": 15}))
    except Exception as e: print("  (Openverse unavailable right now:", str(e)[:60] + ")"); return []
    return [(1, f"{r['title']} by {r['creator']} | {(r.get('duration') or 0) / 1000:.0f}s | {r['source']}", r["url"], f"\"{r['title']}\" by {r['creator']}, CC {r['license'].upper()} {r.get('license_version') or ''}, {r['foreign_landing_url']}") for r in d["results"]]
def studio_index():
    ids = [x["identifier"] for x in jget("https://archive.org/advancedsearch.php?q=" + urllib.parse.quote("identifier:(Red_Library_* OR GOLD_TAPE*) AND licenseurl:*zero*") + "&fl[]=identifier&rows=200&output=json")["response"]["docs"]]
    def one(i):
        try: return [[i, f["name"], f.get("length", "?")] for f in jget("https://archive.org/metadata/" + i)["files"] if f["name"].lower().endswith(".mp3")]
        except Exception: return []
    with ThreadPoolExecutor(12) as ex: return [x for r in ex.map(one, ids) for x in r]
def show(rows, n):
    for s, d, u, c in sorted(rows, key=lambda r: -r[0])[:n]: print(f"- {d}\n    {u}\n    credit: {c}")
if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    if a[0] == "music":
        words = [w for w in re.findall(r"[a-z]+", a[1].lower()) if len(w) > 2]; lo, hi = map(float, opt(a, "--bpm", "0-400").split("-")); n = int(opt(a, "--n", 12)); rows = []
        for name, fn in (("Audionautix (real instruments, direct download)", lambda: audionautix(words)), ("ccMixter (real players; the site blocks `get`, so the user downloads from the page in the credit line)", lambda: ccmixter(words, lo, hi)), ("Incompetech (huge, but often sampled instruments)", lambda: incompetech(words, lo, hi)), ("Openverse", lambda: openverse(a[1] + " instrumental"))):
            try: r = fn()
            except Exception as e: print(f"({name} unavailable: {str(e)[:60]})"); continue
            print(f"\n## {name}"); show(r, max(4, n // 2))
    elif a[0] == "sfx":
        kit = Path(__file__).resolve().parent.parent / "assets/sfx"; print("Built-in kit (use the name directly in sound.json):", ", ".join(sorted(p.stem for p in kit.glob("*.mp3"))))
        words = re.findall(r"[a-z]+", a[1].lower()); rows = []
        for i, f, L in cached("studio_sfx.json", studio_index):
            s = sum(w in f.lower() for w in words)
            if s: rows.append((s, f"{f[:-4]} | {L}", f"https://archive.org/download/{i}/{urllib.parse.quote(f)}", "USC Optical Sound Effects Library (archive.org), CC0"))
        print("\n## Studio foley, CC0 (long takes: cut one hit with ffmpeg -ss/-t)"); show(rows, 12); print("\n## Openverse"); show(openverse(a[1]), 8)
    elif a[0] == "get":
        film = Path(a[2]); d = film / "audio/src"; d.mkdir(parents=True, exist_ok=True); ext = re.search(r"\.(mp3|wav|ogg|flac|m4a)", a[1].lower()); p = d / (a[3] + (ext[0] if ext else ".mp3")); b = get(a[1], 120)
        if b[:1] == b"<" or len(b) < 2000: sys.exit("That link gave a web page, not a sound. Pick another.")
        p.write_bytes(b); cr = film / "CREDITS.md"; line = f"- {a[3]}: {opt(a, '--credit', 'SOURCE MISSING ' + a[1])}\n"; old = cr.read_text() if cr.exists() else "# Sound and picture credits\n"
        if line not in old: cr.write_text(old + line)
        print("saved", p, len(b) // 1024, "KB")
