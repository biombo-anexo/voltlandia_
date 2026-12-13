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
  // Exploring: calm and warm, but always moving. Soft triangle lead over a gentle arpeggio, 16 bars so the loop
  // takes a while to repeat. Seventh chords in C major; only a light shaker for drums.
  town: {
    bpm: 92, stepsPerBar: 8, volume: 0.2, lowpass: 2600,
    voices: {
      lead: { wave: 'triangle', gain: 0.42, notes: bars(
        'A5 - - - G5 - E5 -', 'G5 - - - . . D5 E5', 'F5 - - - E5 - D5 -', 'E5 - - - - - . .',
        'A5 - - - C6 - B5 A5', 'B5 - - - G5 - - -', 'C6 - B5 - A5 - G5 -', 'D5 - - - - - . .',
        'C5 - E5 - A5 - - -', 'G5 - - - B5 - - -', 'C6 - - - B5 - A5 -', 'F5 - - - A5 - - -',
        'G5 - A5 - C6 - A5 -', 'B5 - - - D6 - - -', 'C6 - - - B5 - G5 -', 'E5 - - - - - . .') },
      arp: { wave: 'pulse25', gain: 0.1, notes: bars(
        'F4 A4 C5 E5 C5 A4 F4 A4', 'E4 G4 B4 D5 B4 G4 E4 G4', 'D4 F4 A4 C5 A4 F4 D4 F4', 'C4 E4 G4 B4 G4 E4 C4 E4',
        'F4 A4 C5 E5 C5 A4 F4 A4', 'G4 B4 D5 E5 D5 B4 G4 B4', 'A4 C5 E5 G5 E5 C5 A4 C5', 'G4 C5 D5 G5 D5 C5 G4 C5',
        'F4 A4 C5 E5 C5 A4 F4 A4', 'E4 G4 B4 D5 B4 G4 E4 G4', 'A4 C5 E5 G5 E5 C5 A4 C5', 'D4 F4 A4 C5 A4 F4 D4 F4',
        'F4 A4 C5 E5 C5 A4 F4 A4', 'G4 B4 D5 G5 D5 B4 G4 B4', 'C4 E4 G4 B4 G4 E4 C4 E4', 'C4 E4 G4 C5 G4 E4 C4 E4') },
      bass: { wave: 'triangle', gain: 0.5, notes: bars(
        'F2 - - - C3 - - -', 'E2 - - - B2 - - -', 'D2 - - - A2 - - -', 'C2 - - - G2 - - -',
        'F2 - - - C3 - - -', 'G2 - - - D3 - - -', 'A2 - - - E3 - - -', 'G2 - - - D3 - - -',
        'F2 - - - C3 - - -', 'E2 - - - B2 - - -', 'A2 - - - E3 - - -', 'D2 - - - A2 - - -',
        'F2 - - - C3 - - -', 'G2 - - - D3 - - -', 'C2 - - - G2 - - -', 'C2 - - - G2 - - -') },
      shaker: { wave: 'noise', gain: 0.035, notes: bars(...Array(16).fill('. . x . . . x .')) },
    },
  },
  // A wild Spark: upbeat and bright in D major, a quest more than a fight. Steady kick, light snare, no rushing.
  encounter: {
    bpm: 128, stepsPerBar: 8, volume: 0.17, lowpass: 3400,
    voices: {
      lead: { wave: 'pulse25', gain: 0.26, notes: bars(
        'F#5 - A5 - D6 - A5 -', 'C#6 - - - B5 A5 E5 -', 'D6 - C#6 - B5 - F#5 -', 'G5 - A5 - B5 - - -',
        'B5 - A5 - G5 - E5 -', 'A5 - C#6 - E6 - - -', 'F#5 - A5 - C#6 - B5 A5', 'G5 - - - A5 - - -') },
      stab: { wave: 'pulse25', gain: 0.1, notes: bars(
        '. F#4 . F#4 . F#4 . F#4', '. E4 . E4 . E4 . E4', '. F#4 . F#4 . F#4 . F#4', '. G4 . G4 . G4 . G4',
        '. D4 . D4 . D4 . D4', '. E4 . E4 . E4 . E4', '. F#4 . F#4 . F#4 . F#4', '. G4 . G4 . A4 . A4') },
      bass: { wave: 'triangle', gain: 0.55, notes: bars(
        'D2 D3 A2 D3 D2 D3 A2 D3', 'A1 A2 E2 A2 A1 A2 E2 A2', 'B1 B2 F#2 B2 B1 B2 F#2 B2', 'G1 G2 D2 G2 G1 G2 D2 G2',
        'G1 G2 D2 G2 G1 G2 D2 G2', 'A1 A2 E2 A2 A1 A2 E2 A2', 'F#1 F#2 C#2 F#2 B1 B2 F#2 B2', 'G1 G2 D2 G2 A1 A2 E2 A2') },
      kick: { wave: 'kick', gain: 0.4, notes: bars(...Array(8).fill('x . . . x . . .')) },
      snare: { wave: 'noise', gain: 0.07, notes: bars(...Array(8).fill('. . x . . . x .')) },
      hat: { wave: 'noise', gain: 0.03, notes: bars(...Array(8).fill('. x . x . x . x')) },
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
