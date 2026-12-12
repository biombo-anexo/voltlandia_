// Original chiptune music, played live with Web Audio (square, triangle and noise, like an old handheld).
// Songs are written as text: one token per step, "-" holds the note, "." is a rest, "x" is a drum hit.

const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteFreq(n) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) throw new Error('bad note ' + n);
  const semi = NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return +(440 * Math.pow(2, (semi - 69) / 12)).toFixed(2);
}

/** "C4 - . E4" -> [{step, len, note}], with .steps = total length. */
export function parseVoice(text) {
  const tokens = text.trim().split(/\s+/);
  const out = [];
  tokens.forEach((tok, i) => {
    if (tok === '-') { if (out.length && out[out.length - 1].open) out[out.length - 1].len++; return; }
    if (out.length) out[out.length - 1].open = false;
    if (tok === '.') return;
    out.push({ step: i, len: 1, note: tok, open: true });
  });
  out.forEach((e) => delete e.open);
  out.steps = tokens.length;
  return out;
}

const bars = (...b) => b.join(' ');

export const SONGS = {
  // Pueblo Ohm: calm and curious, C major, eighth notes
  town: {
    bpm: 108, stepsPerBar: 8, volume: 0.18,
    voices: {
      lead: { wave: 'pulse25', gain: 0.32, notes: bars(
        'E5 . G5 - C6 - G5 E5', 'A5 - G5 E5 C5 - D5 E5', 'F5 . A5 - C6 - A5 F5', 'G5 - - - D5 . B4 D5',
        'E5 . G5 - C6 - D6 C6', 'A5 - G5 - E5 . A5 G5', 'F5 E5 D5 C5 D5 - B4 -', 'C5 - - - . . . .') },
      bass: { wave: 'triangle', gain: 0.55, notes: bars(
        'C3 - G3 - C3 - G3 -', 'A2 - E3 - A2 - E3 -', 'F2 - C3 - F2 - C3 -', 'G2 - D3 - G2 - D3 -',
        'C3 - G3 - C3 - G3 -', 'A2 - E3 - A2 - E3 -', 'F2 - C3 - G2 - D3 -', 'C3 - G2 - C3 - . .') },
      hat: { wave: 'noise', gain: 0.10, notes: bars(...Array(8).fill('. x . x . x . x')) },
      kick: { wave: 'kick', gain: 0.5, notes: bars(...Array(8).fill('x . . . x . . .')) },
    },
  },
  // Wild Lumi: quicker and tense, A minor
  encounter: {
    bpm: 150, stepsPerBar: 8, volume: 0.17,
    voices: {
      lead: { wave: 'pulse25', gain: 0.3, notes: bars(
        'A4 C5 E5 A5 G5 E5 C5 E5', 'F5 - A5 - C6 A5 F5 A5', 'G5 - B5 - D6 B5 G5 B5', 'E5 G#5 B5 E6 D6 B5 G#5 E5',
        'A5 - E5 - C5 - E5 A5', 'F5 - C5 - A4 - C5 F5', 'G5 - D5 - B4 - D5 G5', 'E5 - - - G#5 - B5 -') },
      bass: { wave: 'triangle', gain: 0.55, notes: bars(
        'A2 A3 A2 A3 A2 A3 A2 A3', 'F2 F3 F2 F3 F2 F3 F2 F3', 'G2 G3 G2 G3 G2 G3 G2 G3', 'E2 E3 E2 E3 E2 E3 E2 E3',
        'A2 A3 A2 A3 A2 A3 A2 A3', 'F2 F3 F2 F3 F2 F3 F2 F3', 'G2 G3 G2 G3 G2 G3 G2 G3', 'E2 E3 E2 E3 E2 E3 E2 E3') },
      hat: { wave: 'noise', gain: 0.09, notes: bars(...Array(8).fill('x x x x x x x x')) },
      kick: { wave: 'kick', gain: 0.5, notes: bars(...Array(8).fill('x . x . x . x .')) },
    },
  },
  // Cueva Tesla: slow and echoing, D minor; the lead answers itself like an echo off the rock
  cave: {
    bpm: 84, stepsPerBar: 8, volume: 0.16,
    voices: {
      lead: { wave: 'pulse25', gain: 0.26, notes: bars(
        'D5 - . A4 . D5 . A4', 'F5 - . C5 . F5 . C5', 'E5 - . A4 . E5 . C#5', 'D5 - - - . . A4 .',
        'Bb4 - . F4 . Bb4 . D5', 'C5 - . G4 . C5 . E5', 'A4 - . E4 . A4 . C#5', 'D5 - - - . . . .') },
      echo: { wave: 'pulse25', gain: 0.11, notes: bars(
        '. . D5 - . A4 . D5', '. . F5 - . C5 . F5', '. . E5 - . A4 . E5', '. . D5 - . . . .',
        '. . Bb4 - . F4 . Bb4', '. . C5 - . G4 . C5', '. . A4 - . E4 . A4', '. . D5 - . . . .') },
      bass: { wave: 'triangle', gain: 0.6, notes: bars(
        'D2 - - - - - - -', 'F2 - - - - - - -', 'A2 - - - - - - -', 'D2 - - - - - - -',
        'Bb1 - - - - - - -', 'C2 - - - - - - -', 'A1 - - - - - - -', 'D2 - - - - - - -') },
      drip: { wave: 'noise', gain: 0.05, notes: bars(...Array(4).fill('. . . . . x . .'), ...Array(4).fill('. x . . . . . .')) },
    },
  },
};
