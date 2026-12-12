import Phaser from 'phaser';
// Shared text styles and a simple pixel button.
// VT323 for body text and numbers (clear digits), Pixelify Sans for titles and buttons.
export const FONT = 'VT323, monospace';
export const TITLE = '"Pixelify Sans", monospace';

export function txt(scene, x, y, s, size = 24, color = '#f4f4f4', extra = {}) {
  const title = extra.fontFamily === TITLE;
  const px = title ? size : Math.round(size * 1.3);
  return scene.add.text(x, y, s, { fontFamily: FONT, color, ...extra, fontSize: `${px}px` });
}

export function button(scene, x, y, w, h, label, onPress, color = 0x3b5dc9) {
  const g = scene.add.container(x, y);
  const shadow = scene.add.rectangle(4, 4, w, h, 0x1a1c2c).setOrigin(0);
  const bg = scene.add.rectangle(0, 0, w, h, color).setOrigin(0).setStrokeStyle(3, 0x1a1c2c);
  const t = txt(scene, w / 2, h / 2, label, 24, '#f4f4f4', { fontFamily: TITLE }).setOrigin(0.5);
  g.add([shadow, bg, t]);
  bg.setInteractive({ useHandCursor: true })
    .on('pointerover', () => bg.setFillStyle(Phaser.Display.Color.IntegerToColor(color).lighten(15).color))
    .on('pointerout', () => bg.setFillStyle(color))
    .on('pointerdown', () => { g.y = y + 2; })
    .on('pointerup', () => { g.y = y; onPress(); });
  g.label = t;
  g.setEnabled = (on) => { g.setAlpha(on ? 1 : 0.45); on ? bg.setInteractive() : bg.disableInteractive(); };
  return g;
}
