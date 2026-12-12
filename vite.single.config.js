// Builds one self-contained index.html (JS, CSS and fonts inlined) for a simple upload deploy.
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base: './', plugins: [viteSingleFile()], build: { outDir: 'dist-single', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 4000 } });
