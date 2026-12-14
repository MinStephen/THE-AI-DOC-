import subprocess, json
O='/tmp/claude-0/s/676519686802/scratchpad/edit2/'
T=json.load(open(O+'data2.json'))['total']
subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-framerate','30','-i',O+'cmp_bg.png','-i',O+'before_track.mkv','-i',O+'after_v2_no_sfx.mp4',
 '-filter_complex','[0:v]format=yuv420p[bg];[1:v]setpts=PTS-STARTPTS[b];[2:v]scale=928:522:flags=lanczos,setsar=1[a];[bg][b]overlay=16:350[x];[x][a]overlay=976:350,format=yuv420p[v]',
 '-map','[v]','-map','2:a','-t',f'{T:.3f}','-c:v','libx264','-crf','17','-preset','slow','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',O+'before_after_side_by_side.mp4'],check=True)
print('ok')
