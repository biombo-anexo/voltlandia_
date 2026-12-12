import Phaser from 'phaser';
import { t, getLang } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { lessons, TOPICS, ledExample } from '../lessons.js';
import { colorBands } from '../solver.js';
import { babble } from '../audio.js';

const BAND_HEX = {
  black: 0x1a1c2c, brown: 0x8a4b2a, red: 0xd03030, orange: 0xf08a24, yellow: 0xf7e26b, green: 0x38b764,
  blue: 0x3b5dc9, violet: 0x8e44ad, grey: 0x94b0c2, white: 0xf4f4f4, gold: 0xd4af37, silver: 0xc0c0c0,
};
const WIRE = 0x94b0c2;
// text area and picture area on the right page
const TEXT = { x: 292, y: 146, w: 400, h: 300 };
const PIC = { x: 706, y: 150, w: 214, h: 280 };

/** Open Profe Volta's lessons on top of the scenes in `pause`, which come back when it closes. */
export function openLessons(caller, { enc = null, topic = 'ohm', pause = [] } = {}) {
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Lesson', { enc, topic, resume: pause });
  caller.scene.bringToTop('Lesson');
}

export class LessonScene extends Phaser.Scene {
  constructor() { super('Lesson'); }

  init(data) {
    this.enc = data.enc || null;
    this.resumeKeys = data.resume || [];
    this.topic = Math.max(0, TOPICS.indexOf(data.topic));
    this.page = 0;
  }

  create() {
    this.book = lessons(getLang(), this.enc);
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.75).setOrigin(0).setInteractive(); // blocks clicks below
    this.add.rectangle(14, 14, 932, 512, 0x333c57).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    this.add.image(54, 50, 'volta-portrait').setScale(2);
    txt(this, 96, 30, t('lessonsTitle'), 30, '#f7e26b', { fontFamily: TITLE });
    button(this, 786, 26, 140, 44, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);

    // topic list
    this.tabs = this.book.map((l, i) => {
      const y = 96 + i * 62;
      const bg = this.add.rectangle(26, y, 238, 52, 0x566c86).setOrigin(0).setStrokeStyle(3, 0x1a1c2c)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.show(i, 0));
      const label = txt(this, 38, y + 26, l.title, 17, '#f4f4f4', { fontFamily: TITLE, wordWrap: { width: 216 } }).setOrigin(0, 0.5);
      return { bg, label };
    });

    // right page
    this.add.rectangle(276, 90, 656, 366, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x566c86);
    this.heading = txt(this, TEXT.x, 100, '', 26, '#73eff7', { fontFamily: TITLE });
    this.body = txt(this, TEXT.x, TEXT.y, '', 19, '#f4f4f4', { wordWrap: { width: TEXT.w }, lineSpacing: 2 });
    this.pic = this.add.graphics();
    this.picTexts = [];

    // page controls
    this.prev = button(this, 276, 468, 64, 44, '◀', () => this.turn(-1), 0x566c86);
    this.next = button(this, 868, 468, 64, 44, '▶', () => this.turn(1), 0x566c86);
    this.pageText = txt(this, 604, 476, '', 20, '#f4f4f4').setOrigin(0.5, 0);
    if (!this.sys.game.device.input.touch) txt(this, 26, 484, t('lessonKeys'), 16, '#94b0c2');

    const k = this.input.keyboard;
    k.on('keydown-LEFT', () => this.turn(-1));
    k.on('keydown-RIGHT', () => this.turn(1));
    k.on('keydown-ENTER', () => this.turn(1));
    k.on('keydown-SPACE', () => this.turn(1));
    k.on('keydown-UP', () => this.show(Math.max(0, this.topic - 1), 0));
    k.on('keydown-DOWN', () => this.show(Math.min(this.book.length - 1, this.topic + 1), 0));
    k.on('keydown-ESC', () => this.close());
    k.on('keydown-L', () => this.close());
    k.on('keydown-T', () => this.close());

    this.show(this.topic, 0);
  }

  show(topic, page) {
    const changedTopic = topic !== this.topic;
    this.topic = topic;
    this.page = page;
    const lesson = this.book[topic];
    const p = lesson.pages[page];
    this.tabs.forEach((tab, i) => tab.bg.setFillStyle(i === topic ? 0xb13e53 : 0x566c86));
    this.heading.setText(lesson.title);
    // shrink the text if a page is too long for the box
    let size = 19;
    do {
      this.body.setFontSize(`${Math.round(size * 1.3)}px`).setText(p.text);
      size -= 1;
    } while (this.body.height > TEXT.h && size >= 14);
    this.pageText.setText(`${page + 1} / ${lesson.pages.length}`);
    this.prev.setEnabled(!(topic === 0 && page === 0));
    this.next.setEnabled(!(topic === this.book.length - 1 && page === lesson.pages.length - 1));
    this.draw(p.diagram);
    if (changedTopic || page === 0) babble(this, 'volta', lesson.title);
  }

  turn(d) {
    const pages = this.book[this.topic].pages.length;
    let topic = this.topic, page = this.page + d;
    if (page >= pages) { if (topic === this.book.length - 1) return; topic++; page = 0; }
    if (page < 0) { if (topic === 0) return; topic--; page = this.book[topic].pages.length - 1; }
    this.show(topic, page);
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.resumeKeys.forEach((k) => this.scene.resume(k));
    this.scene.stop();
  }

  // ---------- pictures ----------
  label(x, y, s, color = '#f4f4f4', size = 18) {
    const o = txt(this, x, y, s, size, color).setOrigin(0.5);
    this.picTexts.push(o);
    return o;
  }

  resistor(g, cx, cy, w, h, ohms, vertical = false) {
    const bands = colorBands(ohms);
    if (vertical) {
      g.fillStyle(0xe8c39e).fillRoundedRect(cx - h / 2, cy - w / 2, h, w, h / 3);
      g.lineStyle(2, 0x0b0c16).strokeRoundedRect(cx - h / 2, cy - w / 2, h, w, h / 3);
      [-0.3, -0.12, 0.06, 0.32].forEach((f, i) => g.fillStyle(BAND_HEX[bands[i]]).fillRect(cx - h / 2 + 2, cy + f * w - w * 0.04, h - 4, w * 0.08));
    } else {
      g.fillStyle(0xe8c39e).fillRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 3);
      g.lineStyle(2, 0x0b0c16).strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 3);
      [-0.3, -0.12, 0.06, 0.32].forEach((f, i) => g.fillStyle(BAND_HEX[bands[i]]).fillRect(cx + f * w - w * 0.04, cy - h / 2 + 2, w * 0.08, h - 4));
    }
  }

  battery(g, x, y, volts) {
    g.fillStyle(0x1a1c2c).fillRect(x - 5, y - 14, 10, 28);
    g.fillStyle(0xf4f4f4).fillRect(x - 20, y - 9, 40, 5);
    g.fillStyle(0xf4f4f4).fillRect(x - 11, y + 5, 22, 5);
    this.label(x - 34, y, `${volts} V`, '#f7e26b');
  }

  draw(kind) {
    const g = this.pic.clear();
    this.picTexts.forEach((o) => o.destroy());
    this.picTexts = [];
    const cx = PIC.x + PIC.w / 2, cy = PIC.y + PIC.h / 2;
    const L = PIC.x + 50, R = PIC.x + PIC.w - 30, T = PIC.y + 40, B = PIC.y + PIC.h - 40;
    g.lineStyle(4, WIRE);

    if (kind === 'ohm') {
      // the V / I × R triangle
      g.fillStyle(0x29366f).fillTriangle(cx, PIC.y + 20, PIC.x + 10, PIC.y + 200, PIC.x + PIC.w - 10, PIC.y + 200);
      g.lineStyle(4, 0xf7e26b).strokeTriangle(cx, PIC.y + 20, PIC.x + 10, PIC.y + 200, PIC.x + PIC.w - 10, PIC.y + 200);
      g.lineBetween(PIC.x + 58, PIC.y + 125, PIC.x + PIC.w - 58, PIC.y + 125);
      g.lineBetween(cx, PIC.y + 125, cx, PIC.y + 200);
      this.label(cx, PIC.y + 92, 'V', '#f7e26b', 30);
      this.label(cx - 42, PIC.y + 165, 'I', '#73eff7', 30);
      this.label(cx + 42, PIC.y + 165, 'R', '#ef7d57', 30);
      this.label(cx, PIC.y + 236, 'V = I × R', '#f4f4f4', 22);
    } else if (kind === 'led' || kind === 'series' || kind === 'parallel' || kind === 'mixed') {
      const ex = ledExample(this.enc || undefined);
      g.strokeRect(L, T, R - L, B - T);
      g.fillStyle(0x1a1c2c).fillRect(L - 6, cy - 20, 12, 40);
      this.battery(g, L, cy, kind === 'led' ? ex.volts : kind === 'mixed' ? 12 : 9);
      if (kind === 'led') {
        g.fillStyle(0x1a1c2c).fillRect(cx - 44, T - 6, 88, 12);
        this.resistor(g, cx, T, 76, 24, ex.best);
        this.label(cx, T + 30, `${ex.best} Ω`);
        g.fillStyle(0x1a1c2c).fillRect(R - 6, cy - 22, 12, 44);
        const col = { red: 0xe43b44, green: 0x3ec85a, blue: 0x3b8cf0 }[ex.color];
        g.fillStyle(col).fillTriangle(R - 16, cy - 12, R + 16, cy - 12, R, cy + 10);
        g.fillStyle(0xf4f4f4).fillRect(R - 16, cy + 10, 32, 4);
        this.label(R - 2, cy + 34, `${ex.vf} V`, '#73eff7');
        this.label(cx, B + 20, `I ≈ ${ex.ma} mA`, '#73eff7');
      } else if (kind === 'series') {
        g.fillStyle(0x1a1c2c).fillRect(cx - 66, T - 6, 132, 12);
        this.resistor(g, cx - 34, T, 56, 20, 100);
        this.resistor(g, cx + 34, T, 56, 20, 220);
        this.label(cx - 34, T + 26, 'R1');
        this.label(cx + 34, T + 26, 'R2');
        this.label(cx + 6, B + 20, 'Rt = R1 + R2', '#f7e26b');
      } else if (kind === 'parallel') {
        g.lineStyle(4, WIRE).strokeRect(R - 44, cy - 40, 44, 80);
        this.resistor(g, R - 44, cy, 52, 18, 100, true);
        this.resistor(g, R, cy, 52, 18, 100, true);
        this.label(R - 70, cy, 'R1');
        this.label(R + 22, cy - 46, 'R2');
        this.label(cx + 6, B + 20, 'Rt = R1·R2 / (R1+R2)', '#f7e26b', 16);
      } else {
        // 1 kΩ on top, two 1 kΩ in parallel on the right side
        g.fillStyle(0x1a1c2c).fillRect(cx - 40, T - 6, 80, 12);
        this.resistor(g, cx, T, 64, 20, 1000);
        this.label(cx, T + 26, '1 kΩ · 8 V');
        g.lineStyle(4, WIRE).strokeRect(R - 40, cy - 40, 40, 80);
        this.resistor(g, R - 40, cy, 50, 16, 1000, true);
        this.resistor(g, R, cy, 50, 16, 1000, true);
        this.label(R - 22, cy + 62, '4 V');
        this.label(cx, B + 20, 'I = 8 mA', '#73eff7');
      }
    } else if (kind === 'bands' || kind === 'palette') {
      if (kind === 'bands') {
        const ex = ledExample(this.enc || undefined);
        g.lineBetween(PIC.x + 6, cy - 30, PIC.x + PIC.w - 6, cy - 30);
        this.resistor(g, cx, cy - 30, 170, 56, ex.best);
        const bands = colorBands(ex.best);
        const tags = ['1', '2', '×', '±'];
        [-0.3, -0.12, 0.06, 0.32].forEach((f, i) => this.label(cx + f * 170, cy + 14, tags[i], '#f7e26b'));
        this.label(cx, cy + 56, `${ex.best} Ω ±5 %`, '#f4f4f4', 22);
        if (bands[2] === 'gold') this.label(cx, cy + 86, '÷10', '#94b0c2');
      } else {
        ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'].forEach((c, i) => {
          const x = PIC.x + 20 + (i % 2) * 104, y = PIC.y + 6 + Math.floor(i / 2) * 54;
          g.fillStyle(BAND_HEX[c]).fillRect(x, y, 44, 40);
          g.lineStyle(2, 0xf4f4f4).strokeRect(x, y, 44, 40);
          this.label(x + 66, y + 20, String(i), '#f4f4f4', 24);
        });
      }
    } else if (kind === 'cap') {
      // capacitor symbol with + and − plates
      g.lineBetween(cx, PIC.y + 30, cx, cy - 12);
      g.lineBetween(cx, cy + 12, cx, PIC.y + 220);
      g.fillStyle(0xf4f4f4).fillRect(cx - 50, cy - 16, 100, 6);
      g.fillStyle(0xf4f4f4).fillRect(cx - 50, cy + 10, 100, 6);
      this.label(cx - 70, cy - 26, '+', '#ef7d57', 26);
      this.label(cx - 70, cy + 22, '−', '#73eff7', 26);
      for (let i = 0; i < 5; i++) { this.label(cx - 36 + i * 18, cy - 30, '+', '#ef7d57', 16); this.label(cx - 36 + i * 18, cy + 30, '−', '#73eff7', 16); }
      this.label(cx, PIC.y + 250, 'Q = C × V', '#f7e26b', 22);
    } else if (kind === 'rc') {
      // charge curve: V rises to 63 % after one tau
      const x0 = PIC.x + 30, y0 = PIC.y + 210, w = PIC.w - 44, h = 170;
      g.lineStyle(2, 0x566c86).lineBetween(x0, y0, x0 + w, y0).lineBetween(x0, y0, x0, y0 - h);
      g.lineStyle(2, 0x566c86).lineBetween(x0, y0 - h * 0.632, x0 + w / 5, y0 - h * 0.632);
      g.lineBetween(x0 + w / 5, y0, x0 + w / 5, y0 - h * 0.632);
      g.lineStyle(4, 0xf7e26b).beginPath();
      for (let i = 0; i <= 60; i++) {
        const x = x0 + (i / 60) * w, v = 1 - Math.exp(-(i / 60) * 5);
        if (i === 0) g.moveTo(x, y0); else g.lineTo(x, y0 - v * h);
      }
      g.strokePath();
      this.label(x0 + w / 5, y0 + 16, '1τ', '#73eff7');
      this.label(x0 + w, y0 + 16, '5τ', '#73eff7');
      this.label(x0 + w / 5 + 32, y0 - h * 0.632 - 14, '63 %', '#f4f4f4');
      this.label(x0 + w - 24, y0 - h - 12, '99 %', '#f4f4f4');
      this.label(cx, PIC.y + 262, 'τ = R × C', '#f7e26b', 22);
    }
  }
}
