import numpy as np, wave, sys
SR=44100; DUR=24.0; N=int(SR*DUR)
L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(3)
def midi(m): return 440*2**((m-69)/12)
def add(sig,t,pan=0.0,gain=1.0):
    i=int(t*SR); n=min(len(sig),N-i)
    if n<=0: return
    L[i:i+n]+=sig[:n]*gain*(1-pan)*0.5*2**0.5; R[i:i+n]+=sig[:n]*gain*(1+pan)*0.5*2**0.5
def env(n,a,d,s=0.0,rel=None):
    t=np.arange(n)/SR; e=np.minimum(t/a,1.0)*np.exp(-np.maximum(t-a,0)/d); return e*(1-s)+s*np.minimum(t/a,1)
def kick(g=1.0):
    n=int(.45*SR); t=np.arange(n)/SR; f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)*g
def hat(g=.25):
    n=int(.06*SR); x=rng.standard_normal(n); x=np.diff(np.concatenate([[0],x])); return x*np.exp(-np.arange(n)/SR*70)*g
def pluck(m,dur=.25,g=.18):
    n=int(dur*SR); t=np.arange(n)/SR; f=midi(m)
    x=(2*((t*f)%1)-1)*.6+np.sin(2*np.pi*f*t)*.4
    return x*np.exp(-t*9)*g
def pad(ms,dur,g=.10):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for m in ms:
        for det in (-.12,.11):
            f=midi(m)*2**(det/12); x+=np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)
    a=np.minimum(t/.6,1)*np.minimum((dur-t)/.5,1); return x/len(ms)*a*g
def bell(m,g=.18,dur=1.6):
    n=int(dur*SR); t=np.arange(n)/SR; f=midi(m); mod=np.sin(2*np.pi*f*3.5*t)*f*2*np.exp(-t*3)
    return np.sin(2*np.pi*f*t+mod/f)*np.exp(-t*3.2)*g
def riser(dur,g=.22):
    n=int(dur*SR); t=np.arange(n)/SR; x=rng.standard_normal(n)
    # sweep a crude band via moving average of decreasing length
    out=np.zeros(n); seg=n//24
    for k in range(24):
        w=max(1,int(40-k*1.6)); s=x[k*seg:(k+1)*seg]; out[k*seg:(k+1)*seg]=np.convolve(s,np.ones(w)/w,'same')
    return out*(t/dur)**2*g*3
def impact(g=.9):
    k=kick(g); n=int(1.6*SR); t=np.arange(n)/SR; boom=np.sin(2*np.pi*42*t)*np.exp(-t*2.5)*g*.6
    noise=rng.standard_normal(n)*np.exp(-t*4)*.08*g; out=boom+noise; out[:len(k)]+=k; return out
bars=[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]   # D – Bm – G – A
beat=.5
# pad the whole way (gold section darker: D minor colour)
for b in range(12):
    t=b*2.0; ch=bars[b%4]
    if 16.6<=t<20: ch=[50,53,57]
    add(pad([c-12 for c in ch]+[ch[0]],2.05,.11 if t<3 else .14),t)
# intro: soft pulse 0-3 + riser into logo
for i in range(6): add(kick(.35),i*beat)
add(riser(1.0),2.0)
add(impact(.8),3.0)
add(bell(81,.12),3.0,.2); add(bell(86,.10),3.12,-.2)
# groove 3–16.6s and 20–24s
for i in range(int(3/beat),int(24/beat)):
    t=i*beat
    if 16.6<=t<20.2: continue
    add(kick(.75 if t>=20.2 else .6),t)
    if t>=6.5: add(hat(.18),t+beat/2,.3)
    ch=bars[int(t//2)%4]
    for j,c in enumerate([ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12]):
        tt=t+j*beat/4
        if tt<24: add(pluck(c,.22,.07),tt,(-1)**j*.3)
# world reveals: soft whoosh + bell each 1.45s
for i in range(4): add(riser(.35,.1),6.6+i*1.45-.35); add(bell(76+[0,2,4,7][i],.10),6.6+i*1.45)
# answers appear
for i in range(4): add(pluck(74+i*2,.2,.10),13.1+i*.22)
# lock (gold) tension: low drone + stop
n=int(.8*SR); tt=np.arange(n)/SR; add(np.sin(2*np.pi*midi(38)*tt)*np.minimum(tt/.05,1)*np.exp(-tt*1.5)*.35,14.6)
# correct!
for j,m in enumerate([72,76,79,84,88]): add(bell(m,.13),15.4+j*.06,(-1)**j*.25)
add(impact(.6),15.4)
# million: riser, digits tick, big chord
add(riser(.9,.25),16.7)
add(impact(1.0),17.5)
for i in range(9): add(pluck(81+(i%3)*2,.12,.10),17.5+i*.1)
n=int(2.6*SR); tt=np.arange(n)/SR
for m in (38,45,50,57,62): add(np.sin(2*np.pi*midi(m)*tt)*np.minimum(tt/.3,1)*np.exp(-tt*.8)*.07,17.5)
add(bell(86,.12),18.6); add(bell(93,.08),18.75)
# CTA hit
add(riser(.8,.22),19.4)
add(impact(1.0),20.2)
for j,m in enumerate([62,66,69,74,78,81]): add(bell(m,.10),20.2+j*.07,(-1)**j*.2)
# master: soft clip, fade, normalize
mix=np.stack([L,R],1)
fade=np.ones(N); fl=int(1.6*SR); fade[-fl:]=np.linspace(1,0,fl); fi=int(.05*SR); fade[:fi]=np.linspace(0,1,fi)
mix*=fade[:,None]; mix=np.tanh(mix*1.2); mix/=np.max(np.abs(mix))*1.12
pcm=(mix*32767).astype('<i2')
with wave.open(sys.argv[1],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('music ok', DUR,'s')
