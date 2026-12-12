// On-screen arrows: which finger holds which direction. A finger lifted while
// the overlay can't hear it (asleep during an encounter, paused under the bag,
// or off the canvas) would otherwise leave the player walking forever.
const DIRS = ['up', 'down', 'left', 'right'];

export function makeDpad(touch) {
  const held = new Map(); // pointer id -> direction
  const release = (id) => {
    const dir = held.get(id);
    if (!dir) return;
    held.delete(id);
    if (![...held.values()].includes(dir)) touch[dir] = false;
  };
  return {
    press(id, dir) { release(id); held.set(id, dir); touch[dir] = true; },
    release,
    releaseAll() { held.clear(); DIRS.forEach((d) => { touch[d] = false; }); },
  };
}
