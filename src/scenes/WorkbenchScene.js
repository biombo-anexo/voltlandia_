import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { store } from '../save.js';
import { jingle, babble } from '../audio.js';
import { LUMI_COLORS } from '../logic.js';
import {
  TOOL_IDS, SOURCES, SOURCE_IDS, BENCH_RESISTORS, BENCH_COLORS, PROGRAMS, benchCircuit, pinLevel, sketch, adcRead, dutyFromAdc,
  SCOPE_RESISTORS, SCOPE_CAPS, scopeWindow, SCOPE_MAX_WINDOW, tauOf, rcCurve, pwmWave, pwmAverage, CHALLENGES, claimChallenges, nextChallenge, workshopOf,
} from '../workbench.js';

/** Open Volta's workshop on one tool (rack, bench or scope) over the scenes in `pause`. */
export function openWorkbench(caller, { tab = 'bench', pause = [] } = {}) {
  if (caller.scene.isActive('Workbench')) return;
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Workbench', { tab, resume: pause });
  caller.scene.bringToTop('Workbench');
}

const PARTS = ['led', 'resistor', 'esp32', 'button', 'pot', 'cap', 'meter', 'scope'];
const hex = (c) => Phaser.Display.Color.HexStringToColor(c).color;
const DUTIES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

// Volta's workshop: a parts rack that explains each piece, a bench where an ESP32 runs
// small programs on an LED circuit, and an oscilloscope for RC charges and PWM.
export class WorkbenchScene extends Phaser.Scene {
  constructor() { super('Workbench'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.tab = TOOL_IDS.includes(data.tab) ? data.tab : 'bench';
    this.closing = false;
    this.running = false;
    this.clock = 0;
    this.pressed = false;
    this.helpStep = 0;
    this.row = 0;
  }

  create() {
    this.save = this.registry.get('save');
    workshopOf(this.save);
    // what the player set, kept while the scene is open
    this.bench = this.bench || { source: 0, color: 0, res: BENCH_RESISTORS.indexOf(220), prog: 0, pot: 0.5 };
    this.scope = this.scope || { mode: 'rc', r: SCOPE_RESISTORS.indexOf(10000), c: SCOPE_CAPS.indexOf(10), v: 1, duty: 3 };
    this.part = this.part || 0;

    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.85).setOrigin(0).setInteractive();
    this.add.rectangle(14, 14, 932, 512, 0x29366f).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    txt(this, 30, 22, t('wbTitle'), 24, '#f7e26b', { fontFamily: TITLE });
    this.tabBtns = TOOL_IDS.map((id, i) => {
      const b = button(this, 330 + i * 134, 18, 126, 40, t('wbTabs')[id], () => this.switchTab(id), 0x566c86);
      b.label.setFontSize(16);
      return b;
    });
    button(this, 738, 18, 44, 40, t('wbHelpBtn'), () => this.help(), 0x257179).label.setFontSize(22);
    button(this, 790, 18, 140, 40, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);
    this.chalBtn = button(this, 30, 64, 230, 32, '', () => this.showChallenge(), 0x38b764);
    this.chalBtn.label.setFontSize(16);
    this.keysHint = txt(this, 930, 70, this.sys.game.device.input.touch ? '' : t('wbKeys'), 13, '#94b0c2').setOrigin(1, 0);

    this.body = this.add.container(0, 0);

    // Profe Volta's box
    // tap the box (or press ? or H) to hear the rest of a longer explanation
    this.add.rectangle(24, 440, 912, 84, 0xf4f4f4).setOrigin(0).setStrokeStyle(4, 0x1a1c2c)
      .setInteractive().on('pointerdown', () => { if (this.pages.length) this.help(); });
    this.add.image(58, 482, 'volta-portrait').setScale(1.7);
    this.msg = txt(this, 90, 448, '', 17, '#1a1c2c', { wordWrap: { width: 800 }, lineSpacing: -2 });
    this.moreMark = txt(this, 926, 506, t('wbMore'), 13, '#b13e53').setOrigin(1, 0).setVisible(false);
    this.pages = [];

    const k = this.input.keyboard;
    k.on('keydown-ESC', () => this.close());
    k.on('keydown-UP', () => this.moveRow(-1));
    k.on('keydown-DOWN', () => this.moveRow(1));
    k.on('keydown-LEFT', () => this.nudge(-1));
    k.on('keydown-RIGHT', () => this.nudge(1));
    // the Enter that closed Volta's line can reach this scene too: ignore it for a moment
    const openedAt = this.time.now;
    k.on('keydown-ENTER', (e) => { if (!e.repeat && this.time.now - openedAt > 300) this.primary(); });
    k.on('keydown-SPACE', () => this.setPressed(true));
    k.on('keyup-SPACE', () => this.setPressed(false));
    k.on('keydown-ONE', () => this.switchTab('rack'));
    k.on('keydown-TWO', () => this.switchTab('bench'));
    k.on('keydown-THREE', () => this.switchTab('scope'));
    k.on('keydown-H', () => this.help());

    this.switchTab(this.tab, true);
    this.cameras.main.fadeIn(180, 26, 28, 44);
  }

  // ---------- shared ----------
  /** Volta speaks. An array is a longer explanation: the first page now, the rest on ? or a tap. */
  say(s) {
    const pages = Array.isArray(s) ? s.slice() : [s];
    this.pages = pages.slice(1);
    this.showPage(pages[0]);
  }

  showPage(s) {
    this.moreMark.setVisible(this.pages.length > 0);
    this.msg.setFontSize(Math.round(17 * 1.3)).setText(s);
    for (let size = 16; this.msg.height > 74 && size >= 12; size--) this.msg.setFontSize(Math.round(size * 1.3));
  }

  switchTab(id, first = false) {
    if (!first && id === this.tab && this.body.length) return;
    this.tab = id;
    this.running = false;
    this.pressed = false;
    this.row = 0;
    this.helpStep = 0;
    this.body.removeAll(true);
    this.tabBtns.forEach((b, i) => b.setAlpha(TOOL_IDS[i] === id ? 1 : 0.6));
    if (id === 'rack') this.buildRack();
    else if (id === 'bench') this.buildBench();
    else this.buildScope();
    this.refreshChallenges();
    this.say(`${t('wbHelp')[id]} ${this.challengeText()}`);
  }

  /** Each press of ? shows the next line of the guide for this tool. */
  help() {
    if (this.pages.length) return this.showPage(this.pages.shift());
    const lines = t('wbGuide')[this.tab];
    this.say(lines[this.helpStep % lines.length]);
    this.helpStep++;
  }

  challengeText() {
    const next = nextChallenge(this.save);
    if (!next) return t('wbAllDone');
    return t('wbChallengeLine', CHALLENGES.indexOf(next) + 1, CHALLENGES.length, t('wbChallenges')[next]);
  }
  showChallenge() { this.say(this.challengeText()); }
  refreshChallenges() {
    this.chalBtn.label.setText(t('wbChallengesBtn', workshopOf(this.save).done.length, CHALLENGES.length));
  }

  /** Check the challenges against what was just done; pay and celebrate the new ones. */
  claim(st) {
    const won = claimChallenges(this.save, st);
    if (!won.length) return false;
    store(this.save);
    this.registry.set('save', this.save);
    jingle(this.game, 'capture');
    this.refreshChallenges();
    const after = nextChallenge(this.save);
    this.say(`${t('wbChallengeWon', t('wbChallenges')[won[0]])} ${after ? this.challengeText() : t('wbAllDone')}`);
    return true;
  }

  add2(o) { this.body.add(o); return o; }

  /** A row with a label and ◀ value ▶. */
  stepper(x, y, label, onStep, w = 440, lw = 130) {
    const bg = this.add2(this.add.rectangle(x, y - 4, w, 40, 0x333c57).setOrigin(0).setStrokeStyle(2, 0x566c86));
    const lab = this.add2(txt(this, x + 10, y + 3, label, 16, '#f4f4f4'));
    const lx = x + lw, rx = x + w - 46;
    const l = this.add2(button(this, lx, y - 1, 36, 32, '◀', () => onStep(-1), 0x566c86)); l.label.setFontSize(16);
    const val = this.add2(txt(this, (lx + 36 + rx) / 2, y + 2, '', 18, '#f7e26b').setOrigin(0.5, 0));
    const r = this.add2(button(this, rx, y - 1, 36, 32, '▶', () => onStep(1), 0x566c86)); r.label.setFontSize(16);
    return { bg, val, onStep, setVisible: (v) => [bg, lab, l, val, r].forEach((o) => o.setVisible(v)) };
  }

  moveRow(d) {
    if (!this.rows || !this.rows.length) {
      if (this.tab === 'rack') this.pickPart(Phaser.Math.Wrap(this.part + d, 0, PARTS.length));
      return;
    }
    const live = this.rows.map((r, i) => i).filter((i) => this.rows[i].bg.visible);
    const at = live.indexOf(this.row);
    this.row = live[Phaser.Math.Wrap(at + d, 0, live.length)];
    this.paintRows();
  }
  nudge(d) {
    if (this.tab === 'rack') return this.pickPart(Phaser.Math.Wrap(this.part + d, 0, PARTS.length));
    if (this.rows && this.rows[this.row]) this.rows[this.row].onStep(d);
  }
  paintRows() { (this.rows || []).forEach((r, i) => r.bg.setStrokeStyle(2, i === this.row ? 0xf7e26b : 0x566c86)); }
  primary() { if (this.tab === 'bench') this.toggleRun(); else if (this.tab === 'scope') this.measure(); }

  // ---------- the rack ----------
  buildRack() {
    this.rows = [];
    this.partBtns = PARTS.map((id, i) => {
      const b = this.add2(button(this, 30, 106 + i * 41, 220, 34, t('wbParts')[id].name, () => this.pickPart(i), 0x566c86));
      b.label.setFontSize(16);
      return b;
    });
    this.add2(this.add.rectangle(266, 104, 664, 328, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x94b0c2));
    this.partArt = this.add2(this.add.graphics());
    this.partName = this.add2(txt(this, 460, 114, '', 26, '#f7e26b', { fontFamily: TITLE }));
    this.partText = this.add2(txt(this, 460, 156, '', 16, '#f4f4f4', { wordWrap: { width: 456 }, lineSpacing: 0 }));
    this.pickPart(this.part, true);
  }

  pickPart(i, quiet = false) {
    this.part = i;
    const id = PARTS[i];
    const p = t('wbParts')[id];
    const L = t('wbPartLabels');
    this.partBtns.forEach((b, j) => b.setAlpha(j === i ? 1 : 0.6));
    this.partName.setText(p.name);
    this.partText.setText(`${L.what}: ${p.what}\n\n${L.how}: ${p.how}\n\n${L.tip}: ${p.tip}`);
    for (let s = 16; this.partText.height > 260 && s >= 12; s--) this.partText.setFontSize(Math.round(s * 1.3));
    this.drawPart(id);
    if (!quiet) babble(this, 'ohmito', 'tic');
  }

  /** A simple drawing of each part, in the box on the left of the description. */
  drawPart(id) {
    const g = this.partArt.clear();
    const cx = 362, cy = 250;
    g.lineStyle(4, 0x94b0c2);
    if (id === 'led') {
      g.fillStyle(0xe43b44).fillCircle(cx, cy - 30, 30).fillRect(cx - 30, cy - 30, 60, 40);
      g.fillStyle(0xff8a8a).fillCircle(cx - 10, cy - 42, 8);
      g.lineBetween(cx - 14, cy + 10, cx - 14, cy + 90).lineBetween(cx + 14, cy + 10, cx + 14, cy + 70);
    } else if (id === 'resistor') {
      g.lineBetween(cx - 80, cy, cx - 40, cy).lineBetween(cx + 40, cy, cx + 80, cy);
      g.fillStyle(0xd8b47a).fillRoundedRect(cx - 40, cy - 16, 80, 32, 10);
      [[-24, 0xe43b44], [-10, 0xe43b44], [4, 0x8b5a2b], [24, 0xf2c12e]].forEach(([dx, c]) => g.fillStyle(c).fillRect(cx + dx, cy - 16, 7, 32));
    } else if (id === 'esp32') {
      g.fillStyle(0x257179).fillRect(cx - 50, cy - 80, 100, 160);
      g.fillStyle(0x94b0c2).fillRect(cx - 30, cy - 72, 60, 44);
      g.fillStyle(0x1a1c2c).fillRect(cx - 24, cy - 10, 48, 48);
      for (let i = 0; i < 8; i++) g.fillStyle(0xf7e26b).fillRect(cx - 62, cy - 66 + i * 18, 12, 6).fillRect(cx + 50, cy - 66 + i * 18, 12, 6);
    } else if (id === 'button') {
      g.fillStyle(0x333c57).fillRect(cx - 34, cy - 34, 68, 68);
      g.fillStyle(0x1a1c2c).fillCircle(cx, cy, 20);
      [[-34, -24], [34, -24], [-34, 24], [34, 24]].forEach(([dx, dy]) => g.lineBetween(cx + dx, cy + dy, cx + dx + Math.sign(dx) * 20, cy + dy));
    } else if (id === 'pot') {
      g.fillStyle(0x3b5dc9).fillRect(cx - 40, cy - 20, 80, 50);
      g.fillStyle(0x94b0c2).fillCircle(cx, cy - 30, 22);
      g.lineStyle(4, 0x1a1c2c).lineBetween(cx, cy - 30, cx + 14, cy - 46);
      g.lineStyle(4, 0x94b0c2);
      [-24, 0, 24].forEach((dx) => g.lineBetween(cx + dx, cy + 30, cx + dx, cy + 80));
    } else if (id === 'cap') {
      g.fillStyle(0x29366f).fillRect(cx - 30, cy - 70, 60, 110);
      g.fillStyle(0xdfe8f2).fillRect(cx + 14, cy - 70, 10, 110);
      g.lineBetween(cx - 12, cy + 40, cx - 12, cy + 100).lineBetween(cx + 12, cy + 40, cx + 12, cy + 80);
    } else if (id === 'meter') {
      g.fillStyle(0xf2c12e).fillRoundedRect(cx - 54, cy - 90, 108, 170, 12);
      g.fillStyle(0xa7f070).fillRect(cx - 40, cy - 76, 80, 40);
      g.fillStyle(0x1a1c2c).fillCircle(cx, cy + 10, 26);
      g.lineStyle(4, 0xf4f4f4).lineBetween(cx, cy + 10, cx + 16, cy - 6);
    } else {
      g.fillStyle(0x566c86).fillRect(cx - 70, cy - 60, 140, 110);
      g.fillStyle(0x1a1c2c).fillRect(cx - 58, cy - 48, 90, 70);
      g.lineStyle(3, 0x38b764);
      g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = cx - 56 + i * 3, y = cy - 13 - 22 * (1 - Math.exp(-i / 8)) + 11; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokePath();
      g.fillStyle(0x94b0c2).fillCircle(cx + 50, cy - 30, 8).fillCircle(cx + 50, cy, 8);
    }
  }

  // ---------- the bench ----------
  buildBench() {
    // circuit drawing
    this.add2(this.add.rectangle(30, 104, 440, 156, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x94b0c2));
    this.wires = this.add2(this.add.graphics());
    this.srcLabel = this.add2(txt(this, 46, 112, '', 15, '#73eff7'));
    this.inputLabel = this.add2(txt(this, 46, 232, '', 13, '#94b0c2'));
    this.resLabel = this.add2(txt(this, 240, 150, '', 15, '#f7e26b').setOrigin(0.5, 1));
    this.ledGlow = this.add2(this.add.image(360, 176, 'glow').setScale(4).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD));
    this.ledArt = this.add2(this.add.graphics());
    this.smoke = this.add2(txt(this, 400, 136, '', 15, '#b13e53'));

    // code the ESP32 runs
    this.add2(this.add.rectangle(30, 266, 440, 166, 0x0f111c).setOrigin(0).setStrokeStyle(3, 0x566c86));
    this.code = this.add2(txt(this, 42, 272, '', 13, '#a7f070', { lineSpacing: -3 }));

    // controls
    const X = 490;
    const b = this.bench;
    this.rows = [
      this.stepper(X, 108, t('wbRows').source, (d) => { b.source = Phaser.Math.Wrap(b.source + d, 0, SOURCE_IDS.length); this.benchChanged(); }),
      this.stepper(X, 150, t('wbRows').led, (d) => { b.color = Phaser.Math.Wrap(b.color + d, 0, BENCH_COLORS.length); this.benchChanged(); }),
      this.stepper(X, 192, t('wbRows').res, (d) => { b.res = Phaser.Math.Clamp(b.res + d, 0, BENCH_RESISTORS.length - 1); this.benchChanged(); }),
      this.stepper(X, 234, t('wbRows').prog, (d) => { b.prog = Phaser.Math.Wrap(b.prog + d, 0, PROGRAMS.length); this.benchChanged(true); }),
      this.stepper(X, 276, t('wbRows').input, (d) => this.turnKnob(d)),
    ];
    this.pressBtn = this.add2(button(this, X + 250, 272, 186, 38, t('wbPress'), () => {}, 0x3b5dc9));
    this.pressBtn.label.setFontSize(18);
    const hit = this.pressBtn.list[1];
    hit.on('pointerdown', () => this.setPressed(true)).on('pointerup', () => this.setPressed(false)).on('pointerout', () => this.setPressed(false));

    // multimeter
    this.add2(this.add.rectangle(X, 320, 290, 112, 0xf2c12e).setOrigin(0).setStrokeStyle(3, 0x1a1c2c));
    this.add2(this.add.rectangle(X + 8, 328, 274, 96, 0xa7f070).setOrigin(0));
    this.meter = this.add2(txt(this, X + 16, 330, '', 15, '#1a1c2c', { lineSpacing: -4 }));
    this.runBtn = this.add2(button(this, X + 302, 320, 138, 52, t('wbRun'), () => this.toggleRun(), 0x38b764));
    this.adcText = this.add2(txt(this, X + 302, 384, '', 12, '#f4f4f4', { wordWrap: { width: 140 } }));
    this.benchChanged(false, true);
    this.paintRows();
  }

  benchState() {
    const b = this.bench;
    return { source: SOURCE_IDS[b.source], color: BENCH_COLORS[b.color], ohms: BENCH_RESISTORS[b.res], program: PROGRAMS[b.prog] };
  }

  benchChanged(progChanged = false, quiet = false) {
    const st = this.benchState();
    this.running = false;
    this.pressed = false;
    this.circuit = benchCircuit(st);
    const [srcRow, ledRow, resRow, progRow, inRow] = this.rows;
    srcRow.val.setText(t('wbSources')[st.source]);
    ledRow.val.setText(t('wbColors')[st.color]);
    resRow.val.setText(t('wbOhms', st.ohms));
    progRow.val.setText(t('wbPrograms')[st.program]);
    inRow.setVisible(st.program === 'pot');
    inRow.val.setText(t('wbKnob', this.bench.pot));
    this.pressBtn.setVisible(st.program === 'button');
    if (!inRow.bg.visible && this.row === 4) this.row = 3;
    this.paintRows();
    this.code.setText(SOURCES[st.source].gpio ? sketch(st.program).join('\n') : t('wbNoProgram'));
    this.runBtn.label.setText(t('wbRun'));
    this.drawBench(0);
    this.meter.setText(`${t('wbMeter', this.circuit, 0).join('\n')}\n${SOURCES[st.source].gpio ? t('wbPin').ok : ''}`);
    this.adcText.setText('');
    if (quiet) return;
    babble(this, 'ohmito', 'tic');
    if (progChanged) this.say(SOURCES[st.source].gpio ? t('wbProgramNote')[st.program] : t('wbNeedsGpio'));
  }

  /** Draw the circuit with the LED at brightness `level` (0 to 1). */
  drawBench(level) {
    const st = this.benchState();
    const c = this.circuit;
    const g = this.wires.clear();
    const lit = level > 0 && !['tooLow', 'burnt'].includes(c.state);
    g.lineStyle(4, lit ? 0xf7e26b : 0x94b0c2);
    // source -> resistor -> LED -> ground -> back
    g.lineBetween(130, 176, 200, 176).lineBetween(280, 176, 336, 176).lineBetween(384, 176, 440, 176)
      .lineBetween(440, 176, 440, 222).lineBetween(440, 222, 90, 222).lineBetween(90, 222, 90, 206);
    // the source box
    const gpio = SOURCES[st.source].gpio;
    g.fillStyle(gpio ? 0x257179 : st.source === 'bat9' ? 0x333c57 : 0x3b5dc9).fillRect(50, 140, 80, 66);
    g.fillStyle(0xf7e26b).fillRect(126, 172, 8, 8);
    if (gpio) { g.fillStyle(0x94b0c2).fillRect(60, 148, 30, 18); for (let i = 0; i < 4; i++) g.fillStyle(0xf7e26b).fillRect(46, 148 + i * 14, 6, 6); }
    this.srcLabel.setText(gpio ? 'ESP32 · GPIO 2' : t('wbSources')[st.source]);
    // the resistor
    g.lineStyle(4, 0xd8b47a);
    g.beginPath(); g.moveTo(200, 176);
    for (let i = 1; i <= 8; i++) g.lineTo(200 + i * 10, 176 + (i % 2 ? -10 : 10));
    g.lineTo(280, 176); g.strokePath();
    this.resLabel.setText(t('wbOhms', st.ohms));
    // the LED
    const col = LUMI_COLORS[st.color];
    const a = this.ledArt.clear();
    const burnt = c.state === 'burnt' && level > 0;
    a.fillStyle(burnt ? 0x333c57 : hex(lit ? col.light : col.body)).fillCircle(360, 168, 18).fillRect(342, 168, 36, 16);
    a.lineStyle(3, 0x1a1c2c).strokeCircle(360, 168, 18);
    const glowBy = { good: 1, bright: 1.25, dim: 0.4, faint: 0.12 }[c.state] || 0;
    this.ledGlow.setTint(hex(col.light)).setAlpha(lit ? Math.min(1, glowBy * level) : 0).setScale(lit ? 3 + 2 * glowBy * level : 3);
    this.smoke.setText(burnt ? '~ ~ ~' : '');
    // inputs the program reads
    const prog = st.program;
    this.inputLabel.setText(gpio && prog === 'button' ? `GPIO 4 ─[ ${this.pressed ? '▣' : '□'} ]─ GND`
      : gpio && prog === 'pot' ? `GPIO 34 ← ${t('wbKnob', this.bench.pot)}` : 'GND');
  }

  toggleRun() {
    if (this.tab !== 'bench') return;
    this.running = !this.running;
    this.clock = 0;
    this.runBtn.label.setText(this.running ? t('wbStop') : t('wbRun'));
    if (!this.running) { this.drawBench(0); return; }
    const st = this.benchState();
    const c = this.circuit;
    if (c.state === 'burnt' || c.pin !== 'ok') { jingle(this.game, 'burnt'); this.cameras.main.shake(180, 0.006); }
    let line = t('wbResult', c, t('wbSources')[st.source]);
    if (!SOURCES[st.source].gpio && st.program !== 'on') line += ` ${t('wbNeedsGpio')}`;
    else if (SOURCES[st.source].gpio && st.program === 'button') line += ` ${t('wbPressHint')}`;
    else if (SOURCES[st.source].gpio && st.program === 'pot') line += ` ${t('wbPotHint')}`;
    this.say(line);
    this.claim({ tool: 'bench', ...st, circuit: c, ran: true });
  }

  setPressed(on) {
    if (this.tab !== 'bench' || this.benchState().program !== 'button') return;
    if (this.pressed === on) return;
    this.pressed = on;
    if (on && this.running) this.claim({ tool: 'bench', ...this.benchState(), circuit: this.circuit, pressed: true });
  }

  turnKnob(d) {
    const b = this.bench;
    b.pot = Phaser.Math.Clamp(Math.round((b.pot + d * 0.1) * 10) / 10, 0, 1);
    this.rows[4].val.setText(t('wbKnob', b.pot));
    babble(this, 'ohmito', 'tic');
    if (this.running) this.claim({ tool: 'bench', ...this.benchState(), circuit: this.circuit, potMoved: true });
  }

  // ---------- the oscilloscope ----------
  buildScope() {
    this.add2(this.add.rectangle(30, 104, 560, 328, 0x0f111c).setOrigin(0).setStrokeStyle(3, 0x94b0c2));
    this.grid = this.add2(this.add.graphics());
    this.trace = this.add2(this.add.graphics());
    this.axisT = this.add2(txt(this, 572, 416, t('wbAxis').t, 13, '#94b0c2').setOrigin(1, 0));
    this.ticks = [0, 0.5, 1].map((f) => this.add2(txt(this, 50 + 520 * f, 402, '', 12, '#94b0c2').setOrigin(f === 0 ? 0 : f === 1 ? 1 : 0.5, 0)));
    this.axisV = this.add2(txt(this, 40, 108, '', 13, '#94b0c2'));
    const X = 610, s = this.scope;
    this.rows = [
      this.stepper(X, 108, t('wbRows').mode, () => { s.mode = s.mode === 'rc' ? 'pwm' : 'rc'; this.scopeChanged('mode'); }, 320, 125),
      this.stepper(X, 150, t('wbRows').r, (d) => this.scopeStep('r', d, SCOPE_RESISTORS.length), 320, 125),
      this.stepper(X, 192, t('wbRows').c, (d) => this.scopeStep('c', d, SCOPE_CAPS.length), 320, 125),
      this.stepper(X, 234, t('wbRows').v, (d) => { s.v = Phaser.Math.Wrap(s.v + d, 0, 2); this.scopeChanged('v'); }, 320, 125),
      this.stepper(X, 150, t('wbRows').duty, (d) => this.scopeStep('duty', d, DUTIES.length), 320, 125),
    ];
    this.readout = this.add2(txt(this, X, 280, '', 14, '#73eff7', { wordWrap: { width: 320 }, lineSpacing: -2 }));
    this.measureBtn = this.add2(button(this, X + 182, 380, 138, 48, t('wbMeasure'), () => this.measure(), 0x38b764));
    this.scopeChanged(true);
  }


  /** Move R, C or the duty one step; at either end nothing changes and Volta stays quiet. */
  scopeStep(key, d, n) {
    const before = this.scope[key];
    this.scope[key] = Phaser.Math.Clamp(before + d, 0, n - 1);
    this.scopeChanged(this.scope[key] === before ? null : { key, up: d > 0 });
  }

  scopeVals() {
    const s = this.scope;
    return { mode: s.mode, ohms: SCOPE_RESISTORS[s.r], uf: SCOPE_CAPS[s.c], volts: s.mode === 'pwm' ? 3.3 : [3.3, 5][s.v], duty: DUTIES[s.duty] };
  }

  /** Redraw after a change; `why` says what changed so Volta can say why the result moves. */
  scopeChanged(why = null) {
    const quiet = why === true || why === null;
    const v = this.scopeVals();
    const [modeRow, rRow, cRow, vRow, dRow] = this.rows;
    modeRow.val.setText(t('wbScopeModes')[v.mode]);
    const rc = v.mode === 'rc';
    [rRow, cRow, vRow].forEach((r) => r.setVisible(rc));
    dRow.setVisible(!rc);
    rRow.val.setText(t('wbOhms', v.ohms));
    cRow.val.setText(t('wbUf', v.uf));
    vRow.val.setText(`${String(v.volts).replace('.', t('decimal'))} V`);
    dRow.val.setText(`${Math.round(v.duty * 100)} %`);
    if (!this.rows[this.row].bg.visible) this.row = 0;
    this.paintRows();
    if (rc) {
      const tau = tauOf(v.ohms, v.uf);
      this.readout.setText(`${t('wbTau', v.ohms, v.uf, tau)}\n${tau * 5 > SCOPE_MAX_WINDOW ? t('wbTauSlow', SCOPE_MAX_WINDOW) : t('wbTauNote', tau, v.volts)}`);
    } else {
      this.readout.setText(`${t('wbPwm', v.duty, pwmAverage(v.volts, v.duty))}\n${t('wbPwmNote')}`);
    }
    this.drawScope(0);
    if (quiet) return;
    babble(this, 'ohmito', 'tic');
    const tau = tauOf(v.ohms, v.uf);
    if (why === 'mode') this.say(t('wbWhyMode')[v.mode]);
    else if (why === 'v') this.say(t('wbWhyV', v.volts));
    else if (why.key === 'r') this.say(t('wbWhyR', why.up, tau));
    else if (why.key === 'c') this.say(t('wbWhyC', why.up, tau));
    else if (why.key === 'duty') this.say(t('wbWhyDuty', v.duty, pwmAverage(v.volts, v.duty)));
  }

  /** Volta's longer explanation of what the last measurement shows. */
  whyPages() {
    const v = this.scopeVals();
    if (v.mode !== 'rc') return t('wbWhyPwm', v.duty, pwmAverage(v.volts, v.duty));
    const tau = tauOf(v.ohms, v.uf);
    return t('wbWhyRc', tau, v.volts, tau * 5 > SCOPE_MAX_WINDOW, SCOPE_MAX_WINDOW);
  }

  /** The grid and the trace, drawn up to `upTo` (0 to 1) of the screen. */
  drawScope(upTo) {
    const v = this.scopeVals();
    const X0 = 50, X1 = 570, Y0 = 400, Y1 = 128;
    const g = this.grid.clear();
    g.lineStyle(1, 0x333c57);
    for (let i = 0; i <= 10; i++) g.lineBetween(X0 + ((X1 - X0) * i) / 10, Y1, X0 + ((X1 - X0) * i) / 10, Y0);
    for (let i = 0; i <= 5; i++) g.lineBetween(X0, Y1 + ((Y0 - Y1) * i) / 5, X1, Y1 + ((Y0 - Y1) * i) / 5);
    g.lineStyle(2, 0x94b0c2).lineBetween(X0, Y0, X1, Y0).lineBetween(X0, Y0, X0, Y1);
    const vmax = 5;
    this.axisV.setText(`${t('wbAxis').v} (0–${vmax})`);
    const px = (tt, win) => X0 + (tt / win) * (X1 - X0);
    const py = (vv) => Y0 - (vv / vmax) * (Y0 - Y1);
    const tr = this.trace.clear();
    if (v.mode === 'rc') {
      const tau = tauOf(v.ohms, v.uf);
      const win = scopeWindow(tau);
      // label the time axis in ms when the window is under a second
      const ms = win < 1, k = ms ? 1000 : 1;
      const num = (x) => String(+(x * k).toPrecision(3)).replace('.', t('decimal'));
      this.axisT.setText(t('wbAxis').t.replace('(s)', ms ? '(ms)' : '(s)'));
      this.ticks.forEach((tk, i) => tk.setText(num(win * [0, 0.5, 1][i])));
      // the 63 % line and the τ mark
      g.lineStyle(1, 0xf7e26b, 0.7).lineBetween(X0, py(v.volts * 0.632), X1, py(v.volts * 0.632));
      if (tau <= win) g.lineBetween(px(tau, win), Y0, px(tau, win), Y1);
      g.lineStyle(1, 0xb13e53, 0.6).lineBetween(X0, py(v.volts), X1, py(v.volts));
      // before Measure, a faint preview of the curve; Measure draws it bright, left to right
      const preview = upTo <= 0, upto = preview ? 1 : upTo;
      const pts = rcCurve(v.volts, v.ohms, v.uf, 120, win);
      tr.lineStyle(preview ? 2 : 3, 0x38b764, preview ? 0.3 : 1);
      tr.beginPath();
      pts.filter((p) => p.t <= win * upto).forEach((p, i) => (i ? tr.lineTo(px(p.t, win), py(p.v)) : tr.moveTo(px(p.t, win), py(p.v))));
      tr.strokePath();
    } else {
      this.axisT.setText('t');
      this.ticks.forEach((tk) => tk.setText(''));
      g.lineStyle(1, 0xf7e26b, 0.7).lineBetween(X0, py(pwmAverage(v.volts, v.duty)), X1, py(pwmAverage(v.volts, v.duty)));
      const preview = upTo <= 0, upto = preview ? 1 : upTo;
      const pts = pwmWave(v.volts, v.duty, 4);
      tr.lineStyle(preview ? 2 : 3, 0x73eff7, preview ? 0.3 : 1);
      tr.beginPath();
      pts.filter((p) => p.t <= 4 * upto).forEach((p, i) => (i ? tr.lineTo(px(p.t, 4), py(p.v)) : tr.moveTo(px(p.t, 4), py(p.v))));
      tr.strokePath();
    }
  }

  measure() {
    if (this.tab !== 'scope' || this.measuring) return;
    this.measuring = true;
    const sweep = { k: 0 };
    this.tweens.add({
      targets: sweep, k: 1, duration: 1100, onUpdate: () => this.drawScope(sweep.k),
      onComplete: () => {
        this.measuring = false;
        const v = this.scopeVals();
        const st = v.mode === 'rc' ? { tool: 'scope', tau: tauOf(v.ohms, v.uf) } : { tool: 'scope', duty: v.duty };
        // the challenge news first (if any), then why the trace looks like this
        const won = this.claim(st);
        const why = this.whyPages();
        this.say(won ? [this.msg.text, ...why] : why);
      },
    });
  }

  update(_time, delta) {
    if (this.tab !== 'bench' || !this.running) return;
    this.clock += delta;
    const st = this.benchState();
    const gpio = SOURCES[st.source].gpio;
    const level = gpio ? pinLevel(st.program, { t: this.clock, pressed: this.pressed, pot: this.bench.pot }) : 1;
    this.drawBench(level);
    const c = this.circuit;
    this.meter.setText(`${t('wbMeter', c, level).join('\n')}\n${gpio ? t('wbPin')[c.pin] : ''}`);
    if (gpio && st.program === 'pot') { const adc = adcRead(this.bench.pot); this.adcText.setText(t('wbAdc', adc, dutyFromAdc(adc))); }
    else this.adcText.setText('');
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.resumeKeys.forEach((k) => this.scene.resume(k));
    const ui = this.scene.get('UI');
    if (ui && ui.refreshHud) ui.refreshHud();
    this.scene.stop();
  }
}
