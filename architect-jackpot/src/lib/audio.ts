/**
 * Synthesized casino sound effects (Web Audio API). No files needed, works offline.
 * Optional real sound files can be configured in config/gameConfig.ts -> ASSETS.sounds.
 */
import { ASSETS } from '../config/gameConfig';

type SoundName = keyof typeof ASSETS.sounds;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.8;
  private muted = false;
  private files: Partial<Record<SoundName, HTMLAudioElement>> = {};

  constructor() {
    for (const [k, url] of Object.entries(ASSETS.sounds)) {
      if (!url) continue;
      const a = new Audio(url);
      a.preload = 'auto';
      this.files[k as SoundName] = a;
    }
  }

  /** Must be called from a user gesture at least once (browser autoplay policy). */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        const comp = this.ctx.createDynamicsCompressor();
        this.master.connect(comp);
        comp.connect(this.ctx.destination);
        this.applyGain();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      /* audio unsupported */
    }
  }

  setVolume(v: number, muted: boolean) {
    this.volume = v;
    this.muted = muted;
    this.applyGain();
  }

  private applyGain() {
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.9, this.ctx.currentTime, 0.02);
  }

  private file(name: SoundName) {
    const a = this.files[name];
    if (!a || this.muted) return false;
    try {
      const c = a.cloneNode() as HTMLAudioElement;
      c.volume = this.volume;
      void c.play();
    } catch {
      /* ignore */
    }
    return true;
  }

  private get ok() {
    return !!(this.ctx && this.master && !this.muted);
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.3, slideTo?: number) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + start;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noise(start: number, dur: number, gain = 0.3, filterFreq = 1200, type: BiquadFilterType = 'bandpass') {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + start;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  click() {
    if (!this.ok) return;
    this.tone(1400, 0, 0.05, 'square', 0.08);
  }

  lever() {
    if (this.file('lever') || !this.ok) return;
    this.noise(0, 0.25, 0.5, 600, 'lowpass');
    this.tone(180, 0, 0.18, 'sawtooth', 0.15, 70);
    this.noise(0.28, 0.12, 0.4, 2500);
    this.tone(90, 0.3, 0.2, 'square', 0.15, 50);
  }

  /** One mechanical reel tick. */
  tick(pitch = 1) {
    if (this.file('tick') || !this.ok) return;
    this.noise(0, 0.03, 0.18, 3000 * pitch);
    this.tone(900 * pitch, 0, 0.025, 'square', 0.03);
  }

  reelStop(i: number) {
    if (this.file('stop') || !this.ok) return;
    this.noise(0, 0.12, 0.6, 400, 'lowpass');
    this.tone(220 - i * 30, 0, 0.16, 'triangle', 0.35, 90);
    this.tone(1200 + i * 200, 0.02, 0.08, 'square', 0.06);
  }

  tension() {
    if (!this.ok) return;
    for (let i = 0; i < 10; i++) this.tone(300 + i * 40, i * 0.11, 0.1, 'triangle', 0.08);
  }

  jackpot() {
    if (this.file('win') || !this.ok) return;
    const notes = [523, 659, 784, 1047, 784, 1047, 1319, 1568];
    notes.forEach((n, i) => this.tone(n, i * 0.11, 0.3, 'square', 0.12));
    notes.forEach((n, i) => this.tone(n / 2, i * 0.11, 0.3, 'triangle', 0.16));
    [1047, 1319, 1568, 2093].forEach((n) => this.tone(n, 0.95, 1.2, 'sine', 0.12));
    for (let i = 0; i < 40; i++) {
      const t = 1 + i * 0.06 + Math.random() * 0.04;
      this.tone(2400 + Math.random() * 1600, t, 0.08, 'sine', 0.07);
      this.noise(t, 0.04, 0.12, 6000, 'highpass');
    }
  }

  lose() {
    if (this.file('lose') || !this.ok) return;
    [392, 370, 349].forEach((n, i) => this.tone(n, i * 0.32, 0.3, 'sawtooth', 0.12, n * 0.97));
    this.tone(330, 0.96, 0.9, 'sawtooth', 0.12, 250);
    [880, 1109, 1319].forEach((n, i) => this.tone(n, 2.0 + i * 0.09, 0.3, 'sine', 0.1));
  }

  glitchAlarm() {
    if (this.file('puzzle') || !this.ok) return;
    for (let i = 0; i < 4; i++) {
      this.tone(880, i * 0.4, 0.2, 'square', 0.12, 440);
      this.tone(660, i * 0.4 + 0.2, 0.2, 'square', 0.12, 330);
    }
    for (let i = 0; i < 12; i++) this.noise(Math.random() * 1.6, 0.05, 0.25, 500 + Math.random() * 4000);
  }

  whoosh() {
    if (!this.ok) return;
    this.noise(0, 0.18, 0.25, 1800);
    this.tone(500, 0, 0.12, 'sine', 0.06, 900);
  }

  partMatch() {
    if (!this.ok) return;
    this.tone(1319, 0, 0.12, 'sine', 0.12);
    this.tone(1760, 0.08, 0.18, 'sine', 0.12);
  }

  countdown(last = false) {
    if (!this.ok) return;
    this.tone(last ? 1320 : 880, 0, last ? 0.4 : 0.14, 'square', 0.14);
  }

  success() {
    if (this.file('success') || !this.ok) return;
    const melody = [784, 988, 1175, 1568, 1175, 1568, 1976, 2349];
    melody.forEach((n, i) => this.tone(n, i * 0.1, 0.35, 'square', 0.1));
    [523, 659, 784].forEach((n) => this.tone(n, 0.8, 1.4, 'triangle', 0.14));
    for (let i = 0; i < 25; i++) this.noise(0.9 + i * 0.07, 0.05, 0.1, 7000, 'highpass');
  }

  fail() {
    if (this.file('fail') || !this.ok) return;
    this.tone(160, 0, 0.7, 'sawtooth', 0.2, 80);
    this.tone(120, 0.05, 0.7, 'square', 0.12, 60);
  }

  coin() {
    if (!this.ok) return;
    this.tone(1976, 0, 0.08, 'square', 0.08);
    this.tone(2637, 0.07, 0.2, 'square', 0.08);
  }
}

export const sound = new SoundEngine();
