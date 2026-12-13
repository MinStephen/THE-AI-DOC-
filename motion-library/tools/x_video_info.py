# usage: python3 x_video_info.py user/statusid [user/statusid ...]
# Prints views, video length and size for X posts, via api.fxtwitter.com
import json,sys,urllib.request
for s in sys.argv[1:]:
    u,i=s.split('/')
    try:
        d=json.load(urllib.request.urlopen(f"https://api.fxtwitter.com/{u}/status/{i}",timeout=30))['tweet']
    except Exception as e:
        print(s,"ERR",e);continue
    vs=(d.get('media') or {}).get('videos') or []
    print(s,"views",d.get('views'),"| videos:",[(round(v.get('duration',0)),v.get('width'),v.get('height')) for v in vs],"|",d.get('text','')[:80].replace('\n',' '))
