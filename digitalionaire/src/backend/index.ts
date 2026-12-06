import type { Backend } from './types';
import { LocalBackend } from './local';

declare const __BACKEND__: 'local' | 'firebase' | 'artifact';

let instance: Promise<Backend> | null = null;

/** Picks the backend chosen at build time. The artifact build falls back to the local store when the
 *  page is opened outside claude.ai (no shared db) — the UI shows that clearly. */
export function getBackend(): Promise<Backend> {
  if (instance) return instance;
  instance = (async () => {
    let b: Backend;
    if (__BACKEND__ === 'firebase') {
      // Default: free Spark plan (no Cloud Functions). VITE_FIREBASE_FUNCTIONS=true → Blaze plan with server-side logic.
      if (import.meta.env.VITE_FIREBASE_FUNCTIONS === 'true') {
        const { FirebaseFunctionsBackend } = await import('./firebaseFunctions');
        b = new FirebaseFunctionsBackend();
      } else {
        const { FirebaseFreeBackend } = await import('./firebaseFree');
        const fb = new FirebaseFreeBackend();
        await fb.ready();
        if (fb.isWarm()) return fb;
        // The shared database did not answer (e.g. a corporate network blocks Google's database host):
        // fall back to the question bank built into the page; results stay on this device.
        const snap = await fetch(`${import.meta.env.BASE_URL}bank-snapshot.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (!snap) return fb;
        console.warn('Shared database unreachable – using the built-in question bank (offline mode)');
        b = new LocalBackend(snap);
      }
    } else if (__BACKEND__ === 'artifact') {
      const { createArtifactBackend } = await import('./artifact');
      b = (await createArtifactBackend()) ?? new LocalBackend();
    } else {
      b = new LocalBackend();
    }
    await b.ready();
    return b;
  })();
  return instance;
}

export type { Backend };
