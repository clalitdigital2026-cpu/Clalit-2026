// Central Sound Manager. All music & SFX are synthesized live with the Web Audio API (original material,
// no copyrighted cues). Any cue can be replaced by a licensed audio file via `soundManager.useSample()`.

export type Mood = 'off' | 'attract' | 'intro' | 'easy' | 'medium' | 'hard' | 'million' | 'win';
export type Sfx =
  | 'click' | 'whoosh' | 'rouletteTick' | 'reveal' | 'countdown' | 'countdownGo' | 'questionIn' | 'answerIn'
  | 'tick' | 'heartbeat' | 'lock' | 'correct' | 'wrong' | 'ladderUp' | 'levelUp' | 'millionSting' | 'winFanfare'
  | 'record' | 'firstPlace' | 'gameOver' | 'start' | 'type';

const N = (semi: number) => 440 * Math.pow(2, (semi - 9) / 12); // semitone offset from C4 → Hz (C4 = 0)
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface MoodDef {
  bpm: number;
  bars: number[][]; // chord (midi notes) per bar
  step: (ctx: Ctx, step: number, bar: number[], t: number, barIndex: number) => void;
}
interface Ctx {
  sm: SoundManager;
  out: AudioNode;
  intensity: number;
}

class SoundManager {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private noiseBuf!: AudioBuffer;
  private samples = new Map<string, AudioBuffer>();
  private pendingSamples = new Map<string, string>();

  private musicVol = 0.55;
  private sfxVol = 0.8;
  private muted = false;
  private mood: Mood = 'off';
  private moodGain: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private stepIdx = 0;
  private intensity = 0;
  private duckGain!: GainNode;
  enabled = true;

  /** Must be called from a user gesture (browser autoplay rules). Safe to call many times. */
  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) this.build();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  get unlocked() { return !!this.ctx && this.ctx.state === 'running'; }

  private build() {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC({ latencyHint: 'interactive' });
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(comp).connect(ctx.destination);
    this.duckGain = ctx.createGain();
    this.duckGain.connect(this.master);
    this.musicBus = ctx.createGain(); this.musicBus.gain.value = this.musicVol * 0.55; this.musicBus.connect(this.duckGain);
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxVol; this.sfxBus.connect(this.master);
    // reverb
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(2.6, 2.2);
    this.reverbSend = ctx.createGain(); this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(this.reverb).connect(this.master);
    // noise
    const len = ctx.sampleRate * 1.5;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.pendingSamples.forEach((url, name) => this.loadSample(name, url));
    if (this.mood !== 'off') { const m = this.mood; this.mood = 'off'; this.setMood(m); }
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  // ---------------- volume ----------------
  setVolumes(music: number, sfx: number) {
    this.musicVol = music; this.sfxVol = sfx;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(music * 0.55, t, 0.1);
    this.sfxBus.gain.setTargetAtTime(sfx, t, 0.1);
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }
  isMuted() { return this.muted; }

  /** Lower the music briefly (e.g. while an answer is revealed). */
  duck(amount = 0.25, seconds = 1.5) {
    if (!this.ctx) return;
    const g = this.duckGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(amount, t, 0.05);
    g.setTargetAtTime(1, t + seconds, 0.4);
  }

  // ---------------- samples (swap-in infrastructure) ----------------
  /** Replace a synthesized cue (Sfx name or `music:<mood>`) with an audio file. */
  useSample(name: Sfx | `music:${Mood}`, url: string) {
    this.pendingSamples.set(name, url);
    if (this.ctx) this.loadSample(name, url);
  }
  private async loadSample(name: string, url: string) {
    try {
      const res = await fetch(url);
      const buf = await this.ctx!.decodeAudioData(await res.arrayBuffer());
      this.samples.set(name, buf);
    } catch (e) { console.warn('sample failed', name, e); }
  }
  private playSample(name: string, dest: AudioNode, loop = false) {
    const buf = this.samples.get(name);
    if (!buf || !this.ctx) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = loop; src.connect(dest); src.start();
    return src;
  }

  // ---------------- primitives ----------------
  private env(g: GainNode, t: number, a: number, peak: number, d: number, s = 0.0001) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(s, 0.0001), t + a + d);
  }
  osc(type: OscillatorType, f: number, t: number, dur: number, peak: number, out: AudioNode, opts: { a?: number; detune?: number; glide?: number; rev?: number; filter?: number; q?: number } = {}) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.detune) o.detune.value = opts.detune;
    if (opts.glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.glide), t + dur);
    const g = ctx.createGain();
    this.env(g, t, opts.a ?? 0.005, peak, dur);
    let node: AudioNode = o;
    if (opts.filter) {
      const f2 = ctx.createBiquadFilter();
      f2.type = 'lowpass'; f2.frequency.value = opts.filter; f2.Q.value = opts.q ?? 0.7;
      o.connect(f2); node = f2;
    }
    node.connect(g).connect(out);
    if (opts.rev) { const s = ctx.createGain(); s.gain.value = opts.rev; g.connect(s).connect(this.reverbSend); }
    o.start(t); o.stop(t + (opts.a ?? 0.005) + dur + 0.05);
  }
  noise(t: number, dur: number, peak: number, out: AudioNode, type: BiquadFilterType = 'highpass', freq = 6000, q = 0.7, sweepTo?: number, rev = 0) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain(); this.env(g, t, Math.min(0.01, dur / 3), peak, dur);
    src.connect(f).connect(g).connect(out);
    if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverbSend); }
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  kick(t: number, peak: number, out: AudioNode, low = 45) {
    this.osc('sine', 150, t, 0.32, peak, out, { glide: low });
  }
  pad(notes: number[], t: number, dur: number, peak: number, out: AudioNode, cutoff = 1800, rev = 0.6) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + Math.min(0.8, dur * 0.4));
    g.gain.setValueAtTime(peak, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    f.connect(g).connect(out);
    const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverbSend);
    for (const n of notes) for (const det of [-7, 6]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.value = midi(n); o.detune.value = det;
      const og = ctx.createGain(); og.gain.value = 0.18 / notes.length;
      o.connect(og).connect(f); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  bell(f: number, t: number, peak: number, out: AudioNode, dur = 1.2, rev = 0.5) {
    const ctx = this.ctx!;
    const car = ctx.createOscillator(); car.frequency.value = f;
    const mod = ctx.createOscillator(); mod.frequency.value = f * 3.5;
    const mg = ctx.createGain(); mg.gain.setValueAtTime(f * 2, t); mg.gain.exponentialRampToValueAtTime(1, t + dur);
    mod.connect(mg).connect(car.frequency);
    const g = ctx.createGain(); this.env(g, t, 0.003, peak, dur);
    car.connect(g).connect(out);
    const s = ctx.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverbSend);
    car.start(t); mod.start(t); car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1);
  }

  // ---------------- music ----------------
  setIntensity(x: number) { this.intensity = Math.max(0, Math.min(1, x)); }

  setMood(m: Mood) {
    if (m === this.mood) return;
    this.mood = m;
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    if (this.moodGain) {
      const old = this.moodGain;
      old.gain.cancelScheduledValues(t);
      old.gain.setValueAtTime(old.gain.value, t);
      old.gain.linearRampToValueAtTime(0.0001, t + 0.9);
      setTimeout(() => old.disconnect(), 1500);
    }
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (m === 'off') { this.moodGain = null; return; }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(1, t + 1.2);
    g.connect(this.musicBus);
    this.moodGain = g;
    const sample = this.playSample('music:' + m, g, true);
    if (sample) return;
    const def = MOODS[m];
    this.stepIdx = 0;
    this.nextTime = t + 0.08;
    const tick = () => {
      if (!this.ctx || this.moodGain !== g) return;
      const spb = 60 / def.bpm / 4; // 16th note
      while (this.nextTime < this.ctx.currentTime + 0.15) {
        const barIndex = Math.floor(this.stepIdx / 16) % def.bars.length;
        try { def.step({ sm: this, out: g, intensity: this.intensity }, this.stepIdx % 16, def.bars[barIndex], this.nextTime, barIndex); } catch { /* ignore */ }
        this.nextTime += spb;
        this.stepIdx++;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 30);
  }
  getMood() { return this.mood; }

  // ---------------- SFX ----------------
  play(name: Sfx, param = 0) {
    if (!this.ctx || this.muted) return;
    const out = this.sfxBus;
    if (this.playSample(name, out)) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'click':
        this.osc('triangle', 1400, t, 0.06, 0.25, out, { glide: 700 });
        this.noise(t, 0.03, 0.08, out, 'highpass', 5000);
        break;
      case 'type':
        this.osc('square', 1800 + Math.random() * 300, t, 0.02, 0.04, out, { filter: 3000 });
        break;
      case 'start':
        this.noise(t, 0.7, 0.25, out, 'bandpass', 400, 1.2, 8000, 0.3);
        [0, 4, 7, 12, 16].forEach((s, i) => this.bell(N(s + 12), t + 0.08 * i, 0.12, out, 1.0));
        this.kick(t + 0.4, 0.5, out);
        break;
      case 'whoosh':
        this.noise(t, 0.55, 0.22, out, 'bandpass', 300, 1.5, 6000, 0.2);
        break;
      case 'rouletteTick': {
        const f = 900 + param * 600;
        this.osc('square', f, t, 0.035, 0.07, out, { filter: 4000 });
        this.osc('sine', f / 2, t, 0.05, 0.08, out);
        break;
      }
      case 'reveal':
        this.kick(t, 0.9, out, 35);
        this.noise(t, 1.2, 0.18, out, 'highpass', 3000, 0.7, 12000, 0.6);
        this.pad([50, 57, 62, 66, 69], t, 1.6, 0.35, out, 3000, 0.8);
        this.bell(N(26), t + 0.05, 0.12, out, 1.6);
        break;
      case 'countdown':
        this.osc('sine', 880, t, 0.16, 0.3, out, { rev: 0.3 });
        this.osc('triangle', 440, t, 0.12, 0.12, out);
        this.kick(t, 0.35, out, 60);
        break;
      case 'countdownGo':
        this.osc('sine', 1320, t, 0.4, 0.3, out, { rev: 0.5 });
        this.noise(t, 0.4, 0.15, out, 'bandpass', 2000, 1, 9000, 0.4);
        this.kick(t, 0.7, out, 40);
        break;
      case 'questionIn':
        this.noise(t, 0.4, 0.2, out, 'bandpass', 600, 1, 5000, 0.4);
        this.pad(param ? [50, 53, 57, 62] : [50, 54, 57, 62], t + 0.05, 1.4, 0.32, out, 2600, 0.7);
        this.kick(t + 0.05, 0.6, out, 40);
        break;
      case 'answerIn':
        this.osc('triangle', midi(74 + param * 2), t, 0.18, 0.13, out, { rev: 0.3 });
        this.noise(t, 0.12, 0.06, out, 'highpass', 7000);
        break;
      case 'tick':
        this.osc('square', 1500, t, 0.02, 0.07, out, { filter: 5000 });
        this.osc('sine', 3000, t, 0.015, 0.04, out);
        break;
      case 'heartbeat':
        this.kick(t, 0.65 + param * 0.2, out, 38);
        this.kick(t + 0.17, 0.45 + param * 0.15, out, 38);
        this.osc('sine', 1200, t, 0.05, 0.08, out);
        break;
      case 'lock':
        this.duck(0.15, 2.2);
        this.kick(t, 0.8, out, 35);
        this.pad([38, 45, 50, 53, 57], t, 1.8, 0.4, out, 1200, 0.9);
        this.osc('sawtooth', midi(62), t, 1.4, 0.06, out, { filter: 900, glide: midi(63) });
        this.noise(t, 1.4, 0.06, out, 'bandpass', 200, 2, 1200, 0.5);
        break;
      case 'correct': {
        this.duck(0.2, 1.8);
        const lift = param; // 0..1 by level
        this.kick(t, 0.8, out, 40);
        const scale = [0, 4, 7, 12, 16, 19, 24];
        scale.slice(0, 4 + Math.round(lift * 3)).forEach((s, i) => this.bell(N(s + 12), t + i * 0.055, 0.16, out, 1.1, 0.5));
        this.pad([60, 64, 67, 72], t, 1.4 + lift, 0.38, out, 3800, 0.6);
        this.noise(t, 0.9, 0.16, out, 'highpass', 6000, 0.7, 14000, 0.5);
        if (lift > 0.5) this.osc('sawtooth', midi(48), t, 1.4, 0.12, out, { filter: 1600, rev: 0.4 });
        break;
      }
      case 'wrong':
        this.duck(0.12, 2.5);
        this.osc('sawtooth', midi(52), t, 0.5, 0.18, out, { filter: 1200, glide: midi(48) });
        this.osc('sawtooth', midi(47), t + 0.32, 0.9, 0.18, out, { filter: 900, glide: midi(40), rev: 0.4 });
        this.kick(t + 0.32, 0.8, out, 30);
        this.noise(t + 0.32, 1.0, 0.1, out, 'lowpass', 800, 0.7, 120, 0.5);
        break;
      case 'ladderUp':
        [0, 2, 4, 7, 9, 12].forEach((s, i) => this.osc('triangle', N(s + 12), t + i * 0.04, 0.16, 0.08, out, { rev: 0.3 }));
        break;
      case 'levelUp':
        this.noise(t, 1.2, 0.2, out, 'bandpass', 200, 2, 6000, 0.5);
        [0, 7, 12, 19].forEach((s, i) => this.bell(N(s), t + 0.12 * i, 0.15, out, 1.4));
        this.kick(t + 0.5, 0.7, out);
        break;
      case 'millionSting':
        this.kick(t, 1, out, 28);
        this.noise(t, 3, 0.18, out, 'bandpass', 120, 1.2, 4000, 0.8);
        this.pad([26, 33, 38, 45, 50, 57], t, 4.5, 0.55, out, 2200, 1);
        [62, 69, 74, 81].forEach((m, i) => this.bell(midi(m), t + 0.6 + i * 0.35, 0.12, out, 2.2, 0.8));
        this.kick(t + 2.2, 0.9, out, 28);
        break;
      case 'winFanfare': {
        const seq: [number, number, number][] = [[67, 0, 0.18], [72, 0.18, 0.18], [76, 0.36, 0.18], [79, 0.54, 0.6], [76, 1.14, 0.18], [79, 1.32, 1.2]];
        seq.forEach(([m, d, l]) => {
          this.osc('sawtooth', midi(m), t + d, l, 0.11, out, { filter: 3500, rev: 0.5 });
          this.osc('square', midi(m - 12), t + d, l, 0.05, out, { filter: 2000 });
        });
        this.pad([55, 60, 64, 67, 72], t + 1.3, 3.2, 0.5, out, 4200, 0.9);
        [0, 0.54, 1.32].forEach((d) => this.kick(t + d, 0.9, out, 35));
        this.noise(t + 1.32, 2.5, 0.12, out, 'highpass', 5000, 0.7, 14000, 0.7);
        break;
      }
      case 'record':
        [72, 76, 79, 84, 88].forEach((m, i) => this.bell(midi(m), t + i * 0.09, 0.13, out, 1.4));
        break;
      case 'firstPlace':
        [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => this.bell(midi(m), t + i * 0.07, 0.12, out, 1.6));
        this.pad([48, 55, 60, 64, 67], t + 0.3, 2.4, 0.4, out, 3600, 0.8);
        break;
      case 'gameOver':
        this.pad([45, 52, 57, 60, 64], t, 2.6, 0.35, out, 1600, 0.9);
        [76, 72, 69, 64].forEach((m, i) => this.bell(midi(m), t + i * 0.22, 0.09, out, 1.4));
        break;
    }
  }
}

// ------- music definitions (original compositions, generated live) -------
const hat = (c: Ctx, t: number, p = 0.05) => c.sm.noise(t, 0.04, p, c.out, 'highpass', 8000);
const pluck = (c: Ctx, m: number, t: number, p = 0.08, cut = 2600) => c.sm.osc('sawtooth', midi(m), t, 0.22, p, c.out, { filter: cut, q: 4, rev: 0.25 });

const MOODS: Record<Exclude<Mood, 'off'>, MoodDef> = {
  attract: {
    bpm: 112,
    bars: [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 69]],
    step(c, s, bar, t) {
      const spb = 60 / 112 / 4;
      if (s === 0) c.sm.pad(bar, t, spb * 16, 0.2, c.out, 2200, 0.7);
      if (s % 8 === 0) c.sm.kick(t, 0.35, c.out);
      if (s % 4 === 2) hat(c, t, 0.04);
      if (s === 4 || s === 12) c.sm.noise(t, 0.12, 0.05, c.out, 'bandpass', 1800, 1);
      const arp = [0, 1, 2, 3, 2, 1, 3, 2];
      if (s % 2 === 0) pluck(c, bar[arp[(s / 2) % 8]] + 12, t, 0.06, 3200);
      if (s % 4 === 0) c.sm.osc('sine', midi(bar[0] - 24), t, spb * 3.5, 0.18, c.out);
    },
  },
  intro: {
    bpm: 90,
    bars: [[50, 57, 62, 65]],
    step(c, s, bar, t) {
      const spb = 60 / 90 / 4;
      if (s === 0) c.sm.pad(bar, t, spb * 16, 0.26, c.out, 1600, 0.9);
      if (s % 4 === 0) c.sm.kick(t, 0.4, c.out, 40);
      if (s % 2 === 1) hat(c, t, 0.03);
    },
  },
  easy: {
    bpm: 120,
    bars: [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [67, 71, 74, 77]],
    step(c, s, bar, t) {
      const spb = 60 / 120 / 4;
      if (s === 0) c.sm.pad(bar, t, spb * 16, 0.13, c.out, 1800, 0.6);
      if (s % 2 === 0) c.sm.osc('square', midi(bar[0] - 24), t, spb * 1.4, 0.07, c.out, { filter: 700 });
      if (s % 4 === 2) hat(c, t, 0.035);
      if (s % 8 === 0) c.sm.kick(t, 0.28, c.out);
      if ([0, 3, 6, 10, 12].includes(s)) pluck(c, bar[s % 4] + 12, t, 0.045, 2400);
    },
  },
  medium: {
    bpm: 96,
    bars: [[50, 53, 57], [50, 53, 58], [48, 52, 55], [49, 52, 56]],
    step(c, s, bar, t, bi) {
      const spb = 60 / 96 / 4;
      const x = c.intensity;
      if (s === 0) c.sm.pad(bar, t, spb * 16, 0.16, c.out, 900 + x * 900, 0.7);
      if (s % 2 === 0) c.sm.osc('sawtooth', midi(bar[0] - 12 + (s % 8 === 6 ? 1 : 0)), t, spb * 1.6, 0.05 + x * 0.03, c.out, { filter: 600 + x * 800, q: 3 });
      if (s === 0 || s === 8) c.sm.kick(t, 0.38 + x * 0.15, c.out, 40);
      if (s % 2 === 1) c.sm.osc('square', 2200, t, 0.012, 0.012 + x * 0.015, c.out, { filter: 6000 });
      if (bi % 2 === 1 && s === 14) c.sm.noise(t, spb * 2, 0.05, c.out, 'bandpass', 500, 2, 4000);
    },
  },
  hard: {
    bpm: 104,
    bars: [[46, 50, 53], [46, 50, 53], [44, 48, 51], [45, 49, 52]],
    step(c, s, bar, t) {
      const spb = 60 / 104 / 4;
      const x = c.intensity;
      if (s === 0) c.sm.pad([...bar, bar[0] + 12], t, spb * 16, 0.2, c.out, 1100 + x * 1000, 0.8);
      c.sm.osc('sawtooth', midi(bar[0] - 12 + ([3, 7, 11, 15].includes(s) ? 1 : 0)), t, spb * 0.9, 0.05 + x * 0.03, c.out, { filter: 700 + x * 900, q: 5 });
      if (s % 4 === 0) c.sm.kick(t, 0.45 + x * 0.2, c.out, 38);
      if (s % 2 === 1) c.sm.osc('square', 2400, t, 0.012, 0.02, c.out, { filter: 7000 });
      if (s === 12) c.sm.noise(t, spb * 4, 0.06 + x * 0.04, c.out, 'bandpass', 300, 2, 5000);
    },
  },
  million: {
    bpm: 72,
    bars: [[38, 45, 50, 53], [38, 45, 50, 55], [36, 43, 48, 52], [37, 44, 49, 53]],
    step(c, s, bar, t, bi) {
      const spb = 60 / 72 / 4;
      if (s === 0) {
        c.sm.pad([bar[0] - 12, ...bar], t, spb * 16, 0.26, c.out, 1400, 1);
        c.sm.kick(t, 0.7, c.out, 30);
        c.sm.noise(t, 0.8, 0.07, c.out, 'lowpass', 400, 1, 80, 0.6);
      }
      if (s === 8) c.sm.kick(t, 0.4, c.out, 32);
      if (s % 4 === 0) c.sm.osc('sine', midi(bar[0] - 12), t, spb * 3, 0.12, c.out);
      if (s % 2 === 1) c.sm.osc('square', 2600, t, 0.01, 0.012, c.out, { filter: 8000 });
      if (bi % 2 === 0 && s === 10) c.sm.bell(midi(bar[3] + 24), t, 0.05, c.out, 2, 0.9);
    },
  },
  win: {
    bpm: 124,
    bars: [[60, 64, 67, 72], [65, 69, 72, 77], [67, 71, 74, 79], [60, 64, 67, 72]],
    step(c, s, bar, t) {
      const spb = 60 / 124 / 4;
      if (s === 0) c.sm.pad(bar, t, spb * 16, 0.2, c.out, 4200, 0.8);
      if (s % 4 === 0) c.sm.kick(t, 0.42, c.out);
      if (s % 4 === 2) hat(c, t, 0.05);
      if (s === 4 || s === 12) c.sm.noise(t, 0.14, 0.08, c.out, 'bandpass', 1800, 1);
      if (s % 2 === 0) pluck(c, bar[(s / 2) % 4] + 12, t, 0.06, 4200);
      if (s % 2 === 0) c.sm.osc('square', midi(bar[0] - 24), t, spb * 1.5, 0.06, c.out, { filter: 900 });
    },
  },
};

export const soundManager = new SoundManager();
export type { SoundManager };
