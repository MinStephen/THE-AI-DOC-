# list Mixkit search results: id, w x h of thumb, title
import re, sys, subprocess, html
for slug in sys.argv[1:]:
    h = subprocess.run(['curl', '-s', '-m', '30', '-A', 'Mozilla/5.0', f'https://mixkit.co/free-stock-video/{slug}/'], capture_output=True, text=True).stdout
    cards = re.findall(r'data-item-grid--video-player-item-id-value="(\d+)".*?alt="([^"]*)" width="(\d+)" height="(\d+)"', h, re.S)
    print(f'== {slug}: {len(cards)}')
    for i, t, w, hh in cards[:18]:
        print(f'  {i:>6} {"V" if int(hh) > int(w) else "H"} {html.unescape(t)[:80]}')
