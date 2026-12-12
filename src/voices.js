// Character "babble" voices: short synth blips while a character talks (no Phaser here, so it can be tested).
// Each character has its own waveform and pitch range. The same letter always gives the same note.
export const VOICES = {
  volta: { wave: 'square', base: 150, steps: [0, 2, 4, 5, 7], dur: 0.065, vol: 0.05, every: 3 }, // old battery: low and buzzy
  sign: { wave: 'triangle', base: 330, steps: [0, 3, 5], dur: 0.04, vol: 0.05, every: 4 }, // signs and thoughts: soft ticks
  lumi: { wave: 'sine', base: 880, steps: [0, 4, 7, 12], dur: 0.06, vol: 0.07, every: 2 }, // Lumis: high chirps
  ohmito: { wave: 'sawtooth', base: 220, steps: [0, 1, 3], dur: 0.05, vol: 0.045, every: 2 }, // Ohmito: short grumbly hum
};

const SILENT = /[\s.,;:!¡?¿…\-–—()"'«»]/;

/** The note for one typed character, or null when it should stay silent. */
export function blipFor(voice, ch) {
  const v = VOICES[voice];
  if (!v || !ch || SILENT.test(ch)) return null;
  const code = ch.toLowerCase().normalize('NFD').charCodeAt(0);
  const semis = v.steps[code % v.steps.length];
  return { wave: v.wave, freq: +(v.base * Math.pow(2, semis / 12)).toFixed(2), dur: v.dur, vol: v.vol };
}

export function voiceForPortrait(portrait) {
  return portrait === 'volta-portrait' ? 'volta' : 'sign';
}
