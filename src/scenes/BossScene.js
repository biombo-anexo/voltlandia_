import Phaser from 'phaser';
import { t, getLang } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { openCalc } from './CalcScene.js';
import { store } from '../save.js';
import { RESISTORS } from '../logic.js';
import { colorBands, formatOhms } from '../solver.js';
import { babble, bindMute, jingle, playMusic } from '../audio.js';
import { BOSSES, bossJudge, bossRange, bossStartIndex, bossUnit, bossValue } from '../bosses.js';
import { explainBoss, noteMistake, topicOfBoss } from '../explain.js';
import { openExplain } from './explainPanel.js';

const BAND_HEX = {
  black: 0x1a1c2c, brown: 0x8a4b2a, red: 0xd03030, orange: 0xf08a24, yellow: 0xf7e26b, green: 0x38b764,
  blue: 0x3b5dc9, violet: 0x8e44ad, grey: 0x94b0c2, white: 0xf4f4f4, gold: 0xd4af37, silver: 0xc0c0c0,
};

// Circuit panel (absolute screen coordinates).
const P = { x: 24, y: 76, w: 540, h: 270 };
const C = { left: P.x + 70, right: P.x + 440, top: P.y + 60, bottom: P.y + 200, resX: P.x + 250 };

/** A reading with a sensible number of decimals, with a comma in Spanish. */
export function fmtReading(v) {
  const d = v >= 100 ? 0 : v >= 10 ? 1 : 2;
  const s = String(+v.toFixed(d));
  return getLang() === 'es' ? s.replace('.', ',') : s;
}

// A boss fight: each phase is one circuit, a hit takes one energy point.
export class BossScene extends Phaser.Scene {
  constructor() { super('Boss'); }

  init(data) {
    this.id = data.id;
    this.boss = BOSSES[this.id];
    this.hp = this.boss.hp;
    this.tries = this.boss.tries;
    this.phase = 0;
    this.busy = false;
    this.finished = false;
    this.exiting = false; // the scene object is reused, so a past exit must not block this one
    this.intro = true;
    this.introStep = 0;
    this.sayCount = 0;
    this.misses = 0;
    this.explainClose = null;
    this.rIndex = bossStartIndex(this.boss.phases[0]);
  }

  get ph() { return this.boss.phases[this.phase]; }
  get ohms() { return RESISTORS[this.rIndex]; }

  create() {
    const W = 960;
    this.save = this.registry.get('save');
    // where the fight happens: the volcano's bosses fight by the lava, the gang in the lab
    const inVolcano = this.boss.world === 'volcano';
    const inLab = this.id !== 'supercap' && !inVolcano;
    const g = this.add.graphics();
    if (inVolcano) {
      g.fillGradientStyle(0x2a0f12, 0x2a0f12, 0xd9502e, 0xd9502e, 1).fillRect(0, 0, W, 360);
      g.fillStyle(0x4a2a2a).fillTriangle(180, 300, 420, 70, 660, 300);
      g.fillStyle(0xff8a3a).fillTriangle(385, 105, 455, 105, 420, 70);
      for (let i = 0; i < 5; i++) g.fillStyle(0x6a5a5a, 0.5).fillCircle(405 + i * 16, 45 - i * 9, 12 + i * 3);
      g.fillStyle(0x3a2a2e).fillRect(0, 300, W, 60);
      g.fillStyle(0xff6a2a).fillRect(0, 344, W, 10);
    } else {
      if (inLab) g.fillGradientStyle(0x1a1c2c, 0x1a1c2c, 0x333c57, 0x333c57, 1).fillRect(0, 0, W, 360);
      else g.fillGradientStyle(0x29366f, 0x29366f, 0x3b5dc9, 0x3b5dc9, 1).fillRect(0, 0, W, 360);
      g.fillStyle(inLab ? 0x566c86 : 0x8a6a4a).fillRect(0, 300, W, 60);
    }
    g.fillStyle(0xe8d8b0).fillRect(0, 360, W, 180);
    if (inLab) for (let i = 0; i < 8; i++) g.fillStyle(0x73eff7, 0.25).fillRect(30 + i * 120, 20, 60, 8);

    // the boss, big, with its energy bar
    this.sprite = this.add.image(770, 215, this.boss.tex).setScale(this.boss.hp > 1 ? 9 : 7);
    this.sprite.x = 1120;
    this.tweens.add({ targets: this.sprite, x: 770, duration: 600, ease: 'Back.out' });
    this.bob = this.tweens.add({ targets: this.sprite, y: 205, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    txt(this, 650, 108, t('bossHp'), 18, '#f4f4f4', { stroke: '#1a1c2c', strokeThickness: 4 });
    this.hpBar = this.add.graphics();

    const title = txt(this, 24, 18, t('bossNames')[this.id], 30, '#f4f4f4', { fontFamily: TITLE, stroke: '#1a1c2c', strokeThickness: 6 });
    if (title.width > 600) title.setFontSize(24);
    if (this.boss.hp > 1) {
      const tag = txt(this, title.x + title.width + 14, 24, t('bossBoss'), 22, '#b13e53', { fontFamily: TITLE, stroke: '#f4f4f4', strokeThickness: 4 });
      this.tweens.add({ targets: tag, scale: 1.12, duration: 400, yoyo: true, repeat: -1 });
    }
    // a plain calculator for the player's own sums (C key)
    this.calcBtn = button(this, W - 24 - 150, 58, 150, 42, t('calc') + (this.sys.game.device.input.touch ? '' : ' (C)'), () => openCalc(this, ['Boss']), 0x8a6a4a);
    this.calcBtn.label.setFontSize(20);
    this.triesText = txt(this, W - 24, 22, '', 24, '#f7e26b', { stroke: '#1a1c2c', strokeThickness: 5 }).setOrigin(1, 0);

    // circuit panel
    this.add.rectangle(P.x, P.y, P.w, P.h, 0xf4f4f4, 0.95).setOrigin(0).setStrokeStyle(4, 0x1a1c2c);
    this.circuit = this.add.graphics();
    this.labels = this.add.container(0, 0);
    this.targetText = txt(this, P.x + 14, P.y + 8, '', 20, '#257179');
    this.readText = txt(this, P.x + 14, P.y + P.h - 40, '', 22, '#1a1c2c');

    // controls (same places as a wild encounter)
    txt(this, 24, 356, t('pickR'), 20, '#1a1c2c');
    if (!this.sys.game.device.input.touch) txt(this, W - 24, 356, t('keys'), 18, '#1a1c2c').setOrigin(1, 0);
    this.prevBtn = button(this, 24, 384, 56, 56, '◀', () => this.change(-1), 0x566c86);
    this.add.rectangle(88, 384, 228, 56, 0xf4f4f4).setOrigin(0).setStrokeStyle(3, 0x1a1c2c);
    this.valueText = txt(this, 100, 398, '', 26, '#1a1c2c');
    this.miniRes = this.add.graphics();
    this.nextBtn = button(this, 324, 384, 56, 56, '▶', () => this.change(1), 0x566c86);
    this.connectBtn = button(this, 396, 384, 180, 56, t('connect'), () => this.connect(), 0x38b764);
    this.hintBtn = button(this, 592, 384, 150, 56, t('hint'), () => this.hint(), 0x5d275d);
    this.fleeBtn = button(this, 758, 384, 150, 56, t('flee'), () => this.flee(), 0x566c86);

    this.add.rectangle(24, 456, 912, 74, 0xf4f4f4).setOrigin(0).setStrokeStyle(4, 0x1a1c2c);
    this.msgPortrait = this.add.image(62, 493, 'volta-portrait').setScale(2).setVisible(false);
    this.msg = txt(this, 40, 466, '', 22, '#1a1c2c', { wordWrap: { width: 870 }, lineSpacing: 2 });
    this.more = txt(this, 912, 504, '▼', 18, '#b13e53').setVisible(false);
    this.tweens.add({ targets: this.more, y: 509, duration: 350, yoyo: true, repeat: -1 });

    const k = this.input.keyboard;
    k.on('keydown-LEFT', () => this.change(-1));
    k.on('keydown-RIGHT', () => this.change(1));
    k.on('keydown-A', () => this.change(-1));
    k.on('keydown-D', () => this.change(1));
    const go = () => (this.explainClose ? this.explainClose() : this.intro ? this.nextIntro() : this.finished ? this.exit() : this.connect());
    k.on('keydown-ENTER', go);
    k.on('keydown-SPACE', go);
    k.on('keydown-H', () => this.hint());
    k.on('keydown-C', () => openCalc(this, ['Boss']));
    k.on('keydown-ESC', () => (this.explainClose ? this.explainClose() : this.flee()));
    this.input.on('pointerdown', (pointer, over) => {
      if (this.explainClose) return; // the explanation handles its own presses
      if (this.intro) { if (this.time.now - this.stepAt > 250) this.nextIntro(); return; }
      if (over && over.length) return;
      if (this.finished && this.time.now - this.finishedAt > 300) this.exit();
    });

    playMusic(this, 'encounter');
    bindMute(this);
    this.drawCircuit();
    this.refresh();
    this.introLines = t('bossIntro')[this.id];
    this.more.setVisible(true);
    this.showIntro();
    this.cameras.main.fadeIn(300, 177, 62, 83);
  }

  showIntro() {
    this.stepAt = this.time.now;
    this.say(this.introLines[this.introStep], false);
    babble(this, 'sign', this.introLines[this.introStep]);
  }

  nextIntro() {
    if (!this.intro) return;
    this.introStep++;
    if (this.introStep < this.introLines.length) return this.showIntro();
    this.intro = false;
    this.more.setVisible(false);
    this.say(t('bossGoal', this.id, this.phase), true);
    this.refresh();
  }

  say(s, portrait = false) {
    this.sayCount++;
    this.msgPortrait.setVisible(portrait);
    this.msg.setX(portrait ? 96 : 40).setWordWrapWidth(portrait ? 810 : 870).setFontSize(`${Math.round(22 * 1.3)}px`).setText(s);
    for (let px = 26; this.msg.height > 68 && px >= 16; px -= 2) this.msg.setFontSize(`${px}px`);
    if (portrait) babble(this, 'volta', s);
  }

  change(d) {
    if (this.busy || this.finished || this.intro) return;
    this.rIndex = Phaser.Math.Clamp(this.rIndex + d, 0, RESISTORS.length - 1);
    this.refresh();
  }

  refresh() {
    const ph = this.ph;
    const unit = bossUnit(ph);
    this.valueText.setText(formatOhms(this.ohms));
    this.miniRes.clear();
    this.drawResistor(this.miniRes, 262, 412, 0.8);
    this.triesText.setText(t('tries', this.tries) + ' ' + '⚡'.repeat(Math.max(0, this.tries)));
    this.targetText.setText(t('bossTarget', ph.lo, ph.hi, unit));
    this.hpBar.clear().fillStyle(0x1a1c2c).fillRect(648, 132, 244, 20);
    const w = 240 / this.boss.hp;
    for (let i = 0; i < this.hp; i++) this.hpBar.fillStyle(0xb13e53).fillRect(650 + i * w, 134, w - 3, 16);
    const can = !this.busy && !this.finished && !this.intro;
    [this.prevBtn, this.nextBtn, this.connectBtn, this.fleeBtn].forEach((b) => b.setEnabled(can));
    this.hintBtn.setEnabled(can);
    this.drawCircuit();
  }

  /** A resistor with its colour bands, centred on x, y. */
  drawResistor(gr, x, y, s = 1) {
    gr.fillStyle(0xe0c08a).fillRoundedRect(x - 40 * s, y - 13 * s, 80 * s, 26 * s, 8 * s).lineStyle(2, 0x1a1c2c).strokeRoundedRect(x - 40 * s, y - 13 * s, 80 * s, 26 * s, 8 * s);
    colorBands(this.ohms).forEach((c, i) => gr.fillStyle(BAND_HEX[c] || 0x1a1c2c).fillRect(x + (-26 + i * 15) * s, y - 13 * s, 7 * s, 26 * s));
  }

  drawCircuit() {
    const ph = this.ph;
    const gr = this.circuit.clear();
    this.labels.removeAll(true);
    const label = (x, y, s, color = '#1a1c2c') => this.labels.add(txt(this, x, y, s, 18, color).setOrigin(0.5));
    // wires
    gr.lineStyle(5, 0x1a1c2c);
    gr.strokeRect(C.left, C.top, C.right - C.left, C.bottom - C.top);
    // battery on the left
    const by = (C.top + C.bottom) / 2;
    gr.fillStyle(0xf4f4f4).fillRect(C.left - 20, by - 26, 40, 52);
    gr.lineStyle(5, 0x1a1c2c).lineBetween(C.left - 18, by - 8, C.left + 18, by - 8);
    gr.lineStyle(3, 0x1a1c2c).lineBetween(C.left - 10, by + 8, C.left + 10, by + 8);
    label(C.left - 46, by, `${String(ph.volts).replace('.', getLang() === 'es' ? ',' : '.')} V`, '#b13e53');
    // the resistor on top
    gr.fillStyle(0xf4f4f4).fillRect(C.resX - 48, C.top - 18, 96, 36);
    this.drawResistor(gr, C.resX, C.top);
    label(C.resX, C.top - 32, `R = ${formatOhms(this.ohms)}`);
    // the part on the right
    const px = C.right;
    gr.fillStyle(0xf4f4f4).fillRect(px - 26, by - 34, 52, 68);
    gr.lineStyle(4, 0x1a1c2c);
    if (ph.part === 'cap') {
      gr.lineBetween(px - 20, by - 6, px + 20, by - 6).lineBetween(px - 20, by + 6, px + 20, by + 6);
      if (ph.kind === 'tau') label(px + 52, by, `C = ${String(ph.c).replace('.', getLang() === 'es' ? ',' : '.')} F`, '#257179');
    } else if (ph.part === 'button') {
      gr.lineBetween(px, by - 30, px, by - 10).lineBetween(px, by + 10, px, by + 30).lineBetween(px - 14, by - 14, px, by + 10);
      gr.fillStyle(0xb13e53).fillCircle(px - 14, by - 16, 5);
    } else if (ph.part === 'heater') {
      // a heating coil: a zigzag that glows red-hot
      gr.lineStyle(4, 0xd9502e);
      for (let i = 0; i < 6; i++) gr.lineBetween(px - 12 + (i % 2) * 24, by - 26 + i * 9, px + 12 - (i % 2) * 24, by - 17 + i * 9);
      label(px + 54, by, `${String(ph.volts).replace('.', getLang() === 'es' ? ',' : '.')} V`, '#b13e53');
    } else if (ph.part === 'divider') {
      gr.fillStyle(0xe0c08a).fillRect(px - 12, by - 30, 24, 60).lineStyle(2, 0x1a1c2c).strokeRect(px - 12, by - 30, 24, 60);
      label(px + 54, by, '1 kΩ', '#257179');
    } else {
      // led, diode or transistor base: a diode symbol
      gr.fillStyle(ph.part === 'led' ? 0xd03030 : 0x1a1c2c).fillTriangle(px - 16, by - 14, px + 16, by - 14, px, by + 12);
      gr.lineStyle(4, 0x1a1c2c).lineBetween(px - 16, by + 14, px + 16, by + 14);
      if (ph.vf) label(px + 54, by, `${String(ph.vf).replace('.', getLang() === 'es' ? ',' : '.')} V`, '#257179');
    }
  }

  connect() {
    if (this.busy || this.finished || this.intro) return;
    const ph = this.ph;
    const r = bossJudge(ph, this.ohms);
    this.save.stats.connects = (this.save.stats.connects || 0) + 1;
    const reading = t('bossReading', ph.kind, fmtReading(r.value));
    this.readText.setText(reading);
    this.busy = true;
    if (r.result === 'hit') {
      this.hp--;
      this.cameras.main.shake(220, 0.01);
      this.tweens.add({ targets: this.sprite, alpha: 0.2, duration: 90, yoyo: true, repeat: 3 });
      if (this.hp <= 0) return this.win(reading);
      this.say(`${reading}. ${t('bossHit', false)}`, true);
      this.time.delayedCall(1600, () => {
        this.phase++;
        this.rIndex = bossStartIndex(this.ph);
        this.readText.setText('');
        this.busy = false;
        this.say(t('bossGoal', this.id, this.phase), true);
        this.refresh();
      });
    } else {
      this.tries--;
      this.misses++;
      this.tweens.add({ targets: this.sprite, angle: 8, duration: 80, yoyo: true, repeat: 2 });
      // every miss counts toward a review of its topic
      noteMistake(this.save, topicOfBoss(ph));
      this.registry.set('reviewEnc', null);
      store(this.save);
      this.say(`${reading}. ${t('bossMiss', r.dir, ph.kind)}`, true);
      // Profe Volta explains the miss with the formula and the player's numbers
      const ohms = this.ohms;
      const ex = explainBoss(ph, ohms, this.misses >= 3 || this.tries <= 1);
      this.time.delayedCall(900, () => {
        if (this.finished) return;
        openExplain(this, t('explainBoss', ex, formatOhms(ohms), fmtReading(r.value), bossUnit(ph)), () => {
          if (this.tries <= 0) return this.lose(reading);
          this.busy = false;
          this.refresh();
        });
      });
    }
    this.refresh();
  }

  hint() {
    if (this.busy || this.finished || this.intro) return;
    const [a, b] = bossRange(this.ph);
    this.save.stats.hints = (this.save.stats.hints || 0) + 1;
    this.say(t('bossHint', a, b), true);
  }

  win(reading) {
    this.finished = true;
    this.busy = false;
    if (!this.save.bosses.includes(this.id)) {
      this.save.bosses.push(this.id);
      this.save.stats.stars = (this.save.stats.stars || 0) + this.boss.stars;
    }
    store(this.save);
    jingle(this.game, 'capture');
    this.bob.stop();
    this.tweens.add({ targets: this.sprite, angle: 360, scale: this.sprite.scale * 0.8, duration: 700 });
    this.say(`${reading}. ${t('bossHit', true)} ${t('bossWin', t('bossNames')[this.id], this.boss.stars)}`, true);
    this.finishedAt = this.time.now;
    this.more.setVisible(true);
    this.refresh();
  }

  lose(reading) {
    this.finished = true;
    this.busy = false;
    store(this.save);
    jingle(this.game, 'burnt');
    this.say(`${reading}. ${t('bossLose')}`, true);
    this.finishedAt = this.time.now;
    this.more.setVisible(true);
    this.refresh();
  }

  flee() {
    if (this.busy || this.finished || this.intro) return;
    this.exit();
  }

  exit() {
    if (this.exiting) return;
    this.exiting = true;
    this.registry.set('save', this.save);
    this.cameras.main.fadeOut(250, 26, 28, 44);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.wake('World');
      this.scene.wake('UI');
      this.scene.stop();
    });
  }
}

// kept for tests: the reading shown for a given resistor
export const readingFor = (ph, ohms) => fmtReading(bossValue(ph, ohms));
