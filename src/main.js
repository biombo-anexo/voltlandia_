import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/vt323/400.css';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { WorldScene } from './scenes/WorldScene.js';
import { UIScene } from './scenes/UIScene.js';
import { EncounterScene } from './scenes/EncounterScene.js';

window.Phaser = Phaser;

const start = () => { window.__voltlandia = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#1a1c2c',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  scene: [BootScene, TitleScene, WorldScene, UIScene, EncounterScene],
}); };

// Wait briefly for the pixel font so the first texts don't render in the fallback font.
Promise.race([
  Promise.all([document.fonts.load('24px "Pixelify Sans"'), document.fonts.load('bold 24px "Pixelify Sans"'), document.fonts.load('24px VT323')]),
  new Promise((r) => setTimeout(r, 1500)),
]).finally(start);
