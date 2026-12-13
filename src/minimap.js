// The minimap in the top-right corner: the whole world at 2 px per tile,
// dark where the player hasn't explored yet, with N/S/E/W around it.
import { MAP, MAP_W, MAP_H, CAVE, CAVE_W, CAVE_H, CAVE_OY, VOLTA_POS, ZONE_IDS, isSeen } from './data/map.js';
import { t } from './i18n.js';
import { txt } from './ui.js';

const SCALE = 2;
const COLORS = {
  '.': '#38b764', ',': '#257179', '=': '#b98a52', '~': '#3b5dc9', T: '#1f5a3a', p: '#1f5a3a',
  '^': '#b13e53', h: '#f4f4f4', D: '#7a4841', A: '#3b5dc9', L: '#94b0c2', P: '#7a4841',
  '*': '#ef7d57', f: '#7a4841', s: '#ffcd75', d: '#f2e3b8', r: '#566c86', b: '#a0674d',
  // forest
  F: '#2f7a4a', m: '#e05a4a', O: '#173f2c', l: '#7a4841',
  // meadow
  y: '#f2c12e', v: '#9b4dd8', w: '#e0b85a', H: '#c9952f',
  // lake
  q: '#6aa85a', u: '#3fa060', k: '#a0674d',
  // hills
  x: '#c7a75a', c: '#6e5a48', M: '#4a3f3a', z: '#73eff7', C: '#0d0d16',
  // cave
  n: '#3c3552', W: '#16131f', K: '#d8adff', I: '#5a5070', g: '#2f8f74', X: '#f7e26b', S: '#ffcd75',
};
const FOG = '#1a1c2c';

export const MINI = { w: MAP_W * SCALE, h: MAP_H * SCALE };

/** Build the minimap at (x, y) = top-left of the panel. Returns an object with update(). */
export function makeMinimap(scene, x, y) {
  const pad = 18;
  const panelW = MINI.w + pad * 2, panelH = MINI.h + pad * 2 + 22;
  const mx = x + pad, my = y + pad;
  const parts = [];
  parts.push(scene.add.rectangle(x, y, panelW, panelH, 0x1a1c2c, 0.85).setOrigin(0).setStrokeStyle(2, 0x566c86));

  const canvas = (key, w, h) => { if (scene.textures.exists(key)) scene.textures.remove(key); return scene.textures.createCanvas(key, w, h); };
  const tex = canvas('minimap', MAP_W, MAP_H);
  const ctx = tex.getContext();
  const worldImg = scene.add.image(mx, my, 'minimap').setOrigin(0).setScale(SCALE);
  // the cave has its own, smaller map, drawn bigger so it fills the same panel
  const CS = Math.min(MINI.w / CAVE_W, MINI.h / CAVE_H);
  const cox = mx + (MINI.w - CAVE_W * CS) / 2, coy = my + (MINI.h - CAVE_H * CS) / 2;
  const caveTex = canvas('minimap-cave', CAVE_W, CAVE_H);
  const caveCtx = caveTex.getContext();
  const caveImg = scene.add.image(cox, coy, 'minimap-cave').setOrigin(0).setScale(CS).setVisible(false);
  parts.push(worldImg, caveImg);

  // compass letters
  const [n, s, e, w] = t('compass');
  const style = (l) => txt(scene, 0, 0, l, 15, l === n ? '#ef7d57' : '#f4f4f4', { fontStyle: 'bold' });
  parts.push(style(n).setOrigin(0.5, 0.5).setPosition(mx + MINI.w / 2, y + pad / 2 + 1));
  parts.push(style(s).setOrigin(0.5, 0.5).setPosition(mx + MINI.w / 2, my + MINI.h + pad / 2));
  parts.push(style(e).setOrigin(0.5, 0.5).setPosition(mx + MINI.w + pad / 2, my + MINI.h / 2));
  parts.push(style(w).setOrigin(0.5, 0.5).setPosition(x + pad / 2, my + MINI.h / 2));

  // where the camera looks, Profe Volta and the player
  const view = scene.add.rectangle(mx, my, 10, 10).setOrigin(0).setStrokeStyle(1, 0xf4f4f4, 0.7);
  const volta = scene.add.rectangle(mx + VOLTA_POS.x * SCALE, my + VOLTA_POS.y * SCALE, 3, 3, 0xf7e26b).setOrigin(0.25);
  const me = scene.add.rectangle(mx, my, 4, 4, 0xef7d57).setOrigin(0.25).setStrokeStyle(1, 0xf4f4f4);
  scene.tweens.add({ targets: me, alpha: 0.25, duration: 400, yoyo: true, repeat: -1 });
  parts.push(view, volta, me);

  const label = txt(scene, x + panelW / 2, my + MINI.h + pad + 1, '', 14, '#f7e26b').setOrigin(0.5, 0);
  parts.push(label);

  let drawnSeen = null, drawnCave = null;
  const draw = (seen) => {
    for (let ty = 0; ty < MAP_H; ty++) for (let tx = 0; tx < MAP_W; tx++) {
      ctx.fillStyle = isSeen(seen, tx, ty) ? (COLORS[MAP[ty][tx]] || COLORS['.']) : FOG;
      ctx.fillRect(tx, ty, 1, 1);
    }
    tex.refresh();
    drawnSeen = seen;
  };
  const drawCave = (seen) => {
    for (let ty = 0; ty < CAVE_H; ty++) for (let tx = 0; tx < CAVE_W; tx++) {
      caveCtx.fillStyle = isSeen(seen, tx, ty, 'cave') ? (COLORS[CAVE[ty][tx]] || COLORS.n) : '#000000';
      caveCtx.fillRect(tx, ty, 1, 1);
    }
    caveTex.refresh();
    drawnCave = seen;
  };

  return {
    parts,
    bottom: y + panelH,
    setVisible(v) { parts.forEach((o) => o.setVisible(v)); },
    update(world) {
      const save = world.save;
      const shown = parts[0].visible;
      const inCave = world.area === 'cave';
      // the lab and the worlds that open later are one room each: the panel only shows their name
      const inLab = world.area !== 'world' && !inCave;
      worldImg.setVisible(shown && !inCave && !inLab);
      caveImg.setVisible(shown && inCave);
      me.setVisible(shown && !inLab);
      if (inLab) {
        // the lab is one room: the panel only shows its name
        volta.setVisible(false);
        view.setVisible(false);
      } else if (inCave) {
        if (save.seenCave !== drawnCave) drawCave(save.seenCave);
        volta.setVisible(false);
        view.setVisible(false);
        me.setPosition(cox + world.tile.x * CS, coy + (world.tile.y - CAVE_OY) * CS);
      } else {
        if (save.seen !== drawnSeen) draw(save.seen);
        volta.setVisible(isSeen(save.seen, VOLTA_POS.x, VOLTA_POS.y) && shown);
        view.setVisible(shown);
        me.setPosition(mx + world.tile.x * SCALE, my + world.tile.y * SCALE);
        const v = world.cameras.main.worldView;
        const vx = Math.max(0, v.x / 16 * SCALE), vy = Math.max(0, v.y / 16 * SCALE);
        view.setPosition(mx + vx, my + vy).setSize(Math.min(MINI.w - vx, v.width / 16 * SCALE), Math.min(MINI.h - vy, v.height / 16 * SCALE));
      }
      const found = save.zones.filter((z) => ZONE_IDS.includes(z)).length;
      const text = ZONE_IDS.includes(world.zone) ? `${t('zoneNames')[world.zone]} · ${found}/${ZONE_IDS.length}` : t('zoneNames')[world.zone];
      if (label.text !== text) label.setText(text);
    },
  };
}
