import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`        -> regular multi-file build in dist/ (any static web server)
// `npm run build:single` -> ONE self-contained HTML file in dist-single/ (works offline, even from file://)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: {
    outDir: mode === 'single' ? 'dist-single' : mode === 'artifact' ? 'dist-artifact' : 'dist',
    assetsInlineLimit: mode === 'single' || mode === 'artifact' ? 100_000_000 : 4096,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 4000,
    ...(mode === 'single' ? { rollupOptions: { output: { format: 'iife' as const, inlineDynamicImports: true } } } : {}),
    // `--mode artifact`: small page + app.js + app.css (for hosts that serve supporting files)
    ...(mode === 'artifact'
      ? { rollupOptions: { output: { format: 'iife' as const, inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app.[ext]' } } }
      : {}),
  },
}));
