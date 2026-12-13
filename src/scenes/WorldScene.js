import Phaser from 'phaser';
import { t } from '../i18n.js';
import { store } from '../save.js';
import { MAP, MAP_W, MAP_H, CAVE, CAVE_W, CAVE_H, CAVE_OY, CAVE_ARRIVE, WORLD_ARRIVE, CAVE_DOOR, VOLTA_POS, START_POS, SIGNS, zoneAt, reveal, charAt, areaOf, LAB, LAB_W, LAB_H, LAB_OY, LAB_ARRIVE, TOWN_ARRIVE, NPCS, npcAt } from '../data/map.js';
import { TILE_KEYS, SOLID, ENCOUNTER } from '../sprites.js';
import { makeEncounter, needsTutorial, TUTORIAL_ENCOUNTER, followerOf, texOf } from '../logic.js';
import { playMusic, jingle } from '../audio.js';
import { openBlast } from './BlastScene.js';
import { openShop } from './ShopScene.js';
import { openWorkbench } from './WorkbenchScene.js';
import { TOOLS, workshopOf, CHALLENGES } from '../workbench.js';
import { openLessons } from './LessonScene.js';
import { bossOpen } from '../bosses.js';
import { logProgress } from '../extras.js';
import { npcLines, talkTo, allDone } from '../memory.js';
import { reviewDue, reviewGiven } from '../explain.js';
import { PORTAL, PORTAL_ARRIVE, inLaterWorld, loaded, loadVolcano } from '../worlds.js';
import { Px } from '../sprites.js';

// the door of the hat shop in Pueblo Ohm
const SHOP_DOOR = { x: 47, y: 33 };

const T = 16;
const STEP_MS = 150;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  create() {
    const idx = this.registry.get('tileIndex');
    const layer = (grid, oy) => {
      const data = grid.map((row) => [...row].map((ch) => idx[TILE_KEYS[ch] || 'grass']));
      const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
      const tiles = map.addTilesetImage('tiles', 'tiles', T, T, 0, 0);
      return map.createLayer(0, tiles, 0, oy * T);
    };
    layer(MAP, 0);
    // the cave lives below the world, out of the camera's sight until the player goes in
    layer(CAVE, CAVE_OY);
    // Volta's lab sits even further down, behind the door of his house
    layer(LAB, LAB_OY);
    // in the cave only a circle of light around the player is visible, and the crystals glow
    this.dark = this.add.image(0, 0, 'dark').setDepth(20).setVisible(false);
    CAVE.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== 'K' && c !== 'g') return;
      if (c === 'g' && (x + y) % 3) return;
      const glow = this.add.image(x * T + 8, (y + CAVE_OY) * T + 8, 'glow').setDepth(21).setBlendMode(Phaser.BlendModes.ADD);
      glow.setTint(c === 'K' ? 0xd8adff : 0x9fffd0).setAlpha(c === 'K' ? 0.85 : 0.5);
      this.tweens.add({ targets: glow, alpha: glow.alpha * 0.45, duration: 900 + ((x * 7 + y * 13) % 700), yoyo: true, repeat: -1 });
    }));

    this.save = this.registry.get('save');
    // worlds that open later (the Volcán Watt) join once their file has loaded
    this.worlds = {};
    this.worldNpcs = [];
    this.ready = false;
    // a save made inside such a world starts at its portal while the world loads
    const saved = this.save.pos && inLaterWorld(this.save.pos.y) ? PORTAL_ARRIVE : this.save.pos;
    const pos = saved && !this.blocked(saved.x, saved.y) ? saved : START_POS;
    this.tile = { ...pos };
    this.zone = this.zoneOf(this.tile.x, this.tile.y);
    this.explore();
    this.facing = 'down';
    this.player = this.add.sprite(0, 0, 'player-down-0').setOrigin(0.5, 0.75).setDepth(10);
    // the hat bought at the shop sits on the player's head
    this.hat = this.add.image(0, 0, 'hat-beanie-down').setOrigin(0.5, 0.8).setDepth(10.5).setVisible(false);
    this.placePlayer();
    this.refreshHat();
    // the chosen Lumi walks one tile behind the player
    this.follower = this.add.image(0, 0, 'lumi-red').setScale(0.5).setOrigin(0.5, 0.8).setDepth(9).setVisible(false);
    this.followerTile = { ...this.tile };
    this.followerBob = this.tweens.add({ targets: this.follower, scaleY: 0.46, duration: 350, yoyo: true, repeat: -1 });
    this.refreshFollower();

    this.volta = this.add.sprite(VOLTA_POS.x * T + 8, VOLTA_POS.y * T + 12, 'volta').setOrigin(0.5, 0.75).setDepth(9);
    this.tweens.add({ targets: this.volta, y: this.volta.y - 1, duration: 500, yoyo: true, repeat: -1 });
    // a "!" bubble over Profe Volta until the player talks to him
    this.bang = this.add.image(VOLTA_POS.x * T + 8, VOLTA_POS.y * T - 14, 'bang').setOrigin(0.5).setDepth(11);
    this.tweens.add({ targets: this.bang, y: this.bang.y - 3, duration: 350, yoyo: true, repeat: -1 });
    this.bang.setVisible(this.save.mission !== 'done');

    // rocks over the mouth of Cueva Tesla, until the crystal charge cracks them
    this.rocks = this.add.image(CAVE_DOOR.x * T + 8, CAVE_DOOR.y * T + 8, 'rockpile').setDepth(8).setVisible(!this.save.rocksGone);
    // the people of Voltlandia, and the bosses waiting for a fight
    this.npcs = {};
    NPCS.forEach((n) => this.addNpc(n));
    this.refreshBosses();
    // the lava portal to the Volcán Watt, next to Volta's house, once the party is over
    if (!this.textures.exists('portal')) {
      const p = new Px(16, 20);
      p.disc(7.5, 10, 7.5, '#5d275d'); p.disc(7.5, 10, 6, '#b13e53'); p.disc(7.5, 10, 4.5, '#ef7d57');
      p.disc(7.5, 10, 2.5, '#ffcd75'); p.disc(7.5, 10, 1, '#f4f4f4');
      p.rect(2, 17, 12, 3, '#333c57'); p.outline();
      this.textures.addCanvas('portal', p.canvas());
    }
    this.portal = this.add.image(PORTAL.x * T + 8, PORTAL.y * T + 8, 'portal').setDepth(9).setVisible(!!this.save.celebrated);
    this.tweens.add({ targets: this.portal, scaleX: 0.9, angle: 6, duration: 700, yoyo: true, repeat: -1 });
    // the hat banner over the shop
    this.add.image(48 * T, 30 * T + 10, 'hatbanner').setDepth(11);
    // a star over the hat shop door
    const star = this.add.image(SHOP_DOOR.x * T + 8, SHOP_DOOR.y * T - 6, 'shopstar').setDepth(11);
    this.tweens.add({ targets: star, y: star.y - 2, duration: 600, yoyo: true, repeat: -1 });

    const cam = this.cameras.main;
    cam.setZoom(3).startFollow(this.player, true, 0.2, 0.2);
    this.enterArea(this.areaAt(this.tile.y));
    cam.fadeIn(300, 26, 28, 44);
    // a new player first hears how to move and talk
    if (this.save.mission === 'none') this.time.delayedCall(500, () => this.ui && this.ui.say && this.ui.say(t('welcome', this.sys.game.device.input.touch), null));

    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER,Z');
    this.moving = false;
    this.warnedGrass = false;
    this.events.on('wake', (sys, result) => { this.playAreaMusic(); this.afterEncounter(result); this.refreshBosses(); this.time.delayedCall(450, () => this.maybeReview()); });
    this.events.on('resume', () => { this.refreshFollower(); this.refreshHat(); this.time.delayedCall(300, () => this.maybeReview()); });

    this.ready = true;
    Object.values(loaded).forEach((def) => this.registerWorld(def));
    // after the party the volcano downloads in the background, so the portal is ready when you get there
    if (this.save.celebrated) loadVolcano(this.game).catch(() => {});
  }

  /** One person or boss standing on the map. */
  addNpc(n) {
    const spr = this.add.sprite(n.x * T + 8, n.y * T + 12, n.tex).setOrigin(0.5, 0.75).setDepth(9);
    if (n.id === 'supercap' || n.big) spr.setScale(1.5).setOrigin(0.5, 0.65);
    this.tweens.add({ targets: spr, y: spr.y - 1, duration: 600 + (n.x * 37) % 400, yoyo: true, repeat: -1 });
    const high = n.id === 'supercap' || n.big;
    const bang = n.boss ? this.add.image(n.x * T + 8, n.y * T - (high ? 20 : 12), 'bang').setDepth(11).setTint(0xff6b6b) : null;
    if (bang) this.tweens.add({ targets: bang, y: bang.y - 3, duration: 300, yoyo: true, repeat: -1 });
    this.npcs[n.id] = { n, spr, bang };
  }

  /** A world from its own file joins the map: its tiles, people and boss. */
  registerWorld(def) {
    if (this.worlds[def.id]) return;
    this.worlds[def.id] = def;
    def.build(this);
    (def.npcs || []).forEach((n) => { this.worldNpcs.push(n); this.addNpc(n); });
    this.refreshBosses();
    this.refreshFollower();
  }

  /** The loaded world a tile row belongs to, if any. */
  worldAt(y) { return Object.values(this.worlds || {}).find((w) => y >= w.oy && y < w.oy + w.h) || null; }
  areaAt(y) { const w = this.worldAt(y); return w ? w.id : areaOf(y); }
  zoneOf(x, y) { const w = this.worldAt(y); return w ? w.zone : zoneAt(x, y); }
  npcAt(x, y) { return npcAt(x, y) || (this.worldNpcs || []).find((n) => n.x === x && n.y === y) || null; }

  /** Step into the lava portal: the volcano loads first if it has not yet. */
  usePortal() {
    const go = () => this.ui.say(t('portalEnter'), null, () => this.warp(this.worlds.volcano.arrive));
    if (this.worlds.volcano) return go();
    const ready = loadVolcano(this.game);
    this.ui.say([t('portalLoading')], null, () => ready.then(() => { if (this.worlds.volcano) go(); }, () => this.ui.say([t('portalFailed')], null)));
  }

  /** Set the camera, darkness and music for the world or the cave. */
  enterArea(area) {
    this.area = area;
    const cam = this.cameras.main;
    const w = this.worlds && this.worlds[area];
    if (w) cam.setBounds(0, w.oy * T, w.w * T, w.h * T);
    else if (area === 'cave') cam.setBounds(0, CAVE_OY * T, CAVE_W * T, CAVE_H * T);
    else if (area === 'lab') cam.setBounds(0, LAB_OY * T, LAB_W * T, LAB_H * T);
    else cam.setBounds(0, 0, MAP_W * T, MAP_H * T);
    this.dark.setVisible(area === 'cave');
    this.playAreaMusic();
    if (this.ui && this.ui.setArea) this.ui.setArea(area);
  }

  playAreaMusic() {
    const w = this.worlds && this.worlds[this.area];
    playMusic(this, w ? w.music || 'cave' : this.area === 'world' ? 'town' : 'cave');
  }

  /** Beaten bosses lose their red "!" and calm down. */
  refreshBosses() {
    const beaten = (this.registry.get('save') || this.save).bosses || [];
    Object.values(this.npcs || {}).forEach(({ n, spr, bang }) => {
      if (!n.boss) return;
      const won = beaten.includes(n.boss);
      bang.setVisible(!won && bossOpen(n.boss, beaten));
      spr.setTint(won ? 0xc8ffd8 : 0xffffff);
    });
  }

  /** Go through the cave mouth or climb back out. */
  warp(to) {
    this.moving = true;
    const cam = this.cameras.main;
    cam.fadeOut(220, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      this.tile = { ...to };
      this.followerTile = { ...to };
      this.placePlayer();
      this.follower.setPosition(to.x * T + 8, to.y * T + 12).setAlpha(0);
      this.face(this.area === 'cave' ? 'down' : 'down');
      this.enterArea(this.areaAt(to.y));
      cam.centerOn(this.player.x, this.player.y);
      this.save.pos = { ...this.tile };
      this.zone = this.zoneOf(to.x, to.y);
      const isNew = this.explore();
      store(this.save);
      if (this.ui.showZone) this.ui.showZone(this.zone, !!isNew);
      cam.fadeIn(260, 0, 0, 0);
      this.moving = false;
    });
  }

  get ui() { return this.scene.get('UI'); }

  placePlayer() { this.player.setPosition(this.tile.x * T + 8, this.tile.y * T + 12); }

  /** Show the hat the player wears, turned the way they face. */
  refreshHat() {
    const id = this.registry.get('save').hat;
    if (!this.hat) return;
    if (!id) return this.hat.setVisible(false);
    const dir = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing || 'down';
    this.hat.setTexture(`hat-${id}-${dir}`).setFlipX(this.facing === 'left').setVisible(true);
  }

  rocksHere(x, y) { return !this.save.rocksGone && this.charAt(x, y) === 'C'; }

  /** Profe Volta explains the rocks, then the crystal charge puzzle opens. */
  rocksPuzzle() {
    this.ui.say(t('rocksIntro'), 'volta-portrait', () => openBlast(this, ['World', 'UI']));
  }

  /** Called by the puzzle when the rocks blow apart. */
  rocksBlown() {
    this.save = this.registry.get('save');
    const cam = this.cameras.main;
    cam.shake(300, 0.01);
    for (let i = 0; i < 12; i++) {
      const d = this.add.image(this.rocks.x, this.rocks.y, 'spark').setDepth(12).setTint(0xb0a090);
      const a = (i / 12) * Math.PI * 2;
      this.tweens.add({ targets: d, x: d.x + Math.cos(a) * 22, y: d.y + Math.sin(a) * 16, alpha: 0, duration: 500, onComplete: () => d.destroy() });
    }
    this.tweens.add({ targets: this.rocks, alpha: 0, scale: 0.4, duration: 400, onComplete: () => this.rocks.setVisible(false) });
    this.ui.refreshHud();
    this.time.delayedCall(450, () => this.ui.say([t('rocksGone')], null));
  }

  charAt(x, y) {
    const w = this.worldAt(y);
    if (w) return (w.grid[y - w.oy] || '')[x] || w.wall;
    return charAt(x, y);
  }

  blocked(x, y) {
    if (x === VOLTA_POS.x && y === VOLTA_POS.y) return true;
    if (this.npcAt(x, y)) return true;
    if (this.rocksHere(x, y)) return true;
    if (this.save.celebrated && x === PORTAL.x && y === PORTAL.y) return true;
    const w = this.worldAt(y);
    return w ? w.solid.has(this.charAt(x, y)) : SOLID.has(this.charAt(x, y));
  }

  update(time) {
    if (this.dark.visible) this.dark.setPosition(this.player.x, this.player.y - 4);
    this.hat.setPosition(this.player.x, this.player.y);
    const ui = this.ui;
    if (!ui || !ui.touch || ui.dialogOpen || this.moving || this.inEncounter) return;
    const k = this.keys;
    const touch = ui.touch;

    if ((Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.Z) || touch.a)
        && time - ui.closedAt > 250) {
      touch.a = false;
      return this.interact();
    }
    touch.a = false;

    let dir = ui.padDir ? ui.padDir() : null;
    if (k.UP.isDown || k.W.isDown) dir = 'up';
    else if (k.DOWN.isDown || k.S.isDown) dir = 'down';
    else if (k.LEFT.isDown || k.A.isDown) dir = 'left';
    else if (k.RIGHT.isDown || k.D.isDown) dir = 'right';
    if (dir) this.step(dir);
  }

  face(dir, frame = 0) {
    this.facing = dir;
    const tex = dir === 'left' || dir === 'right' ? 'side' : dir;
    this.player.setTexture(`player-${tex}-${frame}`).setFlipX(dir === 'left');
    this.refreshHat();
  }

  step(dir) {
    const [dx, dy] = DIRS[dir];
    const nx = this.tile.x + dx, ny = this.tile.y + dy;
    this.face(dir);
    // walking into the rocks opens the puzzle, but not again right after closing it
    if (this.rocksHere(nx, ny)) return this.game.loop.time - (this.rocksClosedAt || -1e9) > 1500 ? this.rocksPuzzle() : undefined;
    if (this.blocked(nx, ny)) return;
    this.moving = true;
    this.lastMoveAt = this.ui ? this.ui.time.now : 0;
    const from = { ...this.tile };
    this.tile = { x: nx, y: ny };
    this.moveFollower(from);
    this.face(dir, 1);
    this.tweens.add({
      targets: this.player, x: nx * T + 8, y: ny * T + 12, duration: STEP_MS,
      onComplete: () => { this.face(dir, 0); this.moving = false; this.arrived(); },
    });
  }

  /** Reveal the minimap around the player and note new zones. Returns the zone if it is new. */
  explore() {
    const s = this.save;
    if (this.worldAt(this.tile.y)) {
      if (!s.zones.includes(this.zone)) { s.zones.push(this.zone); return this.zone; }
      return null;
    }
    if (areaOf(this.tile.y) === 'cave') s.seenCave = reveal(s.seenCave, this.tile.x, this.tile.y - CAVE_OY, 4, 3, 'cave');
    else s.seen = reveal(s.seen, this.tile.x, this.tile.y);
    if (!s.zones.includes(this.zone)) { s.zones.push(this.zone); return this.zone; }
    return null;
  }

  arrived() {
    this.save.pos = { ...this.tile };
    const zone = this.zoneOf(this.tile.x, this.tile.y);
    const changed = zone !== this.zone;
    this.zone = zone;
    const isNew = this.explore();
    store(this.save);
    if (changed && this.ui.showZone) this.ui.showZone(zone, !!isNew);
    const here = this.charAt(this.tile.x, this.tile.y);
    const w = this.worldAt(this.tile.y);
    // a world's own exit leads back to the portal; its letters don't mean the town's doors
    if (w) { if (here === w.exit) return this.warp(PORTAL_ARRIVE); }
    else if (here === 'C') return this.warp(CAVE_ARRIVE);
    else if (here === 'X') return this.warp(WORLD_ARRIVE);
    else if (here === 'Y') return this.warp(TOWN_ARRIVE);
    if (!(w ? w.encounter : ENCOUNTER).has(here)) return;
    if (this.save.mission === 'none') {
      if (!this.warnedGrass) { this.warnedGrass = true; this.ui.say(t('grassBefore'), null); }
      return;
    }
    if (Math.random() < 0.16) this.startEncounter();
  }

  interact() {
    const [dx, dy] = DIRS[this.facing];
    const x = this.tile.x + dx, y = this.tile.y + dy;
    const ch = this.charAt(x, y);
    if (x === VOLTA_POS.x && y === VOLTA_POS.y) return this.talkVolta();
    const npc = this.npcAt(x, y);
    if (npc) return this.talkNpc(npc);
    if (this.save.celebrated && x === PORTAL.x && y === PORTAL.y) return this.usePortal();
    const w = this.worldAt(y);
    if (w && w.interact && w.interact(this, x, y, ch)) return;
    if (ch === 's' || ch === 'S') return this.ui.say(t('signText', SIGNS[`${x},${y}`]), null);
    if (this.rocksHere(x, y)) return this.rocksPuzzle();
    if (ch === 'D' && x === SHOP_DOOR.x && y === SHOP_DOOR.y) return this.ui.say(t('shopDoor'), null, () => openShop(this, ['World', 'UI']));
    if (ch === 'D') return this.ui.say(t('doorClosed'), null);
    if (ch === 'P') {
      if (this.save.mission !== 'done') return this.ui.say(t('labClosed'), null);
      return this.ui.say([...t('labEnter'), t('labEnterWorkshop')], null, () => this.warp(LAB_ARRIVE));
    }
    if (TOOLS[ch] && this.areaAt(y) === 'lab') return this.useTool(TOOLS[ch]);
  }

  /** A bench, rack or oscilloscope in the lab: Volta explains it the first time, then it opens. */
  useTool(tool) {
    const w = workshopOf(this.save);
    const open = () => openWorkbench(this, { tab: tool, pause: ['World', 'UI'] });
    if (w.guided[tool]) return open();
    w.guided[tool] = true;
    store(this.save);
    this.ui.say(t('wbGuide')[tool], 'volta-portrait', open);
  }

  /** People share a tip; components of the gang (and the Supercapacitor) want a fight. */
  talkNpc(n) {
    const spr = this.npcs[n.id] && this.npcs[n.id].spr;
    if (spr && !n.boss) spr.setFlipX(this.tile.x < n.x);
    if (!n.boss) {
      // each person remembers your talks and what you have done since
      const lines = npcLines(n.id, this.save, {
        intro: t('npc'), alt: t('npcAlt'), again: t('npcAgain'), hello: t('npcHello'), news: (id, e) => t('npcNews', id, e),
      });
      store(this.save);
      return this.ui.say(lines, null);
    }
    const beaten = this.save.bosses || [];
    if (beaten.includes(n.boss)) return this.ui.say(t('bossFriend')[n.boss], null);
    if (!bossOpen(n.boss, beaten)) return this.ui.say(t('bossLocked'), null);
    this.startBoss(n.boss);
  }

  /** A boss fight: the town sleeps while the Boss scene runs, and wakes when it ends. */
  startBoss(id) {
    this.inEncounter = true;
    const cam = this.cameras.main;
    cam.shake(250, 0.006);
    cam.flash(250, 177, 62, 83);
    this.time.delayedCall(320, () => {
      this.scene.sleep('UI');
      this.scene.sleep();
      this.scene.launch('Boss', { id });
    });
  }

  talkVolta() {
    // Volta turns to face the player
    this.volta.setFlipX(this.tile.x < VOLTA_POS.x);
    const s = this.save;
    if (s.mission === 'none') {
      talkTo('volta', s);
      this.ui.say(t('voltaIntro', s.name), 'volta-portrait', () => {
        s.mission = 'catchLumi';
        store(s);
        this.ui.refreshHud();
        // the first lesson, with drawings, right after the talk
        openLessons(this, { topic: 'ohm', pause: ['World', 'UI'] });
      });
      return;
    }
    if (allDone(s) && !s.celebrated) return this.celebrate();
    // Volta remembers what you did since you last talked
    const { news } = talkTo('volta', s);
    store(s);
    const told = t('voltaNews');
    if (s.mission === 'done') {
      const lines = s.celebrated ? t('voltaAfterParty', s.name) : t('voltaLater', s, logProgress(s));
      // Volta keeps inviting you to his workshop until its challenges are done
      const shop = t('voltaWorkshop', workshopOf(s).done.length, CHALLENGES.length);
      this.ui.say([...news.map((e) => told[e]).filter(Boolean), ...lines, ...(shop ? [shop] : [])], 'volta-portrait');
    } else if (s.team.length === 0) {
      this.ui.say([...news.map((e) => told[e]).filter(Boolean), ...t('voltaWaiting')], 'volta-portrait');
    } else {
      // the first report already tells the Supercapacitor news in its own words
      const extra = news.filter((e) => e !== 'supercap').map((e) => told[e]).filter(Boolean);
      this.ui.say([...extra, ...t('voltaDone', s.team.length, s.name, s)], 'volta-portrait', () => {
        s.mission = 'done';
        store(s);
        this.bang.setVisible(false);
        this.ui.refreshHud();
      });
    }
  }

  /** Everything is done: Volta throws a party. */
  celebrate() {
    const s = this.save;
    s.celebrated = true;
    s.mission = 'done';
    talkTo('volta', s);
    store(s);
    this.bang.setVisible(false);
    jingle(this.game, 'party');
    this.cameras.main.flash(300, 255, 240, 160);
    const colors = [0xff5050, 0xffe14a, 0x50e070, 0x5aa0ff, 0xffffff, 0xc070ff];
    for (let i = 0; i < 40; i++) {
      const c = this.add.image(this.volta.x + Phaser.Math.Between(-60, 60), this.volta.y - 50 - Phaser.Math.Between(0, 40), 'spark')
        .setDepth(20).setTint(colors[i % colors.length]).setScale(0.6 + Math.random() * 0.6);
      this.tweens.add({
        targets: c, y: c.y + 90 + Math.random() * 40, x: c.x + Phaser.Math.Between(-20, 20), angle: Phaser.Math.Between(-180, 180),
        alpha: 0, delay: i * 25, duration: 1400 + Math.random() * 600, onComplete: () => c.destroy(),
      });
    }
    this.tweens.add({ targets: this.volta, angle: 8, duration: 140, yoyo: true, repeat: 5, onComplete: () => this.volta.setAngle(0) });
    this.ui.say(t('voltaCelebrate', s.name, s.stats), 'volta-portrait', () => {
      // the portal to the Volcán Watt lights up next to the house
      this.portal.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.portal, alpha: 1, duration: 600 });
      this.cameras.main.shake(400, 0.004);
    });
    loadVolcano(this.game).catch(() => {});
  }

  startEncounter() {
    this.inEncounter = true;
    const cam = this.cameras.main;
    cam.flash(250, 247, 226, 107);
    this.time.delayedCall(300, () => {
      this.scene.sleep('UI');
      this.scene.sleep();
      this.scene.launch('Encounter', needsTutorial(this.save) ? { ...TUTORIAL_ENCOUNTER } : makeEncounter(Math.random, this.zone));
    });
  }

  /** Show the Lumi chosen in the bag (or the first one caught) behind the player. */
  refreshFollower() {
    this.save = this.registry.get('save');
    const f = followerOf(this.save);
    if (!f) return this.follower.setVisible(false);
    const tex = texOf(f);
    // a Chispa from a world that is still loading waits until its drawing arrives
    if (!this.textures.exists(tex)) return this.follower.setVisible(false);
    if (!this.follower.visible || this.follower.texture.key !== tex) {
      this.follower.setTexture(tex).setVisible(true);
      if (this.followerTile.x === this.tile.x && this.followerTile.y === this.tile.y) this.follower.setAlpha(0);
      this.follower.setPosition(this.followerTile.x * T + 8, this.followerTile.y * T + 12);
    }
  }

  moveFollower(to) {
    this.followerTile = to;
    if (!this.follower.visible) return;
    this.follower.setDepth(to.y > this.tile.y ? 11 : 9); // in front when it walks below the player
    this.tweens.add({ targets: this.follower, x: to.x * T + 8, y: to.y * T + 12, alpha: 1, duration: STEP_MS });
  }

  /** Too many misses on one topic: Profe Volta goes over it in depth, then opens that lesson. */
  maybeReview() {
    this.save = this.registry.get('save') || this.save;
    const topic = reviewDue(this.save);
    if (!topic || this.reviewing) return;
    if (this.scene.isPaused('World') || !this.scene.isActive('World')) return;
    // wait for any talk on screen to end first
    if (this.ui.dialogOpen) { this.time.delayedCall(1000, () => this.maybeReview()); return; }
    this.reviewing = true;
    reviewGiven(this.save, topic);
    store(this.save);
    const enc = topic === 'led' ? this.registry.get('reviewEnc') : null;
    this.ui.say(t('review', topic), 'volta-portrait', () => {
      this.reviewing = false;
      openLessons(this, { topic, enc, pause: ['World', 'UI'] });
    });
  }

  afterEncounter() {
    this.inEncounter = false;
    this.save = this.registry.get('save');
    this.refreshFollower();
    this.cameras.main.fadeIn(250, 26, 28, 44);
  }
}
