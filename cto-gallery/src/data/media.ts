/**
 * Every picture or video placed under src/assets/products/ is picked up here
 * automatically and inlined into the build. Reference a file by
 * "<folder>/<name without extension>", e.g. "curesight/device".
 */
const files = import.meta.glob('../assets/products/**/*.{png,jpg,jpeg,webp,svg,mp4,webm}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const byKey: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const key = path.replace('../assets/products/', '').replace(/\.[^.]+$/, '');
  byKey[key] = url;
}

export const media = (key?: string): string | undefined => (key ? byKey[key] : undefined);
