import Phaser from 'phaser';
import { t, setLang, getLang } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { fresh, store, wipe } from '../save.js';
import { texOf } from '../logic.js';
import { bindMute, isMuted, setMuted, playMusic } from '../audio.js';

export const VERSION = 'v4.1';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const { width: W } = this.scale;
    // starry night with floating Lumis
    for (let i = 0; i < 60; i++) {
      const s = this.add.rectangle(Math.random() * W, Math.random() * 540, 2, 2, 0xf4f4f4, Math.random() * 0.8 + 0.2);
      this.tweens.add({ targets: s, alpha: 0.1, duration: 600 + Math.random() * 1400, yoyo: true, repeat: -1 });
    }
    // three different kinds of Spark float over the title
    [{ species: 'sparkfly', color: 'yellow' }, { species: 'lumi', color: 'red' }, { species: 'crystalux', color: 'violet' }].forEach((m, i) => {
      const l = this.add.image(220 + i * 260, 330, texOf(m)).setScale(4);
      this.tweens.add({ targets: l, y: 316, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
    this.add.image(W - 70, 470, 'volta').setScale(4);

    const title = txt(this, W / 2, 90, 'VOLTLANDIA', 96, '#f7e26b', { fontFamily: TITLE, fontStyle: 'bold', stroke: '#1a1c2c', strokeThickness: 10 }).setOrigin(0.5);
    this.tweens.add({ targets: title, scale: 1.03, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.subtitle = txt(this, W / 2, 165, '', 30, '#73eff7', { fontFamily: TITLE }).setOrigin(0.5);

    const hasSave = this.registry.get('hasSave');
    this.mainBtn = button(this, W / 2 - 130, 420, 260, 56, '', () => this.play(false), 0x38b764);
    if (hasSave) this.newBtn = button(this, W / 2 - 130, 486, 260, 40, '', () => this.play(true), 0x566c86);
    this.langBtn = button(this, 24, 446, 210, 40, '', () => { setLang(getLang() === 'es' ? 'en' : 'es'); this.refresh(); }, 0x5d275d);
    this.footer = txt(this, 24, 510, '', 18, '#94b0c2');
    txt(this, W - 24, 24, VERSION, 22, '#94b0c2').setOrigin(1, 0);
    this.soundBtn = txt(this, W - 24, 56, '', 22, '#f4f4f4').setOrigin(1, 0).setInteractive({ useHandCursor: true });
    const showSound = () => this.soundBtn.setText(isMuted() ? '♪ off (M)' : '♪ on (M)');
    this.soundBtn.on('pointerdown', () => { setMuted(this.game, !isMuted()); showSound(); });
    bindMute(this, showSound);
    showSound();
    playMusic(this, 'town');
    this.refresh();

    this.input.keyboard.once('keydown-ENTER', () => this.play(false));
  }

  refresh() {
    const hasSave = this.registry.get('hasSave');
    this.subtitle.setText(t('subtitle'));
    this.mainBtn.label.setText(hasSave ? t('continue') : t('newGame'));
    if (this.newBtn) this.newBtn.label.setText(t('newGame')).setFontSize(20);
    this.langBtn.label.setText(t('lang')).setFontSize(18);
    this.footer.setText(t('madeFor'));
  }

  play(reset) {
    if (this.started) return;
    this.started = true;
    let save = this.registry.get('save');
    if (reset) { wipe(); save = fresh(); }
    save.lang = getLang();
    store(save);
    this.registry.set('save', save);
    this.cameras.main.fadeOut(300, 26, 28, 44);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // Profe Volta asks the player's name first (also for saves from before names existed)
      if (!save.name) return this.scene.start('Name');
      this.scene.start('World');
      this.scene.launch('UI');
    });
  }
}
