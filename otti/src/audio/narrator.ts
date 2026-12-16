/**
 * Narrator – a flexible Audio Provider chain.
 *   1. Recorded clips  (public/audio/v/<hash>.mp3, listed in public/audio/manifest.json)
 *   2. Browser speech  (Web Speech API, only if a Hebrew voice exists; never for isolated syllables)
 *   3. Captions only   (text bubble, timed by length)
 * Only one narration plays at a time: a new `say` interrupts the previous one.
 * To plug in another engine, implement `NarrationProvider` and add it to `providers`.
 */
import { Howl } from 'howler';
import { duck } from './engine';
import { getState } from '../progress/store';

export interface NarrationProvider {
  id: string;
  canSay(text: string): boolean;
  say(text: string, signal: AbortSignal): Promise<void>;
}

/** FNV-1a 32 bit over UTF-8 bytes of the normalised text (mirrored in tools/gen_narration.py). */
export function clipKey(text: string) {
  const t = normalizeForAudio(text);
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
export const normalizeForAudio = (t: string) => t.normalize('NFC').replace(/\s+/g, ' ').trim();

const BASE = (import.meta as any).env?.BASE_URL ?? './';
let manifest: Record<string, number> | null = null;
export async function loadManifest() {
  try {
    const r = await fetch(BASE + 'audio/manifest.json');
    manifest = r.ok ? await r.json() : {};
  } catch { manifest = {}; }
}
export const hasClip = (text: string) => !!manifest && !!manifest[clipKey(text)];

const howls = new Map<string, Howl>();
function howlFor(key: string) {
  let h = howls.get(key);
  if (!h) {
    h = new Howl({ src: [`${BASE}audio/v/${key}.mp3`], preload: true });
    howls.set(key, h);
    if (howls.size > 120) { const first = howls.keys().next().value!; howls.get(first)?.unload(); howls.delete(first); }
  }
  return h;
}
export function preload(texts: string[]) {
  if (!manifest) return;
  texts.forEach((t) => { const k = clipKey(t); if (manifest![k]) howlFor(k); });
}

const recorded: NarrationProvider = {
  id: 'recorded',
  canSay: (t) => hasClip(t),
  say: (t, signal) => new Promise<void>((resolve) => {
    const h = howlFor(clipKey(t));
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    const id = h.play();
    h.once('end', finish, id); h.once('playerror', finish, id); h.once('loaderror', finish);
    signal.addEventListener('abort', () => { h.stop(id); finish(); });
    setTimeout(finish, 20000);
  }),
};

let heVoice: SpeechSynthesisVoice | null | undefined;
function hebrewVoice() {
  if (typeof speechSynthesis === 'undefined') return null;
  if (heVoice === undefined || heVoice === null) heVoice = speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('he') || v.lang?.toLowerCase().startsWith('iw')) ?? null;
  return heVoice;
}
if (typeof speechSynthesis !== 'undefined') speechSynthesis.onvoiceschanged = () => { heVoice = undefined; };

const isIsolatedSyllable = (t: string) => t.replace(/[֑-ׇ]/g, '').trim().length <= 2;

const browser: NarrationProvider = {
  id: 'browser',
  canSay: (t) => !!hebrewVoice() && !isIsolatedSyllable(t),
  say: (t, signal) => new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(t);
    u.voice = hebrewVoice()!; u.lang = 'he-IL'; u.rate = 0.92; u.pitch = 1.15;
    u.onend = () => resolve(); u.onerror = () => resolve();
    signal.addEventListener('abort', () => { speechSynthesis.cancel(); resolve(); });
    speechSynthesis.speak(u);
    setTimeout(resolve, 15000);
  }),
};

const captionsOnly: NarrationProvider = {
  id: 'captions',
  canSay: () => true,
  say: (t, signal) => new Promise<void>((resolve) => {
    const ms = Math.min(4500, 500 + t.length * 55);
    const tm = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(tm); resolve(); });
  }),
};

export const providers = { recorded, browser, captionsOnly };

function chain(): NarrationProvider[] {
  const s = getState().settings;
  if (!s.voice || s.voiceProvider === 'off') return [captionsOnly];
  if (s.voiceProvider === 'recorded') return [recorded, captionsOnly];
  if (s.voiceProvider === 'browser') return [browser, recorded, captionsOnly];
  return [recorded, browser, captionsOnly];
}

// ---------------- public API ----------------
type Listener = (s: { speaking: boolean; caption: string; provider: string }) => void;
const listeners = new Set<Listener>();
let current: AbortController | null = null;
let status = { speaking: false, caption: '', provider: '' };
const emit = () => listeners.forEach((l) => l(status));

export const narrator = {
  subscribe(l: Listener) { listeners.add(l); l(status); return () => { listeners.delete(l); }; },
  get status() { return status; },
  stop() { current?.abort(); current = null; status = { speaking: false, caption: '', provider: '' }; duck(false); emit(); },
  /** Speak a sequence of parts. `caption` is what the bubble shows (defaults to the joined parts). */
  async say(parts: string | string[], opts: { caption?: string; interrupt?: boolean; gap?: number } = {}) {
    const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
    if (!list.length) return;
    if (opts.interrupt !== false) current?.abort();
    else if (current) await new Promise<void>((r) => { const un = narrator.subscribe((s) => { if (!s.speaking) { un(); r(); } }); });
    const ctrl = new AbortController();
    current = ctrl;
    status = { speaking: true, caption: opts.caption ?? list.join(' '), provider: '' };
    duck(true); emit();
    for (const part of list) {
      if (ctrl.signal.aborted) break;
      const p = chain().find((x) => x.canSay(part)) ?? captionsOnly;
      status = { ...status, provider: p.id }; emit();
      await p.say(part, ctrl.signal);
      if (opts.gap) await new Promise((r) => setTimeout(r, opts.gap));
    }
    if (current === ctrl) { current = null; status = { speaking: false, caption: status.caption, provider: '' }; duck(false); emit(); }
  },
};

export function voiceReport() {
  return {
    recordedClips: manifest ? Object.keys(manifest).length : 0,
    browserHebrew: !!hebrewVoice(),
    speechSynthesis: typeof speechSynthesis !== 'undefined',
  };
}
