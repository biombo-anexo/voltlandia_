// On-screen arrows. Each frame the direction is read from the fingers that are
// down right now, so a lift the game didn't hear (during a battle, under the
// bag, off the screen) can never leave the player walking or stuck, and a thumb
// can slide from one arrow to the next without lifting.
export const PAD = { x: 110, y: 440, inner: 14, outer: 110 };

/** points: positions of the fingers that are down, in screen pixels. */
export function padDirection(points, pad = PAD) {
  for (const p of points) {
    const dx = p.x - pad.x, dy = p.y - pad.y;
    const d = Math.hypot(dx, dy);
    if (d < pad.inner || d > pad.outer) continue;
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'left' : 'right';
    return dy < 0 ? 'up' : 'down';
  }
  return null;
}
