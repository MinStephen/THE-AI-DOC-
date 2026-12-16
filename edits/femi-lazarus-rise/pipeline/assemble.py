# Picture: A-roll (padded under the end card) + overlay frames. Sound: cleaned voice + music bed ducked under the voice. No SFX (talking-head rule).
import json, subprocess
d = json.load(open('data.json')); T = d['total']; E = d['ev']
end0 = d['caps'][-1][1] + .15
M = '/home/user/THE-AI-DOC-/motion-library/site/audio/music/cinematic_slow-cinematic-music_384202.mp3'
fc = [f"[0:v]tpad=stop_mode=clone:stop_duration=3,trim=0:{T:.3f},vignette=angle=0.45[v0]",
      "[1:v]format=rgba[ov]", "[v0][ov]overlay=0:0:format=auto,format=yuv420p[vout]",
      "[0:a]highpass=f=80,afftdn=nr=10:nf=-38,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3dB,equalizer=f=3000:t=q:w=1.2:g=2,"
      f"apad=whole_dur={T:.3f},asplit=2[vo][key]",
      f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{T:.3f},"
      f"volume='if(gte(t,{end0:.2f}),{10 ** (-11 / 20):.4f},{10 ** (-20 / 20):.4f})':eval=frame,afade=t=in:d=0.6,afade=t=out:st={T - 1.0:.2f}:d=1.0[mus]",
      "[mus][key]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=350[duck]",
      "[vo][duck]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[aout]"]
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', 'base.mkv', '-framerate', '30', '-i', 'ovf/f_%05d.png', '-i', M,
                '-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]', '-t', f'{T:.3f}',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
                '-movflags', '+faststart', 'femi_lazarus_after.mp4'], check=True)
print('ok')
