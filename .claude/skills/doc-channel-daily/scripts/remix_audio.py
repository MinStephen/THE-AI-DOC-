#!/usr/bin/env python3
"""Re-mix a Hybrid film's audio offline (vo + bed + sfx list -> stereo 48 kHz wav), and check the sfx.

Use it to fix or A/B the sound without re-rendering the picture: mux the new mix onto the old video
with `ffmpeg -i master.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy ...` and the usual master chain.
It matches the Remotion render (correlation 0.99 on the Pyramids film).

Export the sfx list from props.ts (run inside the build, so `remotion` resolves):
  node_modules/.bin/esbuild src/props.ts --bundle --platform=node --format=cjs --outfile=_p.cjs \
    --external:remotion --external:react
  node -e "const f=require('./_p.cjs').filmProps; require('fs').writeFileSync('sfx.json',
    JSON.stringify({duration:f.duration,sfx:f.sfx}))"
Then:
  remix_audio.py --public public --sfx sfx.json --report          # sfx coverage and level vs voice
  remix_audio.py --public public --sfx sfx.json --keep stamp,whip --sfx-gain 0.5 -o mix.wav

--report fails the film (exit 1) when effects sound in more than 15% of it or their loud moments are
louder than the narration (and warns above -4 dB): that density of synthetic paper/tape/whoosh noise is what a
viewer called "terrible sound" on the Pyramids film (42% coverage, effects up to 4 dB OVER the voice).
"""
import json, subprocess, sys, argparse
import numpy as np

SR = 48000


def load(p, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).T.astype(np.float64)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--public', required=True)
    ap.add_argument('--sfx', required=True, help='json {duration, sfx:[{src,at,volume}]}')
    ap.add_argument('--bed', default=None, help='override bed path')
    ap.add_argument('--vo', default=None)
    ap.add_argument('--keep', default=None, help='comma list of sfx names to keep (default all)')
    ap.add_argument('--sfx-gain', type=float, default=1.0)
    ap.add_argument('--stem', choices=['mix', 'sfx', 'vo', 'bed'], default='mix')
    ap.add_argument('--report', action='store_true', help='measure sfx coverage and level vs voice')
    ap.add_argument('-o', default=None)
    a = ap.parse_args()
    js = json.load(open(a.sfx))
    n = int(js['duration'] * SR)
    out = np.zeros((2, n + SR))
    keep = set(a.keep.split(',')) if a.keep is not None else None
    cache = {}
    if a.stem in ('mix', 'vo'):
        vo = load(a.vo or f"{a.public}/vo/vo.wav")
        out[:, :min(n, vo.shape[1])] += vo[:, :n]
    if a.stem in ('mix', 'bed'):
        bed = load(a.bed or f"{a.public}/music/bed.wav")
        out[:, :min(n, bed.shape[1])] += bed[:, :n]
    if a.stem in ('mix', 'sfx'):
        for s in js['sfx']:
            name = s['src'].split('/')[-1].rsplit('.', 1)[0]
            if keep is not None and name not in keep:
                continue
            if s['src'] not in cache:
                cache[s['src']] = load(f"{a.public}/{s['src']}")
            x = cache[s['src']] * s.get('volume', 0.5) * a.sfx_gain
            i = int(round(s['at'] * 30)) * SR // 30  # Sequence from = frame
            j = min(out.shape[1], i + x.shape[1])
            out[:, i:j] += x[:, :j - i]
    out = out[:, :n]
    if a.report:
        return report(a, js, keep)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-c:a', 'pcm_s24le', a.o], input=out.T.astype(np.float32).tobytes(), check=True)
    print(a.o, 'peak %.1f dBFS' % (20 * np.log10(np.abs(out).max() + 1e-12)))


def report(a, js, keep):
    vo = load(a.vo or f"{a.public}/vo/vo.wav").mean(0)
    n = int(js['duration'] * SR)
    sfx = np.zeros(n + SR)
    cache = {}
    count = 0
    for s in js['sfx']:
        name = s['src'].split('/')[-1].rsplit('.', 1)[0]
        if keep is not None and name not in keep:
            continue
        if s['src'] not in cache:
            cache[s['src']] = load(f"{a.public}/{s['src']}").mean(0)
        x = cache[s['src']] * s.get('volume', 0.5) * a.sfx_gain
        i = int(round(s['at'] * 30)) * SR // 30
        j = min(len(sfx), i + len(x))
        sfx[i:j] += x[:j - i]
        count += 1
    hop = SR // 10

    def env(x):
        x = x[:len(x) // hop * hop].reshape(-1, hop)
        return 20 * np.log10(np.sqrt((x ** 2).mean(1)) + 1e-9)
    ev, es = env(vo), env(sfx[:n])
    m = min(len(ev), len(es))
    ev, es = ev[:m], es[:m]
    vref = float(np.median(ev[ev > -40])) if (ev > -40).any() else -20.0
    hit = es > -55
    cover = 100 * hit.mean()
    loud = float(np.percentile(es[hit], 90) - vref) if hit.any() else -99.0
    per_min = count / (js['duration'] / 60)
    print(f"sfx: {count} sounds ({per_min:.0f}/min), audible in {cover:.0f}% of the film, "
          f"loud moments {loud:+.1f} dB vs the voice")
    ok = cover <= 15 and loud <= 0
    if not ok:
        print('FAIL: too many or too loud effects; keep stamps and act whips, gain about 0.5')
    elif loud > -4:
        print('WARN: the loud hits sit close to the voice; fine for a few stamps, lower them if they cover words')
    else:
        print('OK')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
