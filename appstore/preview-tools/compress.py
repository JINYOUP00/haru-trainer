"""Shorten idle stretches of a simulator recording and export an App Store preview mp4.
usage: compress.py in.mov out.mp4 [--hold 1.4] [--start 1.0] [--end 2.5]"""
import subprocess, sys, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--hold', type=float, default=1.4); ap.add_argument('--start', type=float, default=1.0)
ap.add_argument('--end', type=float, default=2.5); ap.add_argument('--thr', type=float, default=0.6)
ap.add_argument('--size', default='886x1920'); ap.add_argument('--ff', default='ffmpeg')
a = ap.parse_args()
FPS = 20; W, H = 66, 144
raw = subprocess.run([a.ff, '-v', 'error', '-i', a.src, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
mask = np.ones((H, W), bool); mask[:int(H*.06)] = False; mask[:int(H*.2), int(W*.75):] = False
d = np.array([0] + [np.abs(fr[i]-fr[i-1])[mask].mean() for i in range(1, len(fr))])
act = d > a.thr
n = len(fr); T = n / FPS
# grow active a bit so animations keep their tails
grow = np.convolve(act.astype(int), np.ones(5, int), 'same') > 0
segs = []; i = 0
while i < n:
    j = i
    while j < n and grow[j] == grow[i]: j += 1
    t0, t1 = i/FPS, j/FPS
    if grow[i]: segs.append((t0, t1))
    else:
        cap = a.start if i == 0 else (a.end if j == n else a.hold)
        if i == 0: segs.append((max(t0, t1-cap), t1))
        else: segs.append((t0, min(t1, t0+cap)))
    i = j
tot = sum(b-a_ for a_, b in segs)
print('segments', [(round(x,2), round(y,2)) for x, y in segs], 'total', round(tot,2))
w, h = a.size.split('x')
parts = ''.join(f'[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{k}];' for k, (s, e) in enumerate(segs))
fc = parts + ''.join(f'[v{k}]' for k in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=0,fps=30,scale={w}:-2:flags=lanczos,crop={w}:{h},setsar=1,format=yuv420p[v]'
subprocess.run([a.ff, '-v', 'error', '-y', '-i', a.src, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex', fc,
                '-map', '[v]', '-map', '1:a', '-shortest', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-b:v', '10M', '-minrate', '10M',
                '-maxrate', '10M', '-bufsize', '10M', '-x264-params', 'nal-hrd=cbr', '-r', '30', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', a.out], check=True)
print('wrote', a.out)
