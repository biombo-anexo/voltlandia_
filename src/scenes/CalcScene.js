import Phaser from 'phaser';
import { t, getLang } from '../i18n.js';
import { txt, button, FONT, TITLE } from '../ui.js';
import { evaluate, formatNum } from '../calc.js';

/** Open the calculator over the scenes in `pause`; they come back when it closes. */
export function openCalc(caller, pause = []) {
  if (caller.scene.isActive('Calc')) return;
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Calc', { resume: pause });
  caller.scene.bringToTop('Calc');
}

// A plain calculator: the player does the sums, the game only does the arithmetic.
export class CalcScene extends Phaser.Scene {
  constructor() { super('Calc'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.closing = false;
    this.expr = '';
    this.result = null; // the last answer, shown after =
  }

  create() {
    const es = getLang() === 'es';
    const dot = es ? ',' : '.';
    // a panel that slides out on the right, so the circuit and its numbers stay in view
    const PW = 384, PH = 432, X = 960 - PW - 10, Y = 10;
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.25).setOrigin(0).setInteractive();
    const panel = this.panel = this.add.container(0, 0);
    const add = (o) => { panel.add(o); return o; };
    add(this.add.rectangle(X, Y, PW, PH, 0x333c57, 0.97).setOrigin(0).setStrokeStyle(4, 0xf4f4f4));
    add(txt(this, X + 16, Y + 10, t('calcTitle'), 24, '#f7e26b', { fontFamily: TITLE }));
    const close = add(button(this, X + PW - 16 - 48, Y + 8, 48, 36, '✕', () => this.close(), 0xb13e53));
    close.label.setFontFamily(FONT).setFontSize(28);

    // the screen: what you typed on top, the answer below
    add(this.add.rectangle(X + 16, Y + 52, PW - 32, 84, 0xd4d9e4).setOrigin(0).setStrokeStyle(3, 0x1a1c2c));
    this.exprText = add(txt(this, X + PW - 26, Y + 56, '', 20, '#333c57').setOrigin(1, 0));
    this.resText = add(txt(this, X + PW - 26, Y + 84, '0', 32, '#1a1c2c').setOrigin(1, 0));
    this.maxW = PW - 52;
    add(txt(this, X + 16, Y + 140, t('calcExample'), 14, '#94b0c2', { wordWrap: { width: PW - 32 }, lineSpacing: -4 }));

    const keys = [
      ['C', '⌫', '(', ')'],
      ['7', '8', '9', '÷'],
      ['4', '5', '6', '×'],
      ['1', '2', '3', '−'],
      ['0', dot, '=', '+'],
    ];
    const KW = 82, KH = 42, G = 6, KX = X + (PW - (4 * KW + 3 * G)) / 2, KY = Y + 186;
    keys.forEach((row, r) => row.forEach((k, c) => {
      const op = '÷×−+'.includes(k), eq = k === '=', clr = k === 'C' || k === '⌫';
      const color = eq ? 0x38b764 : op ? 0x3b5dc9 : clr ? 0xb13e53 : k === '(' || k === ')' ? 0x257179 : 0x566c86;
      const b = add(button(this, KX + c * (KW + G), KY + r * (KH + G), KW, KH, k, () => this.press(k), color));
      b.label.setFontFamily(FONT).setFontSize(32);
    }));
    panel.x = PW + 20;
    this.tweens.add({ targets: panel, x: 0, duration: 180, ease: 'Cubic.out' });

    this.input.keyboard.on('keydown', (e) => {
      const key = e.key;
      if (key === 'Escape' || key === 'c' || key === 'C') return this.close();
      const map = { '*': '×', x: '×', X: '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Delete: 'C', '.': dot, ',': dot };
      const k = map[key] || key;
      if (/^[0-9]$/.test(k) || '+−×÷()=⌫C'.includes(k) || k === dot) this.press(k);
    });
    this.show();
  }

  press(k) {
    const op = '÷×−+'.includes(k);
    if (k === 'C') { this.expr = ''; this.result = null; }
    else if (k === '⌫') { this.result = null; this.expr = this.expr.slice(0, -1); }
    else if (k === '=') {
      if (!this.expr) return;
      const v = evaluate(this.expr);
      this.result = v === null ? 'error' : v;
      this.lastExpr = this.expr;
      this.expr = '';
    } else {
      // after an answer, an operator carries on from it and a digit starts over
      if (this.result !== null) {
        if (op && this.result !== 'error') this.expr = formatNum(this.result, getLang());
        this.result = null;
        this.lastExpr = '';
      }
      if (this.expr.length < 32) this.expr += k;
    }
    this.show();
  }

  show() {
    const pretty = (s) => s.replace(/[÷×−+]/g, (o) => ` ${o} `);
    if (this.result !== null) {
      this.exprText.setText(pretty(this.lastExpr || '') + ' =');
      this.resText.setText(this.result === 'error' ? t('calcError') : formatNum(this.result, getLang()));
      this.resText.setColor(this.result === 'error' ? '#b13e53' : '#1a1c2c');
    } else {
      this.exprText.setText('');
      this.resText.setText(pretty(this.expr) || '0').setColor('#1a1c2c');
    }
    // long sums shrink to fit the screen
    for (let s = 32; this.resText.width > this.maxW && s >= 16; s -= 2) this.resText.setFontSize(Math.round(s * 1.3));
    if (this.resText.width <= this.maxW && this.result === null && this.expr.length < 14) this.resText.setFontSize(Math.round(32 * 1.3));
    for (let s = 20; this.exprText.width > this.maxW && s >= 12; s -= 2) this.exprText.setFontSize(Math.round(s * 1.3));
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.tweens.add({ targets: this.panel, x: 404, duration: 140, ease: 'Cubic.in', onComplete: () => {
      this.resumeKeys.forEach((k) => this.scene.resume(k));
      this.scene.stop();
    } });
  }
}
