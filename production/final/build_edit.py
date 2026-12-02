# Edit: 5 Gemini clips -> one film. Picture cuts are placed inside each audio crossfade so sound stays in sync.
import subprocess, glob
U = "/root/.claude/uploads/0c9fc12a-e877-5c7e-974c-0f65f6e90828"; S = "/tmp/claude-0/-home-user-Clalit-2026/0c9fc12a-e877-5c7e-974c-0f65f6e90828/scratchpad"
order = ['e508fd0c', '77eb43bd', 'dbe8625a', '00cad4bc', '03ef0988']
files = [glob.glob(f"{U}/{n}*.mp4")[0] for n in order]
L = 10.0267        # clip length
F = 1 / 24
# per seam: picture out-point of A, in-point of B, picture transition (type, seconds)
seams = [
    (9.60, 0.40, 'fade', 4 * F),      # data center -> same data center: match cut, 4-frame blend
    (9.60, 0.40, 'fade', 4 * F),      # airport -> same airport: match cut
    (9.45, 0.50, 'fade', F),          # seat (drink) -> plane over the coast: straight cut
    (9.62, 0.40, 'fade', 0.30),       # push into the compound doorway -> server room
]
ZOOM_LEN = 1.0     # seconds of push-in before seam 4
XE, END = 1.0, 10.0
# timeline
starts = [0.0]; cuts = []
for k, (ao, bi, _, _) in enumerate(seams):
    T = starts[k] + ao; cuts.append(T); starts.append(T - bi)
ins = [0.0] + [s[1] for s in seams]; outs = [s[0] for s in seams] + [L]
inp = []
for f in files: inp += ['-i', f]
inp += ['-framerate', '24', '-i', f'{S}/end/f%05d.png', '-i', files[4]]
fc = []
for i in range(5):
    pad_in = seams[i - 1][3] / 2 if i > 0 else 0          # picture handles for dissolves
    pad_out = seams[i][3] / 2 if i < 4 else 0
    a, b = ins[i] - pad_in, outs[i] + pad_out
    chain = f"[{i}:v]trim={a:.4f}:{b:.4f},setpts=PTS-STARTPTS"
    if i == 3:   # push-in toward the doorway (door centre ~ 0.504, 0.50 of frame)
        z0 = (b - a) - pad_out - ZOOM_LEN
        z = f"(1+2.6*pow(max(0\\,(t-{z0:.3f})/{ZOOM_LEN})\\,2.4))"
        chain += f",scale=w='trunc(1920*{z}/2)*2':h='trunc(1080*{z}/2)*2':eval=frame:flags=bicubic,crop=1920:1080:x='(iw-1920)*0.504':y='(ih-1080)*0.50'"
    else:
        chain += ",scale=1920:1080:flags=lanczos"
    chain += f",unsharp=5:5:0.6,fps=24,setsar=1,format=yuv420p[v{i}]"
    fc.append(chain)
fc.append("[5:v]fps=24,setsar=1,format=yuv420p[v5]")
prev = 'v0'; dur = outs[0] + seams[0][3] / 2
for i in range(1, 5):
    d = seams[i - 1][3]; off = dur - d
    fc.append(f"[{prev}][v{i}]xfade=transition={seams[i-1][2]}:duration={d:.4f}:offset={off:.4f}[x{i}]")
    seglen = (outs[i] - ins[i]) + d / 2 + (seams[i][3] / 2 if i < 4 else 0)
    dur = off + seglen; prev = f'x{i}'
off = dur - XE
fc.append(f"[{prev}][v5]xfade=transition=fadewhite:duration={XE}:offset={off:.4f}[vout]")
total = off + END
# audio: each clip's full sound, placed at its sync position, faded across the overlaps
amix = []
for i in range(5):
    ov_in = (starts[i - 1] + L - starts[i]) if i > 0 else 0
    ov_out = (starts[i] + L - starts[i + 1]) if i < 4 else XE
    ch = f"[{i}:a]atrim=0:{L},asetpts=PTS-STARTPTS,aresample=48000"
    if ov_in: ch += f",afade=t=in:d={ov_in:.3f}:curve=qsin"
    ch += f",afade=t=out:st={L-ov_out:.3f}:d={ov_out:.3f}:curve=qsin,adelay={int(starts[i]*1000)}:all=1[a{i}]"
    fc.append(ch); amix.append(f"[a{i}]")
# end-card sound: celebration ambience looped, entering as clip 5 fades
tail_len = END + XE
fc.append("[6:a]atrim=5.5:10,asetpts=PTS-STARTPTS,aresample=48000,asplit=3[t1][t2][t3]")
fc.append(f"[t1][t2]acrossfade=d=0.6[t12];[t12][t3]acrossfade=d=0.6,atrim=0:{tail_len:.2f},afade=t=in:d={XE}:curve=qsin,afade=t=out:st={tail_len-3.5:.2f}:d=3.5,adelay={int((starts[4]+L-XE)*1000)}:all=1[tail]")
amix.append('[tail]')
fc.append(f"{''.join(amix)}amix=inputs={len(amix)}:normalize=0:dropout_transition=0,atrim=0:{total:.3f},loudnorm=I=-16:TP=-1.5:LRA=11[aout]")
print('starts', [round(s, 3) for s in starts], 'cuts', [round(c, 3) for c in cuts], 'total', round(total, 3))
cmd = ['ffmpeg', '-y', '-v', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-r', '24',
       '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{total:.3f}', 'final/Clalit_Mission_Landing_Zone.mp4']
subprocess.run(cmd, check=True)
