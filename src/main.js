import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/vt323/400.css';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { WorldScene } from './scenes/WorldScene.js';
import { UIScene } from './scenes/UIScene.js';
import { EncounterScene } from './scenes/EncounterScene.js';
import { NameScene } from './scenes/NameScene.js';
import { LessonScene } from './scenes/LessonScene.js';
import { BagScene } from './scenes/BagScene.js';
import { BlastScene } from './scenes/BlastScene.js';
import { ShopScene } from './scenes/ShopScene.js';
import { LogScene } from './scenes/LogScene.js';
import { BossScene } from './scenes/BossScene.js';
import { CalcScene } from './scenes/CalcScene.js';
import { WorkbenchScene } from './scenes/WorkbenchScene.js';
import { installTouchpad } from './touchpad.js';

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
  scene: [BootScene, TitleScene, NameScene, WorldScene, UIScene, EncounterScene, LessonScene, BagScene, BlastScene, ShopScene, LogScene, BossScene, CalcScene, WorkbenchScene],
});
  // the HTML splash covers the long first load; take it away once the game draws
  window.__voltlandia.events.once('ready', () => { const sp = document.getElementById('splash'); if (sp) sp.remove(); });
};

// Arrows and A button go on the dark band under the game when the phone is upright.
installTouchpad(() => setTimeout(() => window.__voltlandia && window.__voltlandia.scale.refresh(), 0));

// Phones report the new screen size a moment after rotating, so measure again then.
const refit = () => setTimeout(() => window.__voltlandia && window.__voltlandia.scale.refresh(), 150);
window.addEventListener('orientationchange', refit);
if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);

// Wait briefly for the pixel font so the first texts don't render in the fallback font.
Promise.race([
  Promise.all([document.fonts.load('24px "Pixelify Sans"'), document.fonts.load('bold 24px "Pixelify Sans"'), document.fonts.load('24px VT323')]),
  new Promise((r) => setTimeout(r, 1500)),
]).finally(start);
