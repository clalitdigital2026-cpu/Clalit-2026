import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// modes:
//   (default)  -> local demo backend (localStorage + BroadcastChannel)
//   firebase   -> Firestore + Cloud Functions (fill .env.firebase)
//   artifact   -> single-file build for claude.ai Artifact (shared db + Claude AI)
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  define: {
    __BACKEND__: JSON.stringify(mode === 'firebase' ? 'firebase' : mode === 'artifact' ? 'artifact' : 'local'),
  },
  build: {
    outDir: mode === 'artifact' ? 'dist-artifact' : 'dist',
    assetsInlineLimit: mode === 'artifact' ? 100_000_000 : 8192,
    chunkSizeWarningLimit: 2000,
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
}));
