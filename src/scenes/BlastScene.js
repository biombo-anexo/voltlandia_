import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { store } from '../save.js';
import { BLAST, BLAST_START, blastCircuit, blastOhms } from '../extras.js';
import { jingle, babble } from '../audio.js';
import { noteMistake } from '../explain.js';

/** Open the crystal charge puzzle over the scenes in `pause`; they come back when it closes. */
export function openBlast(caller, pause = []) {
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Blast', { resume: pause });
  caller.scene.bringToTop('Blast');
}

const Y0 = 236; // the wire the circuit runs along
const XL = 250, XR = 650; // where the branches split and join

// The rocks over Cueva Tesla: wire 60 Ω resistors in series and parallel so 250 to 400 mA
// heats the crystal charge and cracks them.
export class BlastScene extends Phaser.Scene {
  constructor() { super('Blast'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.closing = false;
    this.finished = false;
    this.series = BLAST_START.series;
    this.branches = BLAST_START.branches;
    this.row = 0;
    this.misses = 0;
    this.sayCount = 0;
  }

  create() {
    this.save = this.registry.get('save');
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.8).setOrigin(0).setInteractive();
    this.add.rectangle(14, 14, 932, 512, 0x29366f).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    txt(this, 34, 24, t('blastTitle'), 30, '#f7e26b', { fontFamily: TITLE });
    button(this, 786, 24, 140, 44, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);
    txt(this, 34, 70, t('blastGoal'), 19, '#f4f4f4', { wordWrap: { width: 890 } });

    // the circuit
    this.add.rectangle(30, 120, 900, 250, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x94b0c2);
    this.wires = this.add.graphics();
    this.labels = this.add.container(0, 0);
    this.crystal = this.add.graphics({ x: 760, y: Y0 });
    this.drawCrystal(0x9b4dd8);
    this.crystalGlow = this.add.image(760, Y0, 'glow').setScale(5).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.rocks = this.add.image(872, 168, 'rockpile').setScale(3);
    txt(this, 110, 330, `${BLAST.volts} V`, 20, '#f7e26b').setOrigin(0.5, 0);

    // the two choices
    const rowY = [386, 432];
    this.rowBg = rowY.map((y) => this.add.rectangle(30, y - 4, 410, 42, 0x333c57).setOrigin(0).setStrokeStyle(2, 0x566c86));
    txt(this, 42, rowY[0] + 2, t('blastBranches'), 18, '#f4f4f4');
    txt(this, 42, rowY[1] + 2, t('blastSeries'), 18, '#f4f4f4');
    const ctl = (y, key) => {
      button(this, 282, y - 2, 40, 36, '◀', () => this.change(key, -1), 0x566c86).label.setFontSize(18);
      const v = txt(this, 344, y, '', 22, '#f7e26b').setOrigin(0.5, 0);
      button(this, 368, y - 2, 40, 36, '▶', () => this.change(key, 1), 0x566c86).label.setFontSize(18);
      return v;
    };
    this.branchVal = ctl(rowY[0], 'branches');
    this.seriesVal = ctl(rowY[1], 'series');
    this.total = txt(this, 456, 384, '', 17, '#73eff7');
    this.amps = txt(this, 456, 410, '', 17, '#f4f4f4');
    this.fireBtn = button(this, 790, 382, 136, 50, t('blastFire'), () => this.fire(), 0xb13e53);
    txt(this, 456, 442, this.sys.game.device.input.touch ? '' : t('blastKeys'), 14, '#94b0c2');

    // Profe Volta's box
    this.add.rectangle(24, 470, 912, 60, 0xf4f4f4).setOrigin(0).setStrokeStyle(4, 0x1a1c2c);
    this.add.image(56, 500, 'volta-portrait').setScale(1.6);
    this.msg = txt(this, 84, 476, '', 19, '#1a1c2c', { wordWrap: { width: 830 }, lineSpacing: 0 });

    const k = this.input.keyboard;
    k.on('keydown-UP', () => this.pick(-1));
    k.on('keydown-DOWN', () => this.pick(1));
    k.on('keydown-LEFT', () => this.change(null, -1));
    k.on('keydown-RIGHT', () => this.change(null, 1));
    k.on('keydown-ENTER', () => (this.finished ? this.close() : this.fire()));
    k.on('keydown-SPACE', () => (this.finished ? this.close() : this.fire()));
    k.on('keydown-ESC', () => this.close());
    this.input.on('pointerdown', (pointer, over) => {
      if (this.finished && !(over && over.length) && this.time.now - this.finishedAt > 400) this.close();
    });

    this.say(t('blastTips')[0]);
    this.refresh();
    this.cameras.main.fadeIn(200, 26, 28, 44);
  }

  say(s) {
    this.sayCount++;
    this.msg.setFontSize(Math.round(19 * 1.3)).setText(s);
    for (let size = 18; this.msg.height > 52 && size >= 15; size--) this.msg.setFontSize(Math.round(size * 1.3));
  }

  pick(d) {
    if (this.finished) return;
    this.row = Phaser.Math.Clamp(this.row + d, 0, 1);
    this.refresh();
  }

  change(key, d) {
    if (this.finished || this.busy) return;
    const which = key || (this.row === 0 ? 'branches' : 'series');
    const max = which === 'series' ? BLAST.maxSeries : BLAST.maxBranches;
    this[which] = Phaser.Math.Clamp(this[which] + d, 1, max);
    if (key) this.row = key === 'branches' ? 0 : 1;
    this.amps.setText('');
    this.crystalGlow.setAlpha(0);
    babble(this, 'ohmito', 'tic');
    this.refresh();
  }

  refresh() {
    this.rowBg.forEach((r, i) => r.setStrokeStyle(2, i === this.row ? 0xf7e26b : 0x566c86));
    this.branchVal.setText(String(this.branches));
    this.seriesVal.setText(String(this.series));
    this.total.setText(t('blastTotal', this.series, this.branches, +blastOhms(this.series, this.branches).toFixed(1)));
    this.drawCircuit();
  }

  /** Battery on the left, the branches in the middle, the crystal charge on the right. */
  drawCircuit() {
    const g = this.wires.clear();
    this.labels.removeAll(true);
    const p = this.branches, s = this.series;
    const ys = Array.from({ length: p }, (_, i) => Y0 + (i - (p - 1) / 2) * 58);
    g.lineStyle(4, 0xf4f4f4);
    // battery (long plate +, short plate −) and the loop back underneath
    g.lineBetween(110, Y0, XL, Y0);
    g.lineBetween(110, Y0, 110, 286);
    g.lineBetween(110, 314, 110, 352);
    g.lineBetween(110, 352, 860, 352);
    g.lineBetween(860, 352, 860, Y0);
    g.lineBetween(800, Y0, 860, Y0);
    g.lineBetween(XR, Y0, 720, Y0);
    g.lineStyle(5, 0xf7e26b); g.lineBetween(88, 290, 132, 290);
    g.lineStyle(5, 0xf7e26b); g.lineBetween(98, 308, 122, 308);
    this.labels.add([txt(this, 140, 274, '+', 20, '#f7e26b'), txt(this, 140, 296, '−', 20, '#f7e26b')]);
    // the bus bars and the branches
    g.lineStyle(4, 0xf4f4f4);
    g.lineBetween(XL, ys[0], XL, ys[p - 1]);
    g.lineBetween(XR, ys[0], XR, ys[p - 1]);
    ys.forEach((y) => {
      const cx = Array.from({ length: s }, (_, k) => XL + ((XR - XL) * (k + 1)) / (s + 1));
      let x = XL;
      cx.forEach((c) => {
        g.lineStyle(4, 0xf4f4f4); g.lineBetween(x, y, c - 26, y);
        // zigzag resistor
        g.lineStyle(4, 0xef7d57);
        const pts = [[c - 26, y], [c - 20, y - 9], [c - 10, y + 9], [c, y - 9], [c + 10, y + 9], [c + 20, y - 9], [c + 26, y]];
        for (let i = 1; i < pts.length; i++) g.lineBetween(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
        this.labels.add(txt(this, c, y - 30, '60 Ω', 14, '#ffcd75').setOrigin(0.5, 0));
        x = c + 26;
      });
      g.lineStyle(4, 0xf4f4f4); g.lineBetween(x, y, XR, y);
    });
  }

  drawCrystal(color) {
    this.crystal.clear().fillStyle(color).lineStyle(3, 0x1a1c2c)
      .fillPoints([{ x: -40, y: 0 }, { x: 0, y: -26 }, { x: 40, y: 0 }, { x: 0, y: 26 }], true)
      .strokePoints([{ x: -40, y: 0 }, { x: 0, y: -26 }, { x: 40, y: 0 }, { x: 0, y: 26 }], true)
      .fillStyle(0xd8adff).fillRect(-6, -12, 10, 6);
  }

  fire() {
    if (this.finished || this.busy) return;
    const r = blastCircuit(this.series, this.branches);
    const ohms = this.isEs() ? String(r.ohms).replace('.', ',') : String(r.ohms);
    this.amps.setText(`I = ${BLAST.volts} V ÷ ${ohms} Ω = ${r.ma} mA`);
    if (r.outcome === 'boom') return this.boom(r);
    this.misses++;
    // series and parallel misses count toward a review with Profe Volta
    noteMistake(this.save, 'series');
    store(this.save);
    this.registry.set('save', this.save);
    if (r.outcome === 'fuse') {
      jingle(this.game, 'burnt');
      this.cameras.main.shake(250, 0.008);
      this.crystalGlow.setTint(0xff6060).setAlpha(0.9);
      this.tweens.add({ targets: this.crystalGlow, alpha: 0, duration: 700 });
    } else {
      this.crystalGlow.setTint(0xd8adff).setAlpha(0.35);
    }
    this.say(t('blastOut')[r.outcome](r.ma));
    // after each miss Profe Volta adds the next tip
    const n = this.sayCount, tip = t('blastTips')[Math.min(this.misses, 2)];
    this.time.delayedCall(2400, () => { if (this.sayCount === n && !this.finished) this.say(tip); });
  }

  isEs() { return t('blastFire') === 'Detonar'; }

  boom(r) {
    this.busy = true;
    this.crystalGlow.setTint(0xffffff).setAlpha(1);
    this.tweens.add({ targets: this.crystalGlow, scale: 9, alpha: 0, duration: 600 });
    this.drawCrystal(0xffffff);
    this.time.delayedCall(350, () => {
      jingle(this.game, 'capture');
      this.cameras.main.flash(300, 255, 240, 200).shake(400, 0.015);
      for (let i = 0; i < 18; i++) {
        const s = this.add.image(this.rocks.x, this.rocks.y, 'spark').setScale(4);
        const a = (i / 18) * Math.PI * 2;
        this.tweens.add({ targets: s, x: s.x + Math.cos(a) * 160, y: s.y + Math.sin(a) * 120, alpha: 0, duration: 700, onComplete: () => s.destroy() });
      }
      this.tweens.add({ targets: this.rocks, scale: 0, angle: 90, alpha: 0, duration: 450 });
      this.crystal.setVisible(false);
    });
    this.save.rocksGone = true;
    this.save.stats.stars += BLAST.stars;
    store(this.save);
    this.registry.set('save', this.save);
    this.say(t('blastOut').boom(r.ma));
    this.finished = true;
    this.finishedAt = this.time.now;
    this.fireBtn.label.setText(t('close'));
    this.time.delayedCall(450, () => { this.busy = false; });
  }

  close() {
    if (this.closing || this.busy) return;
    this.closing = true;
    this.resumeKeys.forEach((k) => this.scene.resume(k));
    const world = this.scene.get('World');
    if (world) world.rocksClosedAt = this.game.loop.time;
    if (this.finished && world && world.rocksBlown) world.rocksBlown();
    this.scene.stop();
  }
}
