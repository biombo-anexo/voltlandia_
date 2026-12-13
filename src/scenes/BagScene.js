import Phaser from 'phaser';
import { t } from '../i18n.js';
import { txt, button, TITLE } from '../ui.js';
import { store } from '../save.js';
import { followerOf, speciesCounts, SPECIES_IDS, texOf, worldsOpen, worldOf } from '../logic.js';
import { babble } from '../audio.js';
import { openLessons } from './LessonScene.js';
import { openLog } from './LogScene.js';
import { wallet } from '../extras.js';

const PER_PAGE = 10;

/** Open the bag on top of the scenes in `pause`, which come back when it closes. */
export function openBag(caller, pause = []) {
  pause.forEach((k) => caller.scene.pause(k));
  caller.scene.launch('Bag', { resume: pause });
  caller.scene.bringToTop('Bag');
}

// The player's bag: their Lumis (pick the one that follows them), their numbers and Profe Volta's book.
export class BagScene extends Phaser.Scene {
  constructor() { super('Bag'); }

  init(data) {
    this.resumeKeys = data.resume || [];
    this.page = 0;
    this.closing = false;
  }

  create() {
    this.save = this.registry.get('save');
    this.add.rectangle(0, 0, 960, 540, 0x1a1c2c, 0.75).setOrigin(0).setInteractive();
    this.add.rectangle(14, 14, 932, 512, 0x5d275d).setOrigin(0).setStrokeStyle(4, 0xf4f4f4);
    txt(this, 34, 26, t('bagTitle', this.save.name), 30, '#f7e26b', { fontFamily: TITLE });
    button(this, 786, 26, 140, 44, t('close'), () => this.close(), 0xb13e53).label.setFontSize(20);
    button(this, 620, 26, 150, 44, t('logBtn'), () => openLog(this, ['Bag']), 0x3b5dc9).label.setFontSize(20);

    const s = this.save.stats;
    const counts = speciesCounts(this.save.team);
    txt(this, 34, 74, t('bagStats', wallet(this.save), s.connects, s.burnt), 20, '#f4f4f4');
    // the kinds of Spark caught so far; the ones still missing stay a mystery
    // only the kinds of the worlds that are open: the volcano's stay hidden until it opens
    const ids = SPECIES_IDS.filter((k) => worldsOpen(this.save).includes(worldOf(k)));
    const found = ids.filter((k) => counts[k]).length;
    const line = ids.map((k) => (counts[k] ? `${t('speciesNames')[k]} ${counts[k]}` : '???')).join('  ·  ');
    const kinds = txt(this, 34, 100, `${t('bagSpecies')} ${found}/${ids.length}:  ${line}`, 19, '#73eff7');
    if (kinds.width > 890) kinds.setFontSize(17);
    if (kinds.width > 890) kinds.setFontSize(15);

    // team grid
    this.add.rectangle(30, 136, 900, 262, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x94b0c2);
    txt(this, 46, 142, t('bagTeam'), 22, '#f7e26b', { fontFamily: TITLE });
    this.hint = txt(this, 914, 146, '', 18, '#94b0c2').setOrigin(1, 0);
    this.cards = this.add.container(0, 0);
    this.prev = button(this, 36, 344, 48, 44, '◀', () => this.turn(-1), 0x566c86);
    this.next = button(this, 876, 344, 48, 44, '▶', () => this.turn(1), 0x566c86);

    // items
    this.add.rectangle(30, 408, 900, 106, 0x1a1c2c).setOrigin(0).setStrokeStyle(3, 0x94b0c2);
    txt(this, 46, 414, t('bagItems'), 22, '#f7e26b', { fontFamily: TITLE });
    const kit = this.add.graphics();
    kit.fillStyle(0xe8c39e).fillRoundedRect(52, 458, 50, 16, 5);
    [[0.2, 0xf7e26b], [0.38, 0x8e44ad], [0.56, 0x8a4b2a], [0.82, 0xd4af37]].forEach(([f, c]) => kit.fillStyle(c).fillRect(52 + f * 50 - 2, 460, 5, 12));
    txt(this, 114, 450, t('itemKit'), 20, '#f4f4f4');
    txt(this, 114, 476, t('itemKitDesc'), 17, '#94b0c2');
    this.add.image(510, 470, 'volta-portrait').setScale(1.4);
    txt(this, 544, 450, t('itemBook'), 20, '#f4f4f4');
    txt(this, 544, 476, t('itemBookDesc'), 17, '#94b0c2');
    button(this, 786, 446, 140, 48, t('open'), () => this.openBook(), 0x3b5dc9).label.setFontSize(20);

    const k = this.input.keyboard;
    k.on('keydown-ESC', () => this.close());
    k.on('keydown-I', () => this.close());
    k.on('keydown-LEFT', () => this.turn(-1));
    k.on('keydown-RIGHT', () => this.turn(1));
    this.events.on('resume', () => this.drawTeam());
    this.drawTeam();
  }

  drawTeam() {
    this.cards.removeAll(true);
    const team = this.save.team;
    const pages = Math.max(1, Math.ceil(team.length / PER_PAGE));
    this.page = Phaser.Math.Clamp(this.page, 0, pages - 1);
    this.prev.setVisible(pages > 1).setEnabled(this.page > 0);
    this.next.setVisible(pages > 1).setEnabled(this.page < pages - 1);
    if (!team.length) {
      this.hint.setText('');
      this.cards.add(txt(this, 480, 268, t('bagEmpty'), 22, '#f4f4f4', { align: 'center', wordWrap: { width: 760 } }).setOrigin(0.5));
      return;
    }
    this.hint.setText(t('bagPick') + (pages > 1 ? `   ${this.page + 1} / ${pages}` : ''));
    const f = followerOf(this.save);
    team.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((m, j) => {
      const i = this.page * PER_PAGE + j;
      const x = 100 + (j % 5) * 160, y = 178 + Math.floor(j / 5) * 108;
      const chosen = f && f.index === i;
      const bg = this.add.rectangle(x, y, 140, 98, chosen ? 0x38b764 : 0x333c57).setOrigin(0).setStrokeStyle(3, chosen ? 0xf7e26b : 0x566c86)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.choose(i));
      const img = this.add.image(x + 70, y + 28, texOf(m)).setScale(1.5);
      // long names like "Chispérnaga amarilla" go on two lines
      const name = txt(this, x + 70, y + 54, t('creatureName', m.species || 'lumi', m.color), 16, '#f4f4f4', { align: 'center', wordWrap: { width: 130 } }).setOrigin(0.5, 0);
      const num = txt(this, x + 6, y + 4, `#${i + 1}`, 13, '#94b0c2');
      this.cards.add([bg, img, name, num]);
      // "Te sigue" fits under a one-line name; with a two-line name the green card says it alone
      if (chosen && name.height < 26) this.cards.add(txt(this, x + 70, y + 76, t('follows'), 15, '#1a1c2c').setOrigin(0.5, 0));
    });
  }

  choose(i) {
    this.save.follower = i;
    store(this.save);
    this.registry.set('save', this.save);
    babble(this, 'lumi', 'lumi');
    this.drawTeam();
  }

  turn(d) { this.page += d; this.drawTeam(); }

  openBook() {
    openLessons(this, { pause: ['Bag'] });
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.resumeKeys.forEach((k) => this.scene.resume(k));
    this.scene.stop();
  }
}
