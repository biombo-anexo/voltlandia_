// Worlds that open after the main story, like the Volcán Watt. Each one lives in its own file
// (volcano.js next to index.html) and is only downloaded when the player unlocks it, so the
// first load of the game stays as light as before. The file gets everything it needs from
// the api below and imports nothing itself.
import { Px, PAL, eyes, mouth, CREATURES, scared } from './sprites.js';
import { addTexts, t, getLang } from './i18n.js';
import { LUMI_COLORS } from './logic.js';
import { LAB_OY, LAB_H } from './data/map.js';

/** The lava portal next to Volta's house, and the tile where you land when you come back. */
export const PORTAL = { x: 42, y: 19 };
export const PORTAL_ARRIVE = { x: 42, y: 20 };
/** Unlockable worlds are laid out below the lab, out of the camera's sight. */
export const WORLDS_OY = LAB_OY + LAB_H + 6;

/** World definitions that have finished loading, by id. */
export const loaded = {};
let pending = null;

/** True when a tile row belongs to a world that opens later (loaded or not). */
export const inLaterWorld = (y) => y >= WORLDS_OY;

/**
 * Download and set up the Volcán Watt once. Resolves with its definition; a failed download
 * can be tried again later.
 */
export function loadVolcano(game) {
  if (loaded.volcano) return Promise.resolve(loaded.volcano);
  if (pending) return pending;
  const get = import.meta.env.DEV
    ? import('./volcano/index.js')
    : import(/* @vite-ignore */ new URL('volcano.js', document.baseURI).href);
  pending = get
    .then((mod) => {
      const def = mod.install({
        Phaser: window.Phaser, game, T: 16, oy: WORLDS_OY, back: PORTAL_ARRIVE,
        sprites: { Px, PAL, eyes, mouth, CREATURES, scared, LUMI_COLORS },
        addTexts, t, getLang,
      });
      loaded[def.id] = def;
      // the town may already be on screen: hand it the new world right away
      const world = game.scene.getScene('World');
      if (world && world.registerWorld && world.ready) world.registerWorld(def);
      return def;
    })
    .finally(() => { pending = null; });
  return pending;
}
