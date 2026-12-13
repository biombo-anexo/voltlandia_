import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { logEntries } from '../extras.js';
import { LUMI_COLORS, worldsOpen } from '../logic.js';

/** Open the Spark log over the scenes in `pause`; they come back when it closes. */
export function openLog(caller, pause = []) {
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Log', { resume: pause });
  caller.scene.bringToTop('Log');
}

// The Spark log: every kind of Spark, unknown until met, a dark shape until caught.
export class LogScene extends Phaser.Scene {
  constructor() { super('Log'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.closing = false;
    this.world = data.world || null;
  }

  create() {
    const save = this.registry.get('save');
    // each world has its own page; it opens on the world the player is in
    const here = this.scene.get('World');
    const open = worldsOpen(save);
    if (!this.world || !open.includes(this.world)) this.world = here && here.area === 'volcano' && open.includes('volcano') ? 'volcano' : 'home';
    const list = logEntries(save, this.world);
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.8).setOrigin(0).setInteractive();
    this.add.rectangle(14, 14, 932, 512, 0x333c57).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    txt(this, 34, 24, t('logTitle'), 30, '#f7e26b', { fontFamily: TITLE });
    button(this, 786, 24, 140, 44, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);
    if (open.length > 1) {
      const other = this.world === 'home' ? 'volcano' : 'home';
      button(this, 556, 24, 214, 44, other === 'home' ? 'Voltlandia' : t('zoneNames').volcano, () => {
        this.scene.restart({ resume: this.resumeKeys, world: other });
      }, other === 'home' ? 0x38b764 : 0xd9502e).label.setFontSize(19);
    }
    const seen = list.filter((e) => e.status !== 'unknown').length;
    const caught = list.filter((e) => e.status === 'caught').length;
    txt(this, 34, 70, t('logCount', seen, caught, list.length), 21, '#73eff7');

    const zones = t('zoneNames');
    list.forEach((e, i) => {
      const x = 34 + (i % 3) * 300, y = 110 + Math.floor(i / 3) * 206;
      const known = e.status !== 'unknown', got = e.status === 'caught';
      this.add.rectangle(x, y, 288, 196, got ? 0x1a1c2c : 0x29293d).setOrigin(0).setStrokeStyle(3, got ? 0xf7e26b : 0x566c86);
      txt(this, x + 8, y + 4, `#${i + 1}`, 14, '#94b0c2');
      const color = e.caughtColors[0] || e.colors[0];
      if (known && this.textures.exists(`${e.id}-${color}`)) {
        const img = this.add.image(x + 54, y + 62, `${e.id}-${color}`).setScale(1.6);
        if (!got) img.setTintFill(0x0d0e18);
      } else {
        txt(this, x + 54, y + 44, '?', 44, '#566c86', { fontFamily: TITLE }).setOrigin(0.5, 0);
      }
      const name = known ? t('speciesNames')[e.id] : '???';
      txt(this, x + 108, y + 12, name, 24, '#f4f4f4', { fontFamily: TITLE });
      const status = got ? t('logCaught', e.count) : known ? t('logSeen') : t('logUnknown');
      txt(this, x + 108, y + 46, status, 17, got ? '#a7f070' : known ? '#ffcd75' : '#94b0c2');
      if (!known) {
        // a hint for the kinds never seen: the biome where they live
        txt(this, x + 10, y + 104, t('logLook', e.homes.map((z) => zones[z]).join(', ')), 15, '#ffcd75', { wordWrap: { width: 270 } });
        return;
      }
      // colour dots: bright for the colours caught, dim for the rest
      e.colors.forEach((c, j) => {
        const on = e.caughtColors.includes(c);
        this.add.circle(x + 116 + j * 22, y + 84, 7, Phaser.Display.Color.HexStringToColor(LUMI_COLORS[c].body).color, on ? 1 : 0.25)
          .setStrokeStyle(2, on ? 0xf4f4f4 : 0x566c86);
      });
      // once caught, the card says where each missing colour lives; when all are caught, the fun fact
      const facts = (got && e.missing.length
        ? [t('logLeds', e.leds, Math.min(...e.vfs)), ...e.missing.map((m) => t('logMissing', m.color, m.zones.map((z) => zones[z]).join(', ')))]
        : [
          t('logLeds', e.leds, Math.min(...e.vfs)),
          t('logHome', e.homes.map((z) => zones[z]).join(', ')),
          got ? t('logFacts')[e.id] : '',
        ]).filter(Boolean).join('\n');
      const f = txt(this, x + 10, y + 104, facts, 15, '#d4d9e4', { wordWrap: { width: 270 }, lineSpacing: -2 });
      for (let size = 14; f.height > 88 && size >= 12; size--) f.setFontSize(Math.round(size * 1.3));
    });

    const k = this.input.keyboard;
    k.on('keydown-ESC', () => this.close());
    k.on('keydown-B', () => this.close());
    this.cameras.main.fadeIn(180, 26, 28, 44);
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.resumeKeys.forEach((k) => this.scene.resume(k));
    this.scene.stop();
  }
}
