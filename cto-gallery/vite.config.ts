import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Default build: one self-contained index.html (fonts, images, video inlined)
// so the gallery runs offline, straight from disk, on the conference kiosk.
// `npm run build:web` keeps assets as separate files, for web hosting.
export default defineConfig(({ mode }) => {
  const web = mode === 'web';
  return {
    base: './',
    plugins: web ? [react()] : [react(), viteSingleFile()],
    build: web
      ? { outDir: 'dist-web', assetsInlineLimit: 0 }
      : { assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 20_000 },
  };
});
