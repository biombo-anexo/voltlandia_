// The panel where Profe Volta explains a miss, step by step. Shared by the battles and the boss fights.
import { txt, button, TITLE } from '../ui.js';
import { babble } from '../audio.js';
import { t } from '../i18n.js';

/**
 * Open the panel over the scene. `onClose` runs once when the player presses Entendido,
 * Enter, Space or Esc, or taps the dark around it.
 */
export function openExplain(scene, { title, lines }, onClose) {
  const X = 110, Y = 30, PW = 740, PH = 410;
  const box = scene.add.container(0, 0).setDepth(70);
  const shade = scene.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.72).setOrigin(0).setInteractive();
  const panel = scene.add.rectangle(X, Y, PW, PH, 0x29366f).setOrigin(0).setStrokeStyle(4, 0xf7e26b).setInteractive();
  const face = scene.add.image(X + PW - 52, Y + 44, 'volta-portrait').setScale(2);
  const head = txt(scene, X + 24, Y + 18, title, 26, '#f7e26b', { fontFamily: TITLE, wordWrap: { width: PW - 130 } });
  const body = txt(scene, X + 24, Y + 86, lines.map((l) => `• ${l}`).join('\n'), 19, '#f4f4f4', { wordWrap: { width: PW - 48 }, lineSpacing: 6 });
  // long explanations shrink until they fit above the button
  for (let px = 24; body.height > PH - 170 && px >= 14; px -= 1) body.setFontSize(`${px}px`);
  const opened = scene.time.now;
  let done = false;
  const close = () => {
    if (done || scene.time.now - opened < 300) return;
    done = true;
    box.destroy();
    scene.explainClose = null;
    onClose();
  };
  const ok = button(scene, X + PW / 2 - 130, Y + PH - 72, 260, 56, t('explainOk'), close, 0x38b764);
  shade.on('pointerdown', close);
  box.add([shade, panel, face, head, body, ok]);
  scene.explainClose = close;
  babble(scene, 'volta', title);
  return close;
}
