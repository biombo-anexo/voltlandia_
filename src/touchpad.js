// On-screen arrows and A button drawn in the page, outside the game picture,
// so they sit on the dark band around the game instead of covering it.
import { padDirection } from './dpad.js';

const GAME_RATIO = 540 / 960;
export const BAR_MIN = 170; // least room under the game that fits the controls

/** Where the game picture goes for a screen size: on top with the controls under it, or the whole screen. */
export function layoutFor(w, h) {
  const gameH = Math.round(w * GAME_RATIO);
  if (h - gameH >= BAR_MIN) return { mode: 'below', gameH };
  return { mode: 'overlay', gameH: h };
}

/** Which arrow the fingers on a pad of this size point to, from their spots inside it. */
export function padDirIn(points, size) {
  const c = size / 2;
  return padDirection(points, { x: c, y: c, inner: size * 0.08, outer: size * 0.75 });
}

const state = { active: false, fingers: new Map(), size: 0, onA: null };

export const touchpad = {
  get active() { return state.active; },
  dir() {
    if (!state.active || !state.fingers.size) return null;
    return padDirIn([...state.fingers.values()], state.size);
  },
  setOnA(fn) { state.onA = fn; },
};

function wantPad() {
  const q = new URLSearchParams(location.search).get('pad');
  if (q === '1') return true;
  if (q === '0') return false;
  return ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
}

export function installTouchpad(onLayout) {
  if (!wantPad()) return;
  state.active = true;

  const css = document.createElement('style');
  css.textContent = `
    #pad, #abtn { position: fixed; z-index: 5; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; }
    #pad { width: var(--pad); height: var(--pad); }
    #pad div { position: absolute; width: 34%; height: 34%; display: flex; align-items: center; justify-content: center;
      background: rgba(244,244,244,.18); border: 3px solid rgba(244,244,244,.55); border-radius: 10px; color: #f4f4f4;
      font: 26px 'Pixelify Sans', monospace; box-sizing: border-box; pointer-events: none; }
    #pad div.on { background: rgba(255,205,117,.55); }
    #pad .u { left: 33%; top: 0; } #pad .d { left: 33%; bottom: 0; } #pad .l { left: 0; top: 33%; } #pad .r { right: 0; top: 33%; }
    #abtn { width: var(--a); height: var(--a); border-radius: 50%; display: flex; align-items: center; justify-content: center;
      background: rgba(228,59,68,.75); border: 3px solid rgba(244,244,244,.7); color: #f4f4f4; font: bold 34px 'Pixelify Sans', monospace; box-sizing: border-box; }
    #abtn.on { background: rgba(255,120,120,.9); }
  `;
  document.head.appendChild(css);

  const pad = document.createElement('div');
  pad.id = 'pad';
  pad.setAttribute('aria-label', 'Flechas');
  pad.innerHTML = '<div class="u">▲</div><div class="d">▼</div><div class="l">◀</div><div class="r">▶</div>';
  const a = document.createElement('div');
  a.id = 'abtn';
  a.setAttribute('role', 'button');
  a.setAttribute('aria-label', 'Botón A');
  a.textContent = 'A';
  document.body.append(pad, a);

  const arrows = { up: pad.querySelector('.u'), down: pad.querySelector('.d'), left: pad.querySelector('.l'), right: pad.querySelector('.r') };
  const paint = () => { const d = touchpad.dir(); for (const k in arrows) arrows[k].classList.toggle('on', k === d); };
  const spot = (e) => { const r = pad.getBoundingClientRect(); state.size = r.width; return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const drop = (e) => { state.fingers.delete(e.pointerId); paint(); };

  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { pad.setPointerCapture(e.pointerId); } catch (_) { /* finger already gone */ }
    state.fingers.set(e.pointerId, spot(e)); paint();
  });
  pad.addEventListener('pointermove', (e) => { if (state.fingers.has(e.pointerId)) { state.fingers.set(e.pointerId, spot(e)); paint(); } });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, drop);
  const clearAll = () => { state.fingers.clear(); paint(); };
  window.addEventListener('blur', clearAll);
  document.addEventListener('visibilitychange', clearAll);

  a.addEventListener('pointerdown', (e) => { e.preventDefault(); a.classList.add('on'); if (state.onA) state.onA(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) a.addEventListener(ev, () => a.classList.remove('on'));
  for (const el of [pad, a]) el.addEventListener('contextmenu', (e) => e.preventDefault());

  const game = document.getElementById('game');
  const place = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const L = layoutFor(w, h);
    if (L.mode === 'below') {
      game.style.bottom = 'auto'; game.style.height = L.gameH + 'px';
      const room = h - L.gameH;
      const size = Math.min(190, room - 24, w * 0.46);
      const aSize = Math.round(size * 0.48);
      pad.style.setProperty('--pad', size + 'px'); a.style.setProperty('--a', aSize + 'px');
      const midY = L.gameH + room / 2;
      pad.style.left = Math.round(w * 0.05) + 'px'; pad.style.top = Math.round(midY - size / 2) + 'px'; pad.style.bottom = 'auto';
      a.style.right = Math.round(w * 0.08) + 'px'; a.style.top = Math.round(midY - aSize / 2) + 'px'; a.style.bottom = 'auto';
      pad.style.opacity = a.style.opacity = '1';
    } else {
      game.style.bottom = '0'; game.style.height = '';
      const size = Math.min(170, h * 0.36);
      const aSize = Math.round(size * 0.5);
      pad.style.setProperty('--pad', size + 'px'); a.style.setProperty('--a', aSize + 'px');
      pad.style.left = '16px'; pad.style.top = 'auto'; pad.style.bottom = '16px';
      a.style.right = '24px'; a.style.top = 'auto'; a.style.bottom = Math.round(16 + (size - aSize) / 2) + 'px';
      // Over the game only when there is no dark band beside it.
      const side = (w - h / GAME_RATIO) / 2;
      pad.style.opacity = a.style.opacity = side >= size ? '1' : '0.75';
    }
    clearAll();
    if (onLayout) onLayout();
  };
  place();
  window.addEventListener('resize', place);
  window.addEventListener('orientationchange', () => setTimeout(place, 150));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', place);
}
