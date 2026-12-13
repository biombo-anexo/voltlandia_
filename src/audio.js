// Sound in the browser: character babble (Web Audio blips), background music and the mute switch.
import { VOICES, blipFor } from './voices.js';
import { SONGS, parseVoice, noteFreq } from './music.js';

const MUTE_KEY = 'voltlandia.muted';
let muted = false;
let master = null; // music output, silenced by the mute switch
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* private mode */ }

export const isMuted = () => muted;

export function setMuted(game, m) {
  muted = m;
  try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* ignore */ }
  game.sound.mute = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 1, master.context.currentTime, 0.05);
}

/** M toggles sound in any scene. */
export function bindMute(scene, onChange) {
  scene.sound.mute = muted;
  scene.input.keyboard.on('keydown-M', () => { setMuted(scene.game, !muted); if (onChange) onChange(muted); });
}

function ctxOf(game) {
  const c = game.sound && game.sound.context;
  return c && c.state === 'running' ? c : null;
}

/** One babble note for a typed character. */
export function blip(game, voice, ch) {
  if (muted) return;
  const ctx = ctxOf(game);
  const b = blipFor(voice, ch);
  if (!ctx || !b) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = b.wave;
  osc.frequency.setValueAtTime(b.freq, t);
  osc.frequency.exponentialRampToValueAtTime(b.freq * (voice === 'lumi' ? 1.25 : 0.9), t + b.dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(b.vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + b.dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + b.dur + 0.02);
}

/** Babble for text shown all at once: a few notes spread over a short time. */
export function babble(scene, voice, text) {
  const v = VOICES[voice];
  const letters = [...text].filter((c) => blipFor(voice, c)).filter((_, i) => i % v.every === 0).slice(0, 14);
  letters.forEach((c, i) => scene.time.delayedCall(i * 55, () => blip(scene.game, voice, c)));
}

// ---- music: a small step sequencer that schedules notes a little ahead of time ----
let song = null;
let timer = null;
let pulse = null;
let noiseBuf = null;

function setup(ctx) {
  if (!master) {
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  }
  if (!pulse) { // 25% duty pulse wave, the classic handheld lead
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
    pulse = ctx.createPeriodicWave(re, im);
  }
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
}

function playNote(ctx, out, voice, ev, t, stepDur) {
  const g = ctx.createGain();
  g.connect(out);
  if (voice.wave === 'noise') {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
    src.connect(hp).connect(g);
    g.gain.setValueAtTime(voice.gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.start(t); src.stop(t + 0.06);
    return;
  }
  const osc = ctx.createOscillator();
  if (voice.wave === 'kick') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(voice.gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g); osc.start(t); osc.stop(t + 0.16);
    return;
  }
  if (voice.wave === 'pulse25') osc.setPeriodicWave(pulse); else osc.type = voice.wave;
  osc.frequency.value = noteFreq(ev.note);
  const end = t + ev.len * stepDur * 0.92;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(voice.gain, t + 0.01);
  g.gain.setValueAtTime(voice.gain * 0.8, Math.max(t + 0.011, end - 0.03));
  g.gain.linearRampToValueAtTime(0.0001, end);
  osc.connect(g); osc.start(t); osc.stop(end + 0.01);
}

function startSong(ctx, key) {
  setup(ctx);
  const def = SONGS[key];
  const out = ctx.createGain();
  out.gain.value = def.volume;
  if (def.lowpass) { // rounds off the square edges for the softer songs
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = def.lowpass; lp.Q.value = 0.5;
    out.connect(lp).connect(master);
  } else out.connect(master);
  const voices = Object.values(def.voices).map((v) => ({ v, events: parseVoice(v.notes) }));
  const steps = voices[0].events.steps;
  const stepDur = 60 / def.bpm / 2; // eighth notes
  song = { key, out, voices, steps, stepDur, step: 0, next: ctx.currentTime + 0.1 };
  const tick = () => {
    while (song && song.next < ctx.currentTime + 0.25) {
      for (const { v, events } of song.voices) {
        const ev = events.find((e) => e.step === song.step);
        if (ev) playNote(ctx, song.out, v, ev, song.next, song.stepDur);
      }
      song.step = (song.step + 1) % song.steps;
      song.next += song.stepDur;
    }
  };
  tick();
  timer = setInterval(tick, 60);
}

export function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
  if (song) {
    const { out } = song;
    out.gain.setTargetAtTime(0, out.context.currentTime, 0.08);
    setTimeout(() => out.disconnect(), 600);
  }
  song = null;
}

/** Play a song on loop (keeps playing if it is already on). Waits for the first tap or key if the browser blocks sound. */
export function playMusic(scene, key) {
  if (song && song.key === key) return;
  const go = () => {
    const ctx = scene.game.sound.context;
    if (!ctx) return;
    if (song && song.key === key) return;
    stopMusic();
    startSong(ctx, key);
  };
  const ctx = scene.game.sound.context;
  if (!ctx) return;
  if (ctx.state === 'running') go();
  else {
    scene.game.sound.once('unlocked', go);
    ctx.resume && ctx.resume().then(() => { if (ctx.state === 'running') go(); }).catch(() => {});
  }
}

/** Short tunes for big moments, played over the music. */
export function jingle(game, kind) {
  if (muted) return;
  const ctx = game.sound.context;
  if (!ctx || ctx.state !== 'running') return;
  setup(ctx);
  const tunes = { capture: ['C5', 'E5', 'G5', 'C6'], burnt: ['E4', 'C4', 'A3'], discover: ['G4', 'C5', 'D5', 'G5'], party: ['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'] };
  const t0 = ctx.currentTime + 0.02;
  tunes[kind].forEach((n, i) => playNote(ctx, master, { wave: kind === 'burnt' ? 'sawtooth' : 'pulse25', gain: 0.12 }, { note: n, len: i === tunes[kind].length - 1 ? 3 : 1 }, t0 + i * 0.09, 0.09));
}
