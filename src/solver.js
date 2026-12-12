// Voltlandia DC circuit solver.
// Modified nodal analysis (MNA) for resistors, voltage sources and LEDs.
// Node 0 is ground. LEDs are piecewise-linear: off (open) below Vf,
// on (ideal Vf source) above. States are iterated until stable.

const LED_RS = 0; // ideal LED: drops exactly Vf when on, so I = (V - Vf) / R as taught in class

function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) throw new Error('singular circuit');
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/**
 * parts: array of
 *  { type: 'R', a, b, ohms, maxWatts? }
 *  { type: 'V', a, b, volts }            // a is +, b is -
 *  { type: 'LED', a, b, vf, maxAmps? }   // a is anode, b is cathode
 * Returns { nodeVolts, parts: [{...part, volts, amps, watts, on?, burnt}] }
 */
export function solve(parts) {
  const nodes = new Set([0]);
  for (const p of parts) { nodes.add(p.a); nodes.add(p.b); }
  const nodeList = [...nodes].filter((n) => n !== 0).sort((x, y) => x - y);
  const idx = new Map(nodeList.map((n, i) => [n, i]));
  const ledOn = parts.map((p) => p.type === 'LED');

  let result;
  for (let iter = 0; iter < 50; iter++) {
    const sources = parts
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => p.type === 'V' || (p.type === 'LED' && ledOn[i]));
    const n = nodeList.length + sources.length;
    const A = Array.from({ length: n }, () => new Array(n).fill(0));
    const b = new Array(n).fill(0);
    const stamp = (a, c, g) => {
      const ia = idx.get(a), ic = idx.get(c);
      if (ia !== undefined) A[ia][ia] += g;
      if (ic !== undefined) A[ic][ic] += g;
      if (ia !== undefined && ic !== undefined) { A[ia][ic] -= g; A[ic][ia] -= g; }
    };
    // tiny leak to ground keeps floating nodes solvable
    for (let i = 0; i < nodeList.length; i++) A[i][i] += 1e-12;
    parts.forEach((p, i) => {
      if (p.type === 'R') stamp(p.a, p.b, 1 / p.ohms);
    });
    // LED on: source vf in series with LED_RS -> model as vf source from a to internal? use Norton:
    // stamp conductance 1/RS and current source vf/RS from b to a.
    // Simpler: treat as voltage source a-b of vf + RS*I via MNA row.
    sources.forEach(({ p }, k) => {
      const row = nodeList.length + k;
      const ia = idx.get(p.a), ib = idx.get(p.b);
      if (ia !== undefined) { A[ia][row] += 1; A[row][ia] += 1; }
      if (ib !== undefined) { A[ib][row] -= 1; A[row][ib] -= 1; }
      if (p.type === 'V') b[row] = p.volts;
      else { b[row] = p.vf; A[row][row] -= LED_RS; }
    });
    const x = solveLinear(A, b);
    const v = (node) => (node === 0 ? 0 : x[idx.get(node)]);
    const srcCurrent = new Map(sources.map(({ i }, k) => [i, x[nodeList.length + k]]));

    let changed = false;
    const out = parts.map((p, i) => {
      const volts = v(p.a) - v(p.b);
      let amps;
      if (p.type === 'R') amps = volts / p.ohms;
      else if (p.type === 'V') amps = -srcCurrent.get(i); // current out of + terminal
      else amps = ledOn[i] ? srcCurrent.get(i) : 0;
      const r = { ...p, volts, amps, watts: Math.abs(volts * amps) };
      if (p.type === 'LED') {
        const shouldBeOn = ledOn[i] ? amps > 0 : volts > p.vf;
        if (shouldBeOn !== ledOn[i]) { ledOn[i] = shouldBeOn; changed = true; }
        r.on = ledOn[i];
        r.burnt = p.maxAmps !== undefined && amps > p.maxAmps;
      }
      if (p.type === 'R') r.burnt = p.maxWatts !== undefined && r.watts > p.maxWatts;
      return r;
    });
    result = { nodeVolts: Object.fromEntries([[0, 0], ...nodeList.map((nd) => [nd, v(nd)])]), parts: out };
    if (!changed) return result;
  }
  return result;
}

/** One LED with one series resistor on a battery. */
export function ledCircuit({ volts, ohms, vf, maxAmps = 0.03 }) {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts },
    { type: 'R', a: 1, b: 2, ohms, maxWatts: 0.25 },
    { type: 'LED', a: 2, b: 0, vf, maxAmps },
  ]);
  const led = r.parts[2];
  const res = r.parts[1];
  return { amps: led.amps, ledOn: led.on, burnt: led.burnt || res.burnt, resistorWatts: res.watts };
}

/** Several LEDs in series with one resistor on a battery. */
export function ledChain({ volts, ohms, vfs, maxAmps = 0.03 }) {
  const parts = [{ type: 'V', a: 1, b: 0, volts }, { type: 'R', a: 1, b: 2, ohms, maxWatts: 0.25 }];
  vfs.forEach((vf, i) => parts.push({ type: 'LED', a: i + 2, b: i === vfs.length - 1 ? 0 : i + 3, vf, maxAmps }));
  const r = solve(parts);
  const leds = r.parts.slice(2);
  const res = r.parts[1];
  return { amps: leds[0].amps, ledOn: leds.every((l) => l.on), burnt: leds.some((l) => l.burnt) || res.burnt, resistorWatts: res.watts };
}

/** Voltage divider: top resistor r1, bottom r2, output across r2. */
export function divider({ volts, r1, r2 }) {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts },
    { type: 'R', a: 1, b: 2, ohms: r1 },
    { type: 'R', a: 2, b: 0, ohms: r2 },
  ]);
  return { vout: r.nodeVolts[2], amps: r.parts[1].amps };
}

export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

export function formatOhms(ohms) {
  if (ohms >= 1e6) return `${+(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${+(ohms / 1e3).toFixed(2)} kΩ`;
  return `${+ohms.toFixed(1)} Ω`;
}

/** Color bands (4-band code) for a resistor value. */
export function colorBands(ohms) {
  const names = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
  let exp = 0;
  let v = ohms;
  while (v >= 100) { v /= 10; exp++; }
  while (v < 10 && exp > -2) { v *= 10; exp--; }
  const d = Math.round(v);
  return [names[Math.floor(d / 10)], names[d % 10], exp >= 0 ? names[exp] : (exp === -1 ? 'gold' : 'silver'), 'gold'];
}
