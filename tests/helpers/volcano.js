// Load the Volcán Watt file the way the game does, with a stand-in for Phaser's textures.
import { install } from '../../src/volcano/index.js';
import { Px, PAL, eyes, mouth, CREATURES, scared } from '../../src/sprites.js';
import { addTexts, t, getLang } from '../../src/i18n.js';
import { LUMI_COLORS } from '../../src/logic.js';
import { WORLDS_OY, PORTAL_ARRIVE } from '../../src/worlds.js';

let def = null;
export function installVolcano() {
  if (def) return def;
  const game = { textures: { exists: () => true } };
  def = install({
    Phaser: {}, game, T: 16, oy: WORLDS_OY, back: PORTAL_ARRIVE,
    sprites: { Px, PAL, eyes, mouth, CREATURES, scared, LUMI_COLORS }, addTexts, t, getLang,
  });
  return def;
}
