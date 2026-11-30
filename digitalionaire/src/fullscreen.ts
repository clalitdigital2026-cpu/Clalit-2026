// Fullscreen with vendor fallbacks. iPhone Safari has no page fullscreen at all → we explain "Add to Home Screen".
type Doc = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => Promise<void> | void };
type El = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const d = document as Doc;

/** Opened as an installed app (home-screen icon) — not just a page that the button put into fullscreen. */
export const isStandalone = () =>
  (navigator as any).standalone === true ||
  matchMedia('(display-mode: standalone)').matches ||
  (matchMedia('(display-mode: fullscreen)').matches && !(document.fullscreenElement || (document as any).webkitFullscreenElement));
export const isIOS = () => /iP(hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isInIframe = () => { try { return window.self !== window.top; } catch { return true; } };

export const fullscreenSupported = () => !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
export const isFullscreen = () => !!(d.fullscreenElement || d.webkitFullscreenElement);

export async function toggleFullscreen(): Promise<boolean> {
  try {
    if (isFullscreen()) {
      if (d.exitFullscreen) await d.exitFullscreen(); else await d.webkitExitFullscreen?.();
      return true;
    }
    const el = document.documentElement as El;
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    else return false;
    return true;
  } catch {
    return false;
  }
}

export function onFullscreenChange(cb: () => void) {
  document.addEventListener('fullscreenchange', cb);
  document.addEventListener('webkitfullscreenchange', cb);
  return () => { document.removeEventListener('fullscreenchange', cb); document.removeEventListener('webkitfullscreenchange', cb); };
}
