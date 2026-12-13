import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { openCalc } from './CalcScene.js';
import { store } from '../save.js';
import { judge, hintNumbers, battleGuide, needsTutorial, RESISTORS, MAX_TRIES, LUMI_COLORS, texOf, vfTotal } from '../logic.js';
import { colorBands, formatOhms } from '../solver.js';
import { babble, bindMute, jingle, playMusic } from '../audio.js';
import { openLessons } from './LessonScene.js';
import { markSeen, firstOfKind } from '../extras.js';
import { labReading, labNudge } from '../lab.js';
import { explainMiss, noteMistake } from '../explain.js';
import { openExplain } from './explainPanel.js';

const BAND_HEX = {
  black: 0x1a1c2c, brown: 0x8a4b2a, red: 0xd03030, orange: 0xf08a24, yellow: 0xf7e26b, green: 0x38b764,
  blue: 0x3b5dc9, violet: 0x8e44ad, grey: 0x94b0c2, white: 0xf4f4f4, gold: 0xd4af37, silver: 0xc0c0c0,
};

// Circuit layout inside the panel (absolute screen coordinates).
const P = { x: 24, y: 76, w: 540, h: 270 };
const C = { left: P.x + 80, right: P.x + 450, top: P.y + 50, bottom: P.y + 220, batY: P.y + 135, ledY: P.y + 135, resX: P.x + 265 };

// The scenery behind a wild Spark looks like the zone it was found in.
const SCENERY = {
  town: { sky: [0x29366f, 0x41a6f6], ground: 0x38b764, patch: 0x257179 },
  forest: { sky: [0x0f2a1c, 0x2f6a44], ground: 0x2f7a4a, patch: 0x1f5a3a },
  meadow: { sky: [0x5aa0e6, 0xffd9a0], ground: 0x7cc35a, patch: 0xe0b85a },
  lake: { sky: [0x3b6fb0, 0xbfe3ff], ground: 0x6aa85a, patch: 0x3b5dc9 },
  hills: { sky: [0x6a3d5a, 0xf0a060], ground: 0xc7a75a, patch: 0x8a6a4a },
  cave: { sky: [0x07060c, 0x231c36], ground: 0x3c3552, patch: 0x2f8f74 },
  volcano: { sky: [0x2a0f12, 0xd9502e], ground: 0x3a2a2e, patch: 0xe86a2a },
};

export class EncounterScene extends Phaser.Scene {
  constructor() { super('Encounter'); }

  init(enc) {
    this.enc = enc;
    this.tries = MAX_TRIES;
    this.rIndex = RESISTORS.indexOf(1000);
    this.hintLevel = 0;
    this.busy = false;
    this.finished = false;
    this.exiting = false; // the scene object is reused, so a past exit must not block this one
    this.lit = 0;
    this.teaching = false;
    this.freeTry = false;
    this.sayCount = 0;
    this.step = 0;
    this.tutBox = null;
    this.misses = 0;
    this.arrowMark = null;
    this.labOpen = false;
    this.labUsed = false;
    this.labBox = null;
    this.explainClose = null;
  }

  create() {
    const W = 960;
    const save = this.registry.get('save');
    this.save = save;
    // the Spark log notes every kind the player meets
    if (markSeen(save, this.enc.species || 'lumi')) store(save);
    this.drawScenery(this.enc.zone || 'town');

    this.lumi = this.add.image(760, 205, texOf(this.enc)).setScale(5);
    this.lumi.x = 1100;
    this.tweens.add({ targets: this.lumi, x: 760, duration: 500, ease: 'Back.out' });
    playMusic(this, 'encounter');
    bindMute(this);
    this.time.delayedCall(350, () => babble(this, 'lumi', 'lumi lumi'));
    this.bob = this.tweens.add({ targets: this.lumi, y: 195, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.ohmito = this.add.image(650, 300, 'ohmito').setScale(3);

    const title = txt(this, 24, 18, t('wild', this.enc.species || 'lumi', this.enc.color), 32, '#f4f4f4', { fontFamily: TITLE, stroke: '#1a1c2c', strokeThickness: 6 });
    if (title.width > 660) title.setFontSize(26);
    this.triesText = txt(this, W - 24, 22, '', 24, '#f7e26b', { stroke: '#1a1c2c', strokeThickness: 5 }).setOrigin(1, 0);
    // Profe Volta's full explanation, with this Lumi's numbers
    this.theoryBtn = button(this, W - 24 - 140, 64, 140, 44, t('theory') + (this.sys.game.device.input.touch ? '' : ' (T)'), () => this.theory(), 0x3b5dc9);
    this.theoryBtn.label.setFontSize(18);
    // Volta's Lab: the resistor calculator built with Shelled
    this.labBtn = button(this, W - 24 - 140 - 8 - 96, 64, 96, 44, t('lab') + (this.sys.game.device.input.touch ? '' : ' (L)'), () => this.openLab(), 0x257179);
    this.labBtn.label.setFontSize(18);
    // a plain calculator for the player's own sums (C key)
    this.calcBtn = button(this, W - 24 - 140 - 8 - 96 - 8 - 104, 64, 104, 44, t('calc') + (this.sys.game.device.input.touch ? '' : ' (C)'), () => this.openCalc(), 0x8a6a4a);
    this.calcBtn.label.setFontSize(18);

    this.drawCircuit();

    // controls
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

    // message box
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
    k.on('keydown-ENTER', () => (this.explainClose ? this.explainClose() : this.labOpen ? this.useLab() : this.teaching ? this.nextStep() : this.finished ? this.exit() : this.connect()));
    k.on('keydown-SPACE', () => (this.explainClose ? this.explainClose() : this.labOpen ? this.useLab() : this.teaching ? this.nextStep() : this.finished ? this.exit() : this.connect()));
    k.on('keydown-H', () => this.hint());
    k.on('keydown-T', () => this.theory());
    k.on('keydown-ESC', () => (this.explainClose ? this.explainClose() : this.labOpen ? this.closeLab() : this.flee()));
    k.on('keydown-L', () => (this.labOpen ? this.closeLab() : this.openLab()));
    k.on('keydown-C', () => this.openCalc());
    this.input.on('pointerdown', (pointer, over) => {
      if (this.labOpen || this.explainClose) return; // the lab and the explanation handle their own presses
      if (over && over.length && !this.teaching) return; // a button handles its own press
      if (this.teaching) { if (this.time.now - this.stepAt > 250) this.nextStep(); return; }
      if (this.finished && this.time.now - this.finishedAt > 300) this.exit();
    });

    const leds = this.enc.leds || 1;
    this.say(t('ledVf', vfTotal(this.enc), leds, this.enc.vf) + ' · ' + t('battery') + ': ' + this.enc.volts + ' V' + (leds > 1 ? '. ' + t('twinNote', leds) : ''));
    this.refresh();
    if (needsTutorial(save)) this.startTutorial();
    this.cameras.main.fadeIn(250, 247, 226, 107);
  }

  // Profe Volta walks the player through the circuit before the first capture.
  startTutorial() {
    this.teaching = true;
    this.step = 0;
    this.tutLines = t('tut', this.enc);
    // boxes around what each line talks about: circuit, battery, LED, resistor, current, Ohm's law,
    // picker, Lab button, Hint + Theory, picker + Connect (one entry can hold several boxes)
    const res = [C.resX - 78, C.top - 26, 156, 84];
    this.tutBoxes = [
      [P.x - 4, P.y - 4, P.w + 8, P.h + 8],
      [C.left - 84, C.batY - 52, 116, 84],
      [C.right - 32, C.ledY - 42, 116, 84],
      res,
      [P.x + 10, P.y + P.h - 44, 280, 40],
      [res, [P.x + 10, P.y + P.h - 44, 280, 40]],
      [18, 378, 368, 68],
      [686, 58, 108, 56],
      [[586, 378, 162, 68], [960 - 24 - 146, 58, 152, 56]],
      [18, 378, 566, 68],
    ];
    this.tutBox = this.add.graphics().setDepth(50);
    this.tweens.add({ targets: this.tutBox, alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
    this.more.setVisible(true);
    this.showStep();
  }

  showStep() {
    this.stepAt = this.time.now;
    const b = this.tutBoxes[this.step];
    this.tutBox.clear().lineStyle(4, 0xf7e26b);
    (Array.isArray(b[0]) ? b : [b]).forEach(([x, y, w, h]) => this.tutBox.strokeRoundedRect(x, y, w, h, 8));
    // an example reading while Profe Volta points at the current
    this.currentText.setText(this.step === 4 || this.step === 5 ? t('current', '? mA') : '');
    this.say(this.tutLines[this.step], true);
    this.refresh();
  }

  nextStep() {
    if (!this.teaching) return;
    this.step++;
    if (this.step < this.tutLines.length - 1) return this.showStep();
    if (this.step === this.tutLines.length - 1) {
      // last line stays up while the player tries: controls come back, the picker stays marked
      this.showStep();
      this.teaching = false;
      this.freeTry = true;
      this.more.setVisible(false);
      this.refresh();
      this.time.delayedCall(6000, () => this.tutBox && this.tutBox.destroy());
    }
  }

  get ohms() { return RESISTORS[this.rIndex]; }

  say(s, portrait = false) {
    this.sayCount++;
    // true: Profe Volta talks; a texture key: that Spark talks
    if (portrait) this.msgPortrait.setTexture(portrait === true ? 'volta-portrait' : portrait);
    this.msgPortrait.setVisible(!!portrait);
    this.msg.setX(portrait ? 96 : 40).setWordWrapWidth(portrait ? 810 : 870).setFontSize(`${Math.round(22 * 1.3)}px`).setText(s);
    // a long line shrinks until it fits the box
    for (let px = 26; this.msg.height > 68 && px >= 16; px -= 2) this.msg.setFontSize(`${px}px`);
    if (portrait) babble(this, portrait === true ? 'volta' : 'lumi', s);
  }

  drawScenery(zone) {
    const W = 960;
    const sc = SCENERY[zone] || SCENERY.town;
    const g = this.add.graphics();
    g.fillGradientStyle(sc.sky[0], sc.sky[0], sc.sky[1], sc.sky[1], 1).fillRect(0, 0, W, 360);
    if (zone === 'forest') {
      // tall dark trunks and a canopy
      for (let i = 0; i < 9; i++) { g.fillStyle(0x3d2a1e).fillRect(40 + i * 110, 40, 22, 330); g.fillStyle(0x1f5a3a).fillCircle(51 + i * 110, 40, 70); }
    } else if (zone === 'meadow') {
      g.fillStyle(0xfff1a0, 0.9).fillCircle(860, 70, 40);
      for (let i = 0; i < 40; i++) g.fillStyle([0xef7d57, 0xf2c12e, 0x9b4dd8][i % 3]).fillCircle(20 + i * 24, 368 + (i % 2) * 8, 5);
    } else if (zone === 'lake') {
      g.fillStyle(0x3b5dc9).fillRect(0, 300, W, 60);
      g.fillStyle(0xbfe3ff, 0.5).fillRect(80, 318, 200, 3).fillRect(420, 334, 260, 3);
    } else if (zone === 'hills') {
      g.fillStyle(0x6e5a48).fillTriangle(0, 360, 260, 150, 520, 360).fillTriangle(380, 360, 680, 110, 960, 360);
      g.fillStyle(0x73eff7).fillRect(170, 250, 10, 110);
      g.lineStyle(3, 0x73eff7, 0.8).lineBetween(175, 250, 150, 215).lineBetween(150, 215, 190, 190);
    } else if (zone === 'volcano') {
      // a smoking cone and rivers of lava
      g.fillStyle(0x4a2a2a).fillTriangle(260, 360, 520, 90, 780, 360);
      g.fillStyle(0xff8a3a).fillTriangle(480, 130, 560, 130, 520, 90);
      g.fillStyle(0xffcd75, 0.8).fillCircle(520, 80, 18);
      for (let i = 0; i < 5; i++) g.fillStyle(0x6a5a5a, 0.5).fillCircle(500 + i * 18, 60 - i * 12, 14 + i * 3);
      g.fillStyle(0xff6a2a).fillRect(0, 344, 960, 10);
    } else if (zone === 'cave') {
      g.fillStyle(0x16131f);
      for (let i = 0; i < 12; i++) g.fillTriangle(i * 85, 0, i * 85 + 50, 0, i * 85 + 25, 60 + (i % 3) * 30);
      for (let i = 0; i < 6; i++) g.fillStyle(i % 2 ? 0xd8adff : 0x9fffd0, 0.6).fillCircle(60 + i * 170, 120 + (i % 2) * 90, 6);
    }
    g.fillStyle(sc.ground).fillRect(0, 360, W, 180);
    g.fillStyle(sc.patch).fillEllipse(760, 300, 280, 56);
    g.fillStyle(sc.patch).fillEllipse(650, 335, 150, 30);
  }

  /** Where the LEDs sit on the right wire: one in the middle, or two in series. */
  ledSpots() {
    const n = this.enc.leds || 1;
    if (n === 1) return [C.ledY];
    // two LEDs sit 76 px apart; three share the same wire 56 px apart
    const gap = n === 2 ? 76 : 56;
    return Array.from({ length: n }, (_, i) => C.ledY + (i - (n - 1) / 2) * gap);
  }

  drawCircuit() {
    const g = this.add.graphics();
    g.fillStyle(0x1a1c2c, 0.85).fillRoundedRect(P.x, P.y, P.w, P.h, 10);
    g.fillStyle(0x29366f, 1);
    for (let x = P.x + 12; x < P.x + P.w; x += 20) for (let y = P.y + 12; y < P.y + P.h; y += 20) g.fillRect(x, y, 2, 2);
    // wires
    g.lineStyle(5, 0x94b0c2);
    g.strokeRect(C.left, C.top, C.right - C.left, C.bottom - C.top);
    // battery: gap in the left wire with long (+) and short (-) plates
    g.fillStyle(0x1a1c2c).fillRect(C.left - 6, C.batY - 18, 12, 36);
    g.fillStyle(0xf4f4f4).fillRect(C.left - 26, C.batY - 12, 52, 6);
    g.fillStyle(0xf4f4f4).fillRect(C.left - 14, C.batY + 6, 28, 6);
    txt(this, C.left - 30, C.batY - 46, '+', 22, '#ef7d57');
    txt(this, C.left - 66, C.batY - 14, `${this.enc.volts} V`, 26, '#f7e26b').setOrigin(1, 0).setX(C.left - 32);
    // LED on the right wire: triangle pointing down (current flows down) and a bar
    const spots = this.ledSpots();
    spots.forEach((y) => g.fillStyle(0x1a1c2c).fillRect(C.right - 6, y - 22, 12, 44));
    const col = Phaser.Display.Color.HexStringToColor(LUMI_COLORS[this.enc.color].body).color;
    this.ledColor = col;
    this.ledGlows = spots.map((y) => this.add.circle(C.right, y, spots.length > 1 ? 28 : 34, col, 0));
    this.ledGlow = this.ledGlows[0];
    this.ledShape = this.add.graphics();
    this.drawLed(false);
    spots.forEach((y) => {
      txt(this, C.right + 26, y - 30, 'LED', 20, '#f4f4f4');
      txt(this, C.right + 26, y - 6, `${this.enc.vf} V`, 20, '#73eff7');
    });
    // resistor body on the top wire (redrawn on change)
    g.fillStyle(0x1a1c2c).fillRect(C.resX - 70, C.top - 6, 140, 12);
    this.resG = this.add.graphics();
    this.resLabel = txt(this, C.resX, C.top + 26, '', 22, '#f4f4f4').setOrigin(0.5, 0);
    this.currentText = txt(this, P.x + 20, P.y + P.h - 36, '', 24, '#f4f4f4');
    // current dots that run along the loop: battery + → resistor → LED → back
    this.path = new Phaser.Curves.Path(C.left, C.batY - 20)
      .lineTo(C.left, C.top).lineTo(C.right, C.top).lineTo(C.right, C.bottom).lineTo(C.left, C.bottom).lineTo(C.left, C.batY + 20);
    this.dots = [];
    for (let i = 0; i < 16; i++) this.dots.push(this.add.image(0, 0, 'spark').setScale(3).setVisible(false));
    this.flowT = 0;
    this.flowSpeed = 0;
  }

  drawLed(burnt) {
    const g = this.ledShape.clear();
    const x = C.right;
    this.ledSpots().forEach((y) => {
      g.fillStyle(burnt ? 0x566c86 : this.ledColor).fillTriangle(x - 18, y - 14, x + 18, y - 14, x, y + 12);
      g.fillStyle(0xf4f4f4).fillRect(x - 18, y + 12, 36, 4);
      if (burnt) { g.lineStyle(4, 0x1a1c2c); g.lineBetween(x - 14, y - 12, x + 14, y + 12); g.lineBetween(x + 14, y - 12, x - 14, y + 12); }
    });
  }

  drawResistor(g, cx, cy, w, h) {
    g.fillStyle(0xe8c39e).fillRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 3);
    g.lineStyle(3, 0x1a1c2c).strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 3);
    const bands = colorBands(this.ohms);
    const xs = [-0.3, -0.12, 0.06, 0.32];
    bands.forEach((b, i) => g.fillStyle(BAND_HEX[b]).fillRect(cx + xs[i] * w - w * 0.04, cy - h / 2 + 2, w * 0.08, h - 4));
  }

  refresh() {
    this.valueText.setText(formatOhms(this.ohms));
    this.miniRes.clear();
    this.drawResistor(this.miniRes, 262, 412, 84, 26);
    this.resG.clear();
    this.drawResistor(this.resG, C.resX, C.top, 120, 34);
    this.resLabel.setText(formatOhms(this.ohms));
    this.triesText.setText(t('tries', this.tries) + ' ' + '⚡'.repeat(this.tries));
    const can = !this.busy && !this.finished && !this.teaching;
    [this.prevBtn, this.nextBtn, this.connectBtn, this.fleeBtn].forEach((b) => b.setEnabled(can));
    this.hintBtn.setEnabled(can && this.hintLevel <= 3);
    this.theoryBtn.setEnabled(!this.busy && !this.teaching && !this.exiting);
    this.labBtn.setEnabled(can);
  }

  resetLight() {
    this.lit = 0;
    this.ledGlows.forEach((c) => c.setAlpha(0));
    this.flowSpeed = 0;
    this.dots.forEach((d) => d.setVisible(false));
    this.currentText.setText('');
    this.lumi.setTexture(texOf(this.enc));
  }

  /** Blink a frame around the ◀ or ▶ button that Profe Volta points at. */
  pointArrow(dir) {
    this.clearArrow();
    const x = dir === 'up' ? 324 : 24;
    const g = this.add.graphics().setDepth(40);
    g.lineStyle(4, 0xf7e26b).strokeRoundedRect(x - 6, 378, 68, 68, 8);
    this.arrowMark = g;
    this.tweens.add({ targets: g, alpha: 0.25, duration: 380, yoyo: true, repeat: -1 });
  }

  clearArrow() {
    if (this.arrowMark) { this.tweens.killTweensOf(this.arrowMark); this.arrowMark.destroy(); this.arrowMark = null; }
  }

  change(d) {
    if (this.busy || this.finished || this.teaching) return;
    this.clearArrow();
    this.rIndex = Phaser.Math.Clamp(this.rIndex + d, 0, RESISTORS.length - 1);
    this.resetLight();
    this.drawLed(false);
    this.refresh();
  }

  connect() {
    if (this.busy || this.finished || this.teaching) return;
    this.busy = true;
    const r = judge(this.enc, this.ohms);
    this.save.stats.connects++;
    const ma = r.amps * 1000;
    this.currentText.setText(t('current', `${ma < 0.05 ? '0' : ma.toFixed(1)} mA`));
    // light and current flow scale with the real current
    this.lit = Phaser.Math.Clamp(r.amps / 0.02, 0, 1.2);
    this.flowSpeed = Phaser.Math.Clamp(r.amps * 12, 0, 0.6);
    this.dots.forEach((d) => d.setVisible(r.amps > 0.0005));
    this.tweens.add({ targets: this.ledGlows, alpha: Math.min(0.9, this.lit * 0.75), duration: 200 });
    if (r.amps >= 0.005) this.lumi.setTexture(texOf(this.enc, true));

    const free = this.freeTry;
    this.freeTry = false;
    if (free && this.tutBox) { this.tutBox.destroy(); this.tutBox = null; }
    if (r.outcome === 'capture') return this.capture();
    if (!free) this.tries--;
    const burnt = r.outcome === 'burnt';
    if (burnt) {
      this.save.stats.burnt++;
      jingle(this.game, 'burnt');
      this.cameras.main.shake(300, 0.01);
      // the LED goes dark and the Spark is frightened: wide eyes, open mouth, trembling
      this.time.delayedCall(250, () => {
        this.resetLight(); this.drawLed(true); this.smoke();
        this.lumi.setTexture(`${texOf(this.enc)}-scared`);
        this.tweens.add({ targets: this.lumi, angle: 5, duration: 70, yoyo: true, repeat: 7, onComplete: () => this.lumi.setAngle(0) });
      });
      this.tweens.add({ targets: this.lumi, x: 790, duration: 60, yoyo: true, repeat: 3 });
      this.time.delayedCall(900, () => {
        if (!this.finished) this.say(Phaser.Utils.Array.GetRandom(t('sparkScared')), `${texOf(this.enc)}-scared`);
      });
    } else if (r.outcome === 'hot') {
      this.lumi.setTint(0xff8080);
      this.tweens.add({ targets: this.lumi, angle: 6, duration: 80, yoyo: true, repeat: 3, onComplete: () => this.lumi.clearTint().setAngle(0) });
    }
    this.say(t('out')[r.outcome]);
    this.misses++;
    // a miss on LED circuits counts toward a review with Profe Volta
    noteMistake(this.save, 'led');
    this.registry.set('reviewEnc', this.enc);
    const guide = battleGuide(this.enc, this.ohms, this.misses, this.tries);
    store(this.save);
    this.refresh();
    // Profe Volta explains the miss step by step, then points the way
    this.time.delayedCall(burnt ? 2600 : 1100, () => {
      if (this.finished) return;
      const ex = explainMiss(this.enc, this.ohms, !!guide && guide.level >= 3);
      openExplain(this, t('explainLed', ex, formatOhms(this.ohms)), () => this.afterExplain(guide, free));
    });
  }

  /** After the explanation: the Spark runs away on the last try, otherwise Volta points the way. */
  afterExplain(guide, free) {
    this.busy = false;
    if (this.tries <= 0) return this.lose();
    this.refresh();
    if (!guide) return;
    this.say(t('guide', guide), true);
    this.pointArrow(guide.dir);
    if (labNudge(this.tries) && !this.labUsed) {
      const last = this.sayCount;
      this.pulse(this.labBtn);
      this.time.delayedCall(4200, () => { if (this.sayCount === last && !this.finished) this.say(t('labNudge'), true); });
    }
    if (free) {
      const again = this.sayCount;
      this.time.delayedCall(4200, () => { if (this.sayCount === again && !this.finished) this.say(t('tutAfter'), true); });
    }
  }

  smoke() {
    for (let i = 0; i < 8; i++) {
      const ly = Phaser.Utils.Array.GetRandom(this.ledSpots());
      const p = this.add.rectangle(C.right + Phaser.Math.Between(-10, 10), ly, 10, 10, 0x94b0c2, 0.9);
      this.tweens.add({ targets: p, y: C.ledY - 70 - Math.random() * 40, x: p.x + Phaser.Math.Between(-30, 30), alpha: 0, scale: 2.5, duration: 900, delay: i * 60, onComplete: () => p.destroy() });
    }
  }

  capture() {
    this.clearArrow();
    const perfect = this.hintLevel === 0 && !this.labUsed;
    const newKind = firstOfKind(this.save, this.enc.species || 'lumi');
    if (newKind) this.save.stats.stars++;
    this.save.team.push({ species: this.enc.species || 'lumi', color: this.enc.color, at: Date.now() });
    if (perfect) this.save.stats.stars++;
    store(this.save);
    this.bob.stop();
    jingle(this.game, 'capture');
    this.time.delayedCall(1000, () => babble(this, 'ohmito', 'ohm ohm'));
    for (let i = 0; i < 14; i++) {
      const s = this.add.image(this.lumi.x, this.lumi.y, 'spark').setScale(4);
      const a = (i / 14) * Math.PI * 2;
      this.tweens.add({ targets: s, x: s.x + Math.cos(a) * 140, y: s.y + Math.sin(a) * 140, alpha: 0, duration: 700, onComplete: () => s.destroy() });
    }
    this.tweens.add({
      targets: this.lumi, scale: 6, duration: 400, yoyo: true,
      onComplete: () => this.tweens.add({ targets: this.lumi, x: this.ohmito.x, y: this.ohmito.y, scale: 0, duration: 500, ease: 'Back.in' }),
    });
    this.tweens.add({ targets: this.ohmito, y: 280, duration: 150, yoyo: true, repeat: 3, delay: 1000 });
    this.say(t('out').capture + (perfect ? ' ' + t('perfect') : '') + (newKind ? ' ' + t('newKind') : ''));
    this.finish();
  }

  lose() {
    this.tweens.add({ targets: this.lumi, alpha: 0, x: 900, duration: 600 });
    this.say(t('fled'));
    this.finish();
  }

  flee() {
    if (this.busy || this.finished || this.teaching) return;
    this.say(t('fledByChoice'));
    this.finish();
  }

  hint() {
    if (this.busy || this.finished || this.teaching) return;
    if (this.hintLevel >= 3) { this.say(t('noMoreHints'), true); this.hintLevel = 4; this.refresh(); return; }
    const h = hintNumbers(this.enc);
    this.say(t('hints', h)[this.hintLevel], true);
    this.hintLevel++;
    this.save.stats.hints++;
    store(this.save);
    this.refresh();
  }

  /** Open Volta's Lab: Shelled's calculator worked out for this Spark. Using it costs the perfect-capture star, like a hint. */
  openCalc() {
    if (this.labOpen) return;
    openCalc(this, ['Encounter']);
  }

  openLab() {
    if (this.busy || this.finished || this.teaching || this.labOpen) return;
    const r = labReading(this.enc);
    if (!r.enoughVoltage || r.index < 0) return;
    this.clearArrow();
    this.labOpen = true;
    this.busy = true;
    this.lab = r;
    if (!this.labUsed) { this.labUsed = true; this.save.stats.hints++; store(this.save); }
    const box = this.add.container(0, 0).setDepth(60);
    const shade = this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.7).setOrigin(0).setInteractive();
    const X = 150, Y = 40, PW = 660, PH = 400;
    const panel = this.add.rectangle(X, Y, PW, PH, 0x29366f).setOrigin(0).setStrokeStyle(4, 0x73eff7);
    const title = txt(this, X + 24, Y + 18, t('labTitle'), 30, '#73eff7', { fontFamily: TITLE });
    const sub = txt(this, X + 24, Y + 58, t('labSub'), 20, '#a7f070');
    const leds = this.enc.leds || 1;
    const facts = txt(this, X + 24, Y + 96, t('labFacts', this.enc.volts, this.enc.vf, leds, r.targetmA), 22, '#f4f4f4', { wordWrap: { width: PW - 48 } });
    const tile = (i, label, value, color) => {
      const tx = X + 24 + i * 208;
      const bg = this.add.rectangle(tx, Y + 150, 196, 100, 0x333c57).setOrigin(0).setStrokeStyle(3, color);
      const l = txt(this, tx + 12, Y + 162, label, 18, '#94b0c2');
      const v = txt(this, tx + 12, Y + 192, value, 34, '#73eff7', { fontFamily: TITLE });
      return [bg, l, v];
    };
    const tiles = [
      ...tile(0, t('labIdeal'), `${Math.round(r.ideal)} Ω`, 0x566c86),
      ...tile(1, t('labUse'), formatOhms(r.ohms), 0xffcd75),
      ...tile(2, t('labCurrent'), `${r.mA.toFixed(1).replace('.', t('decimal'))} mA`, 0x566c86),
    ];
    const formula = txt(this, X + 24, Y + 268, t('labFormula', this.enc.volts, this.enc.vf, leds, r.targetmA, Math.round(r.ideal)), 20, '#f4f4f4', { wordWrap: { width: PW - 48 } });
    const use = button(this, X + 24, Y + PH - 76, 300, 56, t('labUseBtn'), () => this.useLab(), 0x38b764);
    const close = button(this, X + PW - 24 - 200, Y + PH - 76, 200, 56, t('labClose'), () => this.closeLab(), 0x566c86);
    box.add([shade, panel, title, sub, facts, ...tiles, formula, use, close]);
    this.labBox = box;
    this.say(t('labHello'), true);
    this.refresh();
  }

  /** Put the lab's E12 resistor on the circuit. */
  useLab() {
    if (!this.labOpen) return;
    this.rIndex = this.lab.index;
    this.closeLab();
    this.resetLight();
    this.drawLed(false);
    this.say(t('labPlaced', formatOhms(this.ohms)), true);
    this.refresh();
  }

  closeLab() {
    if (!this.labOpen) return;
    this.labOpen = false;
    this.busy = false;
    if (this.labBox) { this.labBox.destroy(); this.labBox = null; }
    this.refresh();
  }

  /** Make a button throb a few times so the eye finds it. */
  pulse(btn) {
    this.tweens.add({ targets: btn, scale: 1.08, duration: 220, yoyo: true, repeat: 3, onComplete: () => btn.setScale(1) });
  }

  theory() {
    if (this.busy || this.teaching || this.exiting) return;
    openLessons(this, { enc: this.enc, topic: 'led', pause: ['Encounter'] });
  }

  finish() {
    this.clearArrow();
    this.finished = true;
    this.save.tutorialDone = true;
    store(this.save);
    this.finishedAt = this.time.now;
    this.more.setVisible(true);
    this.refresh();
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

  update(time, delta) {
    if (!this.flowSpeed) return;
    this.flowT = (this.flowT + (delta / 1000) * this.flowSpeed) % 1;
    this.dots.forEach((d, i) => {
      const p = this.path.getPoint((this.flowT + i / this.dots.length) % 1);
      if (p) d.setPosition(p.x, p.y);
    });
    if (this.lit > 0) this.ledGlows.forEach((c) => c.setScale(1 + Math.sin(time / 120) * 0.06 * this.lit));
  }
}
