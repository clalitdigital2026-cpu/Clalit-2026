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
      const { FirebaseBackend } = await import('./firebase');
      b = new FirebaseBackend();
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
