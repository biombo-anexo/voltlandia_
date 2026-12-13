// The Volcán Watt, the world that opens after Profe Volta's party. This file is built on its
// own (volcano.js) and downloaded only when the player unlocks it, so it imports nothing from
// the game: everything it needs arrives in the api handed to install().
import { GRID, W, H, SOLID, ENCOUNTER, EXIT, WALL, ARRIVE, HEATER, GUIDE, SIGN } from './data.js';

const TILE_ORDER = ['.', ',', '~', '#', 'o', '=', 's', 'X'];

/** Set up the volcano and return its definition for the town scene. */
export function install(api) {
  const { game, T, oy, sprites, addTexts, t } = api;
  const { Px, PAL, eyes, mouth, CREATURES, scared, LUMI_COLORS } = sprites;

  // ---------- drawings ----------

  /** Magmi: a little lava rock with three LEDs in series growing on its back. */
  function magmi(color = 'red', glow = 0) {
    const c = LUMI_COLORS[color];
    const p = new Px(32, 32);
    // the three LEDs, joined by one wire: three in series
    p.rect(6, 9, 20, 1, PAL.g);
    for (const cx of [8.5, 15.5, 22.5]) {
      // each LED its own little dome, with a gap, so the three read as three
      p.disc(cx, 5, 2.5, glow ? c.light : c.body);
      p.rect(Math.round(cx - 2), 5, 5, 3, glow ? c.light : c.body);
      p.rect(Math.round(cx - 3), 8, 7, 1, c.dark);
      if (glow) p.disc(cx, 4.5, 1.2, PAL.Y);
      else p.set(Math.round(cx - 1), 4, c.light);
    }
    // the rock body, with glowing cracks
    p.disc(15.5, 20, 10, '#4a3a4a');
    p.rect(6, 20, 20, 8, '#4a3a4a');
    p.disc(12, 17, 4, '#6a5a6a');
    [[9, 24], [10, 25], [21, 23], [22, 24], [23, 25], [15, 27]].forEach(([x, y]) => p.set(x, y, glow ? PAL.Y : PAL.R));
    eyes(p, 15.5, 18, 3.5);
    mouth(p, 14, 23, 4, true);
    // short feet and its two legs: cathode and anode
    p.rect(9, 28, 4, 2, '#2e222e'); p.rect(19, 28, 4, 2, '#2e222e');
    p.rect(13, 28, 1, 3, PAL.g); p.rect(18, 28, 1, 4, PAL.g);
    p.outline();
    p.rect(26, 27, 3, 1, PAL.R); p.rect(27, 26, 1, 3, PAL.R);
    return p;
  }
  CREATURES.magmi = magmi;

  /** The Calentador: an angry heating coil that only calms down with the right power. */
  function heater() {
    const p = new Px(16, 16);
    p.rect(2, 3, 12, 10, '#5a5a6a'); p.rect(2, 3, 12, 2, PAL.g);
    for (let i = 0; i < 4; i++) p.rect(4, 6 + i * 2, 8, 1, i % 2 ? PAL.R : PAL.r);
    p.rect(4, 13, 2, 2, PAL.g); p.rect(10, 13, 2, 2, PAL.g);
    // grumpy eyes
    p.rect(5, 4, 2, 1, PAL.k); p.rect(9, 4, 2, 1, PAL.k);
    p.set(5, 3, PAL.k); p.set(10, 3, PAL.k);
    // heat waves on top
    p.set(5, 1, PAL.R); p.set(6, 0, PAL.R); p.set(9, 1, PAL.R); p.set(10, 0, PAL.R);
    return p.outline();
  }

  /** Brasa, the volcanologist who studies the Magmis. */
  function brasa() {
    const p = new Px(16, 16);
    p.rect(4, 4, 8, 4, PAL.s);
    p.set(6, 5, PAL.k); p.set(9, 5, PAL.k);
    p.rect(7, 7, 2, 1, PAL.n);
    p.rect(5, 1, 6, 3, '#d8d8d8'); p.rect(3, 3, 10, 1, '#a8a8a8'); // a white helmet
    p.rect(4, 8, 8, 4, '#e8742a'); p.rect(4, 10, 8, 1, PAL.Y); // a fire suit with a stripe
    p.rect(3, 9, 1, 3, '#a8a8a8'); p.rect(12, 9, 1, 3, '#a8a8a8');
    p.rect(5, 12, 6, 2, '#e8742a');
    p.rect(5, 14, 2, 1, PAL.k); p.rect(9, 14, 2, 1, PAL.k);
    p.rect(13, 7, 1, 7, PAL.n); p.set(13, 6, PAL.R); // a thermometer probe
    return p.outline();
  }

  const TILES = {
    '.': (p) => { p.rect(0, 0, 16, 16, '#5a4a55'); [[3, 4], [11, 2], [7, 11], [13, 13], [2, 13]].forEach(([x, y]) => p.set(x, y, '#6e5e68')); },
    ',': (p) => {
      p.rect(0, 0, 16, 16, '#5a4a55');
      [[2, 3], [6, 9], [11, 4], [13, 12], [4, 13], [9, 1]].forEach(([x, y]) => { p.set(x, y, PAL.R); p.set(x + 1, y, '#ffcd75'); p.set(x, y + 1, '#b13e53'); });
      [[1, 8], [8, 6], [14, 8]].forEach(([x, y]) => p.rect(x, y, 1, 3, '#3a2e38'));
    },
    '~': (p) => {
      p.rect(0, 0, 16, 16, '#d8452a');
      p.rect(0, 3, 6, 1, PAL.R); p.rect(8, 7, 6, 1, PAL.R); p.rect(3, 12, 7, 1, PAL.R);
      p.rect(2, 4, 3, 1, PAL.Y); p.rect(10, 8, 3, 1, PAL.Y); p.rect(5, 13, 3, 1, '#ffcd75');
    },
    '#': (p) => { p.rect(0, 0, 16, 16, '#2e222e'); p.rect(0, 0, 16, 2, '#4a3a4a'); p.rect(3, 6, 5, 1, '#1a1c2c'); p.rect(9, 11, 5, 1, '#1a1c2c'); p.rect(12, 3, 1, 4, '#3a2e38'); },
    o: (p) => { TILES['.'](p); p.disc(7.5, 9, 6, '#1a1c2c'); p.disc(6, 7, 3, '#3b3060'); p.set(5, 6, '#7a6ab0'); },
    '=': (p) => { p.rect(0, 0, 16, 16, '#3a3040'); [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 8, 8], [9, 8, 7, 8]].forEach(([x, y, w, h]) => { p.rect(x, y, w, h, '#4e4456'); p.rect(x, y, w, 1, '#62586a'); }); },
    s: (p) => { TILES['.'](p); p.rect(7, 9, 2, 6, PAL.n); p.rect(2, 3, 12, 7, '#c49a5f'); p.rect(2, 3, 12, 1, PAL.k); p.rect(2, 9, 12, 1, PAL.k); p.rect(4, 5, 8, 1, PAL.r); p.rect(4, 7, 6, 1, PAL.r); },
    X: (p) => { p.rect(0, 0, 16, 16, '#5d275d'); p.disc(7.5, 8, 6, '#b13e53'); p.disc(7.5, 8, 4, '#ef7d57'); p.disc(7.5, 8, 2, '#ffcd75'); },
  };

  const add = (key, px) => { if (!game.textures.exists(key)) game.textures.addCanvas(key, px.canvas()); };
  for (const color of Object.keys(LUMI_COLORS)) {
    add(`magmi-${color}`, magmi(color, 0));
    add(`magmi-${color}-glow`, magmi(color, 1));
    add(`magmi-${color}-scared`, scared('magmi', color));
  }
  add('boss-heater', heater());
  add('npc-brasa', brasa());
  const sheet = new Px(16 * TILE_ORDER.length, 16);
  TILE_ORDER.forEach((ch, i) => {
    const tile = new Px(16, 16);
    TILES[ch](tile);
    tile.d.forEach((c, j) => { if (c) sheet.set(i * 16 + (j % 16), (j / 16) | 0, c); });
  });
  add('volcano-tiles', sheet);

  // ---------- words ----------

  addTexts({
    es: {
      bossNames: { heater: 'Calentador Furioso' },
      bossIntro: { heater: ['¡SOY EL CALENTADOR FURIOSO! Mi resistencia convierte la corriente en calor.', 'La potencia es cuánta energía gasto por segundo: P = V² ÷ R. Con poca resistencia me pongo al rojo vivo. ¡A ver si sabes calmarme!'] },
      bossFriend: { heater: ['El Calentador ya no echa humo. Ahora calienta el té de Brasa, ni más ni menos.'] },
      bossGoal: { heater: [
        'Fase 1: con 12 V, deja la potencia entre 1 y 2 W. P = V² ÷ R, así que R = V² ÷ P.',
        'Fase 2: ¡subió a 24 V! El voltaje se duplicó y la potencia se multiplica por cuatro. Déjala entre 4 y 6 W.',
        'Fase 3: otra vez 12 V, pero ahora solo quiere tibiar: entre 0,1 y 0,2 W. Necesitas una resistencia mucho más grande.',
      ] },
      logFacts: { magmi: 'Tres LEDs en serie sobre una roca de lava: sus voltajes se suman.' },
      signText: { volcano: ['VOLCÁN WATT', 'Aquí todo tiene que ver con la potencia: P = V × I. En vatios, W.', 'En la ceniza caliente viven las Magmis: tres LEDs en serie, rojos, amarillos y verdes. Baterías de 12 V.', 'Arriba espera el Calentador Furioso. Abajo está el portal de vuelta.'] },
      npc: { brasa: ['¡Bienvenido al Volcán Watt! Soy Brasa, vulcanóloga. Estudio a las Magmis.', 'Cada Magmi lleva tres LEDs en serie. Suma los tres voltajes antes de elegir la resistencia.', 'Y cuidado arriba: el Calentador Furioso convierte toda la corriente en calor.'] },
      npcHello: { brasa: '¡Hola otra vez, colega del volcán!' },
      npcAgain: { brasa: 'Tres LEDs en serie: suma sus voltajes y réstalos de la batería. Lo que sobra le toca a la resistencia.' },
      npcNews: { brasa: (e) => ({
        'caught:magmi': '¡Atrapaste una Magmi! Tres LEDs encendidos a la vez. Bien sumado.',
        heater: '¡Calmaste al Calentador! Por fin puedo trabajar sin sudar tanto.',
        volcanoDone: '¡Completaste todo el Volcán Watt! Voy a escribir sobre ti en mi cuaderno.',
      })[e] || null },
    },
    en: {
      bossNames: { heater: 'Furious Heater' },
      bossIntro: { heater: ['I AM THE FURIOUS HEATER! My resistance turns current into heat.', 'Power is how much energy I use each second: P = V² ÷ R. With too little resistance I glow red hot. Can you calm me down?'] },
      bossFriend: { heater: ['The Heater no longer smokes. Now it warms Brasa\'s tea, no more, no less.'] },
      bossGoal: { heater: [
        'Phase 1: at 12 V, keep the power between 1 and 2 W. P = V² ÷ R, so R = V² ÷ P.',
        'Phase 2: it jumped to 24 V! The voltage doubled, so the power is four times bigger. Keep it between 4 and 6 W.',
        'Phase 3: 12 V again, but now it only wants to be warm: between 0.1 and 0.2 W. You need a much bigger resistor.',
      ] },
      logFacts: { magmi: 'Three LEDs in series on a lava rock: their voltages add up.' },
      signText: { volcano: ['WATT VOLCANO', 'Everything here is about power: P = V × I, in watts (W).', 'Magmis live in the hot ash: three LEDs in series, red, yellow and green. 12 V batteries.', 'The Furious Heater waits at the top. The portal home is at the bottom.'] },
      npc: { brasa: ['Welcome to Watt Volcano! I\'m Brasa, a volcanologist. I study Magmis.', 'Every Magmi carries three LEDs in series. Add up all three voltages before you pick the resistor.', 'And careful up top: the Furious Heater turns all its current into heat.'] },
      npcHello: { brasa: 'Hello again, volcano friend!' },
      npcAgain: { brasa: 'Three LEDs in series: add their voltages and subtract them from the battery. What is left is for the resistor.' },
      npcNews: { brasa: (e) => ({
        'caught:magmi': 'You caught a Magmi! Three LEDs lit at once. Nice adding.',
        heater: 'You calmed the Heater! Finally I can work without sweating so much.',
        volcanoDone: 'You finished all of Watt Volcano! I\'m writing about you in my notebook.',
      })[e] || null },
    },
  });

  // ---------- the world ----------

  const at = (p) => ({ x: p.x, y: p.y + oy });
  return {
    id: 'volcano',
    zone: 'volcano',
    music: 'cave',
    oy, w: W, h: H,
    grid: GRID,
    wall: WALL,
    exit: EXIT,
    solid: new Set(SOLID),
    encounter: new Set(ENCOUNTER),
    arrive: at(ARRIVE),
    npcs: [
      { id: 'heater', tex: 'boss-heater', ...at(HEATER), boss: 'heater', big: true },
      { id: 'brasa', tex: 'npc-brasa', ...at(GUIDE) },
    ],
    /** Lay the volcano's tiles under the town, with a soft glow over the lava. */
    build(scene) {
      const data = GRID.map((row) => [...row].map((ch) => Math.max(0, TILE_ORDER.indexOf(ch))));
      const map = scene.make.tilemap({ data, tileWidth: T, tileHeight: T });
      const tiles = map.addTilesetImage('volcano-tiles', 'volcano-tiles', T, T, 0, 0);
      map.createLayer(0, tiles, 0, oy * T);
      GRID.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '~' || (x + y) % 3) return;
        const glow = scene.add.image(x * T + 8, (y + oy) * T + 8, 'glow').setDepth(8).setTint(0xffa040).setAlpha(0.5)
          .setBlendMode(api.Phaser.BlendModes.ADD);
        scene.tweens.add({ targets: glow, alpha: 0.2, duration: 800 + ((x * 7 + y * 13) % 600), yoyo: true, repeat: -1 });
      }));
    },
    /** The sign at the foot of the path. */
    interact(scene, x, y) {
      if (x === SIGN.x && y === SIGN.y + oy) { scene.ui.say(t('signText', 'volcano'), null); return true; }
      return false;
    },
  };
}
