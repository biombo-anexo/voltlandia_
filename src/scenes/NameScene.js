import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE, FONT } from '../ui.js';
import { store } from '../save.js';
import { cleanName, NAME_MAX } from '../logic.js';
import { babble } from '../audio.js';

// Profe Volta asks the player's name. A real HTML text box sits over the canvas so phones show their keyboard.
export class NameScene extends Phaser.Scene {
  constructor() { super('Name'); }

  create() {
    this.done = false;
    const W = 960;
    this.save = this.registry.get('save');
    for (let i = 0; i < 40; i++) this.add.rectangle(Math.random() * W, Math.random() * 540, 2, 2, 0xf4f4f4, Math.random() * 0.6 + 0.2);
    this.add.image(480, 150, 'volta').setScale(6);
    this.add.rectangle(140, 236, 680, 70, 0xf4f4f4).setOrigin(0).setStrokeStyle(4, 0x1a1c2c);
    txt(this, 480, 271, t('askName'), 24, '#1a1c2c').setOrigin(0.5);
    babble(this, 'volta', t('askName'));
    this.err = txt(this, 480, 398, '', 20, '#ef7d57').setOrigin(0.5);
    button(this, 380, 420, 200, 56, t('ready'), () => this.submit(), 0x38b764);

    // The game's own key handling would swallow letters and spaces, so it is switched off while typing.
    this.kb = this.game.input.keyboard;
    if (this.kb) { this.kb.enabled = false; }

    const el = document.createElement('input');
    el.type = 'text';
    el.maxLength = NAME_MAX;
    el.autocomplete = 'off';
    el.spellcheck = false;
    el.placeholder = t('namePlaceholder');
    el.value = this.save.name || '';
    el.setAttribute('aria-label', t('askName'));
    Object.assign(el.style, {
      position: 'fixed', zIndex: 10, boxSizing: 'border-box', textAlign: 'center', fontFamily: FONT,
      color: '#1a1c2c', background: '#f7e26b', border: '4px solid #1a1c2c', outline: 'none', borderRadius: '0',
    });
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); this.submit(); } });
    document.body.appendChild(el);
    this.el = el;
    this.place();
    this.scale.on('resize', this.place, this);
    this.onWinResize = () => setTimeout(() => this.place(), 200);
    window.addEventListener('resize', this.onWinResize);
    this.events.once('shutdown', () => this.cleanup());
    if (!this.sys.game.device.input.touch) setTimeout(() => el.focus(), 50);
    this.cameras.main.fadeIn(250, 26, 28, 44);
  }

  /** Put the text box over the matching spot of the scaled canvas. */
  place() {
    if (!this.el) return;
    const r = this.game.canvas.getBoundingClientRect();
    const s = r.width / 960;
    Object.assign(this.el.style, {
      left: `${r.left + 230 * s}px`, top: `${r.top + 326 * s}px`, width: `${500 * s}px`, height: `${56 * s}px`,
      fontSize: `${Math.max(16, 34 * s)}px`,
    });
  }

  submit() {
    if (this.done) return;
    const name = cleanName(this.el && this.el.value);
    if (!name) { this.err.setText(t('nameEmpty')); return; }
    this.done = true;
    this.save.name = name;
    store(this.save);
    this.registry.set('save', this.save);
    if (this.el) this.el.blur();
    this.cameras.main.fadeOut(250, 26, 28, 44);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('World');
      this.scene.launch('UI');
    });
  }

  cleanup() {
    if (this.kb) this.kb.enabled = true;
    this.scale.off('resize', this.place, this);
    window.removeEventListener('resize', this.onWinResize);
    if (this.el) { this.el.remove(); this.el = null; }
  }
}
