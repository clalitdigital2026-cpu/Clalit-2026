/** Phones and tablets get a lighter rendering path (mobile Safari kills pages that use too much GPU memory). */
export function isLite(): boolean {
  try {
    const ua = navigator.userAgent;
    const mobileUA = /iPhone|iPad|iPod|Android|Mobile/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const small = Math.min(screen.width, screen.height) < 900;
    return mobileUA || small;
  } catch {
    return false;
  }
}
