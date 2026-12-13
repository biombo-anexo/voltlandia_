import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { store } from '../save.js';
import { HATS, wallet, buyHat, wearHat } from '../extras.js';
import { jingle, babble } from '../audio.js';

/** Open the hat shop over the scenes in `pause`; they come back when it closes. */
export function openShop(caller, pause = []) {
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Shop', { resume: pause });
  caller.scene.bringToTop('Shop');
}

// The Ohm Town hat shop: hats cost stars and show on the player in the world.
export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.closing = false;
  }

  create() {
    this.save = this.registry.get('save');
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.78).setOrigin(0).setInteractive();
    this.add.rectangle(14, 14, 932, 512, 0x257179).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    txt(this, 34, 24, t('shopTitle'), 30, '#f7e26b', { fontFamily: TITLE });
    button(this, 786, 24, 140, 44, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);
    this.walletText = txt(this, 34, 70, '', 24, '#f7e26b');
    txt(this, 34, 100, t('shopHow'), 17, '#d8f6f7', { wordWrap: { width: 890 } });
    this.cards = this.add.container(0, 0);
    this.offBtn = button(this, 34, 470, 260, 44, t('takeOff'), () => this.wear(null), 0x566c86);
    this.offBtn.label.setFontSize(18);
    this.msg = txt(this, 320, 478, '', 20, '#f4f4f4');
    const k = this.input.keyboard;
    k.on('keydown-ESC', () => this.close());
    this.draw();
    this.cameras.main.fadeIn(180, 26, 28, 44);
  }

  draw() {
    this.cards.removeAll(true);
    const s = this.save;
    this.walletText.setText(t('shopWallet', wallet(s)));
    this.offBtn.setVisible(!!s.hat);
    HATS.forEach((h, i) => {
      const x = 34 + i * 180, y = 146;
      const owned = s.owned.includes(h.id), on = s.hat === h.id;
      const bg = this.add.rectangle(x, y, 168, 310, on ? 0x38b764 : 0x1a1c2c).setOrigin(0).setStrokeStyle(3, on ? 0xf7e26b : 0x94b0c2);
      // the hat on the player, the way it shows in the world
      const body = this.add.image(x + 84, y + 118, 'player-down-0').setScale(5).setOrigin(0.5, 0.75);
      const hat = this.add.image(x + 84, y + 118, `hat-${h.id}-down`).setScale(5).setOrigin(0.5, 0.8);
      const name = txt(this, x + 84, y + 170, t('hatNames')[h.id], 18, '#f4f4f4', { align: 'center', wordWrap: { width: 156 } }).setOrigin(0.5, 0);
      const price = txt(this, x + 84, y + 222, owned ? '' : `★ ${h.price}`, 22, '#f7e26b').setOrigin(0.5, 0);
      const label = on ? t('wearing') : owned ? t('wear') : t('buy');
      const btn = button(this, x + 14, y + 254, 140, 44, label, () => (owned ? this.wear(h.id) : this.buy(h)), on ? 0x566c86 : owned ? 0x3b5dc9 : 0xb13e53);
      btn.label.setFontSize(20);
      if (on) btn.setEnabled(false);
      else if (!owned && wallet(s) < h.price) btn.setAlpha(0.6);
      this.cards.add([bg, body, hat, name, price, btn]);
    });
  }

  buy(h) {
    const r = buyHat(this.save, h.id);
    if (r === 'poor') {
      this.msg.setColor('#ffcd75').setText(t('poor', h.price - wallet(this.save)));
      this.cameras.main.shake(120, 0.004);
      return;
    }
    if (r !== 'bought') return;
    jingle(this.game, 'discover');
    this.msg.setColor('#a7f070').setText(t('bought', t('hatNames')[h.id]));
    this.persist();
  }

  wear(id) {
    if (!wearHat(this.save, id)) return;
    babble(this, 'lumi', 'hat');
    this.msg.setText('');
    this.persist();
  }

  persist() {
    store(this.save);
    this.registry.set('save', this.save);
    this.draw();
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
