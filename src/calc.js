// A plain calculator for the player's own sums: it never solves the battle, it only does the arithmetic.
// Keys use the signs the game teaches with: + − × ÷, brackets and a decimal point.

const OPS = { '+': [1, (a, b) => a + b], '−': [1, (a, b) => a - b], '×': [2, (a, b) => a * b], '÷': [2, (a, b) => a / b] };

/** Split an expression into numbers, operators and brackets. Returns null if something doesn't belong. */
export function tokens(expr) {
  const out = [];
  const s = expr.replace(/\s+/g, '').replace(/,/g, '.').replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const num = s.slice(i, j);
      if ((num.match(/\./g) || []).length > 1 || num === '.') return null;
      out.push(Number(num));
      i = j;
    } else if (c in OPS || c === '(' || c === ')') { out.push(c); i++; } else return null;
  }
  return out;
}

/** Work out an expression like "(9 − 2) ÷ 0.015". Returns a number, or null when it can't be worked out. */
export function evaluate(expr) {
  const toks = tokens(expr);
  if (!toks || !toks.length) return null;
  let pos = 0;
  const peek = () => toks[pos];
  const primary = () => {
    const tk = toks[pos++];
    if (typeof tk === 'number') return tk;
    if (tk === '−') { const v = primary(); return v === null ? null : -v; }
    if (tk === '+') return primary();
    if (tk === '(') {
      const v = expression(0);
      if (v === null || toks[pos++] !== ')') return null;
      return v;
    }
    return null;
  };
  const expression = (minPrec) => {
    let left = primary();
    if (left === null) return null;
    while (peek() in OPS && OPS[peek()][0] >= minPrec) {
      const [prec, fn] = OPS[toks[pos++]];
      const right = expression(prec + 1);
      if (right === null) return null;
      left = fn(left, right);
    }
    return left;
  };
  const v = expression(0);
  if (v === null || pos !== toks.length || !Number.isFinite(v)) return null;
  return v;
}

/** A result as the player reads it: at most 6 decimals, no trailing zeros, comma in Spanish. */
export function formatNum(n, lang = 'es') {
  const s = String(Math.round(n * 1e6) / 1e6 || 0);
  return lang === 'es' ? s.replace('.', ',') : s;
}
