// Builds the Volcán Watt as its own file (dist-single/volcano.js). The game downloads it only
// when the player unlocks the volcano, so the first load stays as light as before.
import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    outDir: 'dist-single',
    emptyOutDir: false,
    copyPublicDir: false,
    lib: { entry: 'src/volcano/index.js', formats: ['es'], fileName: () => 'volcano.js' },
    minify: true,
  },
});
