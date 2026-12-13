// Profe Volta's step-by-step account of a miss, and the tally of mistakes per topic.
// No Phaser here, so it can be tested.
import { judge, hintNumbers, CAPTURE_MIN, CAPTURE_MAX, TARGET_AMPS } from './logic.js';
import { bossJudge, bossRange } from './bosses.js';

/** An LED circuit that missed: every number Volta needs to explain it. */
export function explainMiss(enc, ohms, showIdeal = false) {
  const h = hintNumbers(enc);
  const r = judge(enc, ohms);
  return {
    outcome: r.outcome, volts: enc.volts, leds: h.leds, vfEach: enc.vf, vf: h.vf, spare: h.spare, ohms,
    ma: +(r.amps * 1000).toFixed(1), min: CAPTURE_MIN * 1000, max: CAPTURE_MAX * 1000, target: TARGET_AMPS * 1000, burn: 30,
    dir: r.outcome === 'burnt' || r.outcome === 'hot' ? 'up' : 'down',
    ideal: showIdeal ? h.ideal : null,
  };
}

/** A boss phase that missed: the formula with the player's numbers. */
export function explainBoss(ph, ohms, showRange = false) {
  const j = bossJudge(ph, ohms);
  return {
    kind: ph.kind, part: ph.part, volts: ph.volts, vf: ph.vf || 0, c: ph.c, rb: ph.rb, ohms,
    value: j.value, lo: ph.lo, hi: ph.hi, result: j.result, dir: j.dir,
    range: showRange ? bossRange(ph) : null,
  };
}

/** Which lesson a boss phase belongs to. */
export function topicOfBoss(ph) {
  if (ph.kind === 'tau') return 'cap';
  if (ph.kind === 'divider') return 'series';
  return ph.vf > 0 ? 'led' : 'ohm';
}

// how many misses on one topic before Volta offers a deeper review
export const REVIEW_AT = 4;

/** Count a miss on a topic. Returns true when it is time for a review. */
export function noteMistake(save, topic) {
  if (!save.mistakes || typeof save.mistakes !== 'object') save.mistakes = {};
  save.mistakes[topic] = (save.mistakes[topic] || 0) + 1;
  return save.mistakes[topic] >= REVIEW_AT;
}

/** The topic most in need of a review, or null. */
export function reviewDue(save) {
  const m = save.mistakes || {};
  const due = Object.keys(m).filter((k) => m[k] >= REVIEW_AT).sort((a, b) => m[b] - m[a]);
  return due[0] || null;
}

/** The review was given: start counting again and remember it. */
export function reviewGiven(save, topic) {
  if (!save.mistakes) save.mistakes = {};
  if (!save.reviews || typeof save.reviews !== 'object') save.reviews = {};
  save.mistakes[topic] = 0;
  save.reviews[topic] = (save.reviews[topic] || 0) + 1;
}
