/**
 * Phones and tablets keep every layer in memory at several times its size, and iOS closes a page that takes
 * too much, most often while the screen rotates. They get a lighter build of the same screens. Exhibition
 * screens, also touch ones, never do: the largest tablet is 1032 wide, a 4K touch screen at 200% reports 1080.
 * `?lite=1` or `?lite=0` in the address overrides the choice.
 */
const forced = new URLSearchParams(location.search).get('lite');
export const lite: boolean =
  forced !== null
    ? forced === '1'
    : window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 1040 && window.devicePixelRatio >= 2;

/**
 * Calls back whenever the page changes size. On iOS a rotation, a bar that slides away and a new viewport width
 * each arrive through a different event, sometimes before the new size can be read, so all of them are watched.
 */
export function watchSize(callback: () => void): () => void {
  let timers: number[] = [];
  const later = () => {
    timers.forEach(window.clearTimeout);
    callback();
    timers = lite ? [80, 300, 900].map((ms) => window.setTimeout(callback, ms)) : [];
  };
  const observer = new ResizeObserver(callback);
  observer.observe(document.documentElement);
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', later);
  window.addEventListener('pageshow', later);
  window.visualViewport?.addEventListener('resize', later);
  return () => {
    timers.forEach(window.clearTimeout);
    observer.disconnect();
    window.removeEventListener('resize', later);
    window.removeEventListener('orientationchange', later);
    window.removeEventListener('pageshow', later);
    window.visualViewport?.removeEventListener('resize', later);
  };
}

/** Size of the page itself. innerWidth can still hold the size from before a rotation. */
export const pageSize = (): { w: number; h: number } => {
  const { clientWidth, clientHeight } = document.documentElement;
  return { w: clientWidth || window.innerWidth, h: clientHeight || window.innerHeight };
};

/**
 * Lets the browser itself shrink the 1920x1080 page instead of a CSS transform. Layers are then stored at the
 * size they are seen, not at the size they are laid out. If a browser ignores this, the stage scales as usual.
 */
function fitViewport(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return;
  let last = 0;
  const fit = () => {
    const w = window.screen.width;
    const h = window.screen.height;
    const landscape = window.matchMedia('(orientation: landscape)').matches;
    const [sw, sh] = landscape ? [Math.max(w, h), Math.min(w, h)] : [Math.min(w, h), Math.max(w, h)];
    const width = Math.round(Math.max(1920, (1080 * sw) / sh));
    if (Math.abs(width - last) < 24) return;
    last = width;
    meta.content = `width=${width}, minimum-scale=0.05, user-scalable=no`;
  };
  fit();
  watchSize(fit);
}

if (lite) {
  document.documentElement.classList.add('lite');
  fitViewport();
}
