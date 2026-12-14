"""Download chosen Freesound music, read exact licence + tags from each sound page, measure loudness & BPM."""
import json, re, subprocess, sys, time, html
UA = 'ClaudeCodeEditTest/0.1 (https://claude.ai/code; single file download) curl/8.5'
cands = {r['id']: r for r in json.load(open(sys.argv[1]))}
PICK = [  # id, mood
 (560446,'upbeat'),(655615,'upbeat'),(666720,'upbeat'),(320089,'upbeat'),(520192,'upbeat'),(512340,'upbeat'),
 (542939,'funky'),(476069,'funky'),(624874,'funky'),(514988,'funky'),(564001,'jazz'),
 (524308,'corporate'),(746677,'corporate'),(561190,'corporate'),
 (609209,'lofi'),(264081,'lofi'),(584430,'lofi'),(817498,'lofi'),(621177,'lofi'),(820076,'lofi'),
 (482327,'trap'),(799181,'trap'),(404027,'hiphop'),(510946,'hiphop'),
 (384468,'electronic'),(607304,'electronic'),(554256,'electronic'),(251461,'gaming'),
 (353773,'epic'),(384202,'cinematic'),(353156,'cinematic'),
 (263998,'suspense'),(389552,'suspense'),(387223,'suspense'),(713155,'documentary'),(639585,'documentary'),
 (110216,'sad'),(413732,'sad'),
 (156592,'comedy'),(686020,'comedy'),(369148,'comedy'),
]
LICNAME = {'zero/1.0':'CC0 1.0','by/4.0':'CC BY 4.0','by/3.0':'CC BY 3.0'}
def slug(s):
    s = re.sub(r'\.(wav|aif|aiff|mp3|flac|m4a)$', '', s, flags=re.I)
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:36]
def meas(p):
    r = subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); return float(i[-1]) if i else None
out = []
for sid, mood in PICK:
    c = cands[sid]
    pg = subprocess.run(['curl','-s','-m','30','-A',UA,'https://freesound.org/people/%s/sounds/%d/'%(c['user'],sid)],capture_output=True,text=True).stdout
    lic = re.findall(r'creativecommons\.org/(?:licenses|publicdomain)/([a-z-]+/[\d.]+)/', pg)
    lic = LICNAME.get(lic[0], lic[0]) if lic else '?'
    tags = sorted(set(t.lower() for t in re.findall(r'/browse/tags/([^/"?]+)', pg)))[:12]
    bpm = re.search(r'(\d{2,3})\s*bpm', c['title']+' '+' '.join(tags), re.I)
    name = '%s_%s_%d.mp3' % (mood, slug(c['title']), sid)
    subprocess.run(['curl','-s','-f','-m','120','-A',UA,'-o','music/'+name,c['preview']],check=True)
    out.append(dict(file=name, mood=mood, title=c['title'], author=c['user'], duration=c['duration'],
        downloads=c['downloads'], license=lic, tags=tags, bpm=int(bpm.group(1)) if bpm else None,
        source='https://freesound.org/people/%s/sounds/%d/'%(c['user'],sid), lufs=meas('music/'+name)))
    print(lic, mood, c['title'][:40], c['duration'], flush=True); time.sleep(1)
json.dump(out, open(sys.argv[2],'w'), indent=1)
