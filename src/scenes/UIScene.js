import Phaser from 'phaser';
import { t } from '../i18n.js';
import { speciesCounts, worldsOpen, worldOf } from '../logic.js';
import { txt } from '../ui.js';
import { blip, bindMute, isMuted, setMuted, jingle } from '../audio.js';
import { VOICES, voiceForPortrait } from '../voices.js';
import { openLessons } from './LessonScene.js';
import { openBag } from './BagScene.js';
import { openLog } from './LogScene.js';
import { openCalc } from './CalcScene.js';
import { wallet } from '../extras.js';
import { makeMinimap } from '../minimap.js';
import { Weather } from '../weather.js';
import { padDirection, PAD } from '../dpad.js';
import { touchpad } from '../touchpad.js';

// Overlay on top of the world: mission HUD, dialog box, touch controls.
/** Kinds caught among the worlds open to the player, and how many kinds those worlds have. */
function openCounts(save) {
  const open = worldsOpen(save);
  const counts = Object.fromEntries(Object.entries(speciesCounts(save.team)).filter(([k]) => open.includes(worldOf(k))));
  return [counts, Object.keys(counts).length];
}

export class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    this.touch = { up: false, down: false, left: false, right: false, a: false };
    this.registry.set('touch', this.touch);
    this.dialogOpen = false;
    this.closedAt = 0;
    // weather sits under everything else on this layer
    this.weather = new Weather(this);

    // HUD
    const hudBg = this.add.rectangle(12, 12, 380, 64, 0x1a1c2c, 0.8).setOrigin(0).setStrokeStyle(2, 0x566c86);
    this.missionText = txt(this, 24, 18, '', 20, '#f7e26b');
    this.teamText = txt(this, 24, 44, '', 20, '#f4f4f4');
    this.hud = [hudBg, this.missionText, this.teamText];
    this.refreshHud();

    // Dialog box
    this.box = this.add.container(20, 392).setVisible(false);
    const bg = this.add.rectangle(0, 0, 920, 132, 0xf4f4f4).setOrigin(0).setStrokeStyle(6, 0x1a1c2c);
    this.portrait = this.add.image(70, 66, 'volta-portrait').setScale(3);
    this.dialogText = txt(this, 140, 18, '', 26, '#1a1c2c', { wordWrap: { width: 760 }, lineSpacing: 6 });
    this.arrow = txt(this, 890, 100, '▼', 22, '#b13e53');
    this.tweens.add({ targets: this.arrow, y: 106, duration: 400, yoyo: true, repeat: -1 });
    // how to go on, always in sight above the box
    const goHint = txt(this, 918, -28, t('dialogHint'), 18, '#f4f4f4', { stroke: '#1a1c2c', strokeThickness: 5 }).setOrigin(1, 0);
    this.box.add([bg, this.portrait, this.dialogText, this.arrow, goHint]);
    bg.setInteractive().on('pointerdown', () => this.advance());

    this.input.keyboard.on('keydown-SPACE', () => this.advance());
    this.input.keyboard.on('keydown-ENTER', () => this.advance());
    this.input.keyboard.on('keydown-Z', () => this.advance());

    // minimap in the top-right corner; the buttons sit under it
    this.minimap = makeMinimap(this, 768, 10);
    const pillY = this.minimap.bottom + 6;
    this.zoneToast = txt(this, 480, 96, '', 30, '#f7e26b', { fontFamily: '"Pixelify Sans", monospace', stroke: '#1a1c2c', strokeThickness: 6 })
      .setOrigin(0.5).setAlpha(0).setDepth(20);

    // the corner buttons: four small icons in a row under the minimap, flush with the right edge
    const touch = this.sys.game.device.input.touch;
    const tip = txt(this, 0, pillY + 4, '', 14, '#f4f4f4', { backgroundColor: '#1a1c2cdd', padding: { x: 5, y: 2 } })
      .setOrigin(1, 0).setVisible(false).setDepth(30);
    const S = 28, GAP = 4;
    const iconBtn = (i, key, label, onPress) => {
      const x = 948 - S / 2 - i * (S + GAP), y = pillY + S / 2;
      const bg = this.add.rectangle(0, 0, S, S, 0x1a1c2c, 0.75).setStrokeStyle(2, 0x5d275d);
      const img = this.add.image(0, 0, key).setScale(2);
      const c = this.add.container(x, y, [bg, img]).setSize(S, S);
      // the touch area is bigger than the drawn square, so a finger still hits it
      const hit = touch ? 44 : S;
      c.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-hit / 2 + S / 2, -hit / 2 + S / 2, hit, hit), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
      c.on('pointerdown', onPress);
      if (!touch) c.on('pointerover', () => { tip.setText(typeof label === 'function' ? label() : label).setPosition(948 - 5 * (S + GAP) - 2, pillY + 6).setVisible(true); });
      if (!touch) c.on('pointerout', () => tip.setVisible(false));
      c.img = img;
      return c;
    };
    this.soundBtn = iconBtn(0, 'ico-sound', () => (isMuted() ? '♪ off (M)' : '♪ on (M)'), () => { setMuted(this.game, !isMuted()); showSound(); });
    const showSound = () => this.soundBtn.img.setTexture(isMuted() ? 'ico-mute' : 'ico-sound');
    bindMute(this, showSound);
    showSound();
    // Profe Volta's lessons, the bag and the log (also the L, I and B keys)
    this.lessonsBtn = iconBtn(1, 'ico-lessons', t('lessonsBtn') + ' (L)', () => this.openLessons());
    this.bagBtn = iconBtn(2, 'ico-bag', t('bagBtn') + ' (I)', () => this.openBag());
    this.logBtn = iconBtn(3, 'ico-log', t('logBtn') + ' (B)', () => this.openLog());
    this.calcBtn = iconBtn(4, 'ico-calc', t('calcBtn') + ' (C)', () => this.openCalc());
    this.cornerTip = tip;
    this.refreshHud();
    this.input.keyboard.on('keydown-L', () => this.openLessons());
    this.input.keyboard.on('keydown-I', () => this.openBag());
    this.input.keyboard.on('keydown-B', () => this.openLog());
    this.input.keyboard.on('keydown-C', () => this.openCalc());

    if (touchpad.active) touchpad.setOnA(() => { if (!this.scene.isActive()) return; if (this.dialogOpen) this.advance(); else this.touch.a = true; });
    else if (this.sys.game.device.input.touch) this.makeTouchControls();
    this.events.on('wake', () => { this.refreshHud(); showSound(); });
  }

  refreshHud() {
    const save = this.registry.get('save');
    this.missionText.setText(save.mission === 'done' ? t('hudMissionDone') : save.mission === 'none' ? t('hudMissionStart') : t('hudMission'));
    this.teamText.setText(`${save.name ? save.name + '  ·  ' : ''}${t('hudTeam', save.team.length, ...openCounts(save))}  ·  ★ ${wallet(save)}`);
    // the box grows with the text, so the name, the team and the stars always fit
    this.hud[0].setSize(Math.max(380, Math.max(this.missionText.width, this.teamText.width) + 26), 64);
    this.hud.forEach((o) => o.setVisible(save.mission !== 'none'));
    if (this.minimap) this.minimap.setVisible(save.mission !== 'none');
    // the lessons and bag open once Profe Volta has introduced himself
    if (this.lessonsBtn) [this.lessonsBtn, this.bagBtn, this.logBtn, this.calcBtn].forEach((b) => b.setVisible(save.mission !== 'none'));
  }

  update() {
    const world = this.scene.get('World');
    if (this.minimap && world && world.tile && world.save) this.minimap.update(world);
    if (world && world.zone) this.weather.set(world.zone);
    // the corner buttons fade while the player walks, so they cover less of the world
    const a = world && this.time.now - (world.lastMoveAt || -1e9) < 700 ? 0.45 : 1;
    [this.soundBtn, this.lessonsBtn, this.bagBtn, this.logBtn, this.calcBtn].forEach((o) => o && o.alpha !== a && o.setAlpha(a));
  }

  /** A banner with the zone's name when the player walks into it. */
  showZone(zone, isNew) {
    const name = t('zoneNames')[zone];
    this.zoneToast.setText(isNew ? t('discovered', name) : name).setAlpha(0).setY(96);
    this.tweens.killTweensOf(this.zoneToast);
    this.tweens.chain({ targets: this.zoneToast, tweens: [
      { alpha: 1, y: 88, duration: 250 },
      { alpha: 1, duration: isNew ? 1600 : 900 },
      { alpha: 0, duration: 400 },
    ] });
    if (isNew) jingle(this.game, 'discover');
  }

  canOpenMenu() {
    const save = this.registry.get('save');
    return save.mission !== 'none' && !this.dialogOpen && !this.scene.get('World').inEncounter;
  }

  openLessons() {
    if (!this.canOpenMenu()) return;
    openLessons(this, { pause: ['World', 'UI'] });
  }

  openCalc() {
    if (!this.canOpenMenu()) return;
    openCalc(this, ['World', 'UI']);
  }

  openLog() {
    if (!this.canOpenMenu()) return;
    openLog(this, ['World', 'UI']);
  }

  openBag() {
    if (!this.canOpenMenu()) return;
    openBag(this, ['World', 'UI']);
  }

  /** Show lines one by one. portrait: texture key or null. */
  say(lines, portrait, done) {
    this.lines = [...lines];
    this.onDone = done;
    this.dialogOpen = true;
    this.box.setVisible(true);
    this.voice = voiceForPortrait(portrait);
    this.portrait.setVisible(!!portrait);
    if (portrait) this.portrait.setTexture(portrait);
    this.dialogText.setX(portrait ? 140 : 30).setWordWrapWidth(portrait ? 740 : 860);
    this.next();
  }

  next() {
    const line = this.lines.shift();
    this.full = line;
    this.shown = 0;
    // a long line gets a smaller font, so it always fits in the box
    this.dialogText.setFontSize('34px').setText(line);
    for (let px = 32; this.dialogText.height > 118 && px >= 24; px -= 2) this.dialogText.setFontSize(`${px}px`);
    this.dialogText.setText('');
    this.arrow.setVisible(false);
    if (this.typer) this.typer.remove();
    this.typer = this.time.addEvent({
      delay: 18, repeat: line.length - 1,
      callback: () => {
        this.shown++;
        this.dialogText.setText(line.slice(0, this.shown));
        if (this.shown % VOICES[this.voice].every === 1) blip(this.game, this.voice, line[this.shown - 1]);
        if (this.shown >= line.length) this.arrow.setVisible(true);
      },
    });
  }

  advance() {
    if (!this.dialogOpen) return;
    if (this.shown < this.full.length) { // finish the line instantly
      this.typer.remove();
      this.shown = this.full.length;
      this.dialogText.setText(this.full);
      this.arrow.setVisible(true);
      return;
    }
    if (this.lines.length) return this.next();
    this.dialogOpen = false;
    this.closedAt = this.time.now;
    this.box.setVisible(false);
    const cb = this.onDone; this.onDone = null;
    if (cb) cb();
  }

  makeTouchControls() {
    this.hasPad = true;
    const mk = (x, y, label, size = 64) => {
      const b = this.add.rectangle(x, y, size, size, 0xf4f4f4, 0.25).setStrokeStyle(3, 0xf4f4f4, 0.6);
      txt(this, x, y, label, 30, '#f4f4f4').setOrigin(0.5).setAlpha(0.8);
      return b;
    };
    mk(PAD.x, PAD.y - 60, '▲'); mk(PAD.x, PAD.y + 60, '▼'); mk(PAD.x - 60, PAD.y, '◀'); mk(PAD.x + 60, PAD.y, '▶');
    mk(880, 450, 'A', 84).setInteractive()
      .on('pointerdown', () => { if (this.dialogOpen) this.advance(); else this.touch.a = true; });
  }

  /** Which way the on-screen arrows point right now, read from the fingers that are down. */
  padDir() {
    if (touchpad.active) return touchpad.dir();
    if (!this.hasPad) return null;
    const cam = this.cameras.main;
    const down = this.input.manager.pointers.filter((p) => p.isDown).map((p) => p.positionToCamera(cam));
    return padDirection(down);
  }
}
